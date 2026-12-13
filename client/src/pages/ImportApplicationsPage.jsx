import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileSpreadsheet,
  ArrowRight,
  FileJson,
  ShieldCheck,
} from 'lucide-react';
import { importsApi } from '../api/importsApi';
import { getApiErrorMessage } from '../api/client';
import Card from '../components/common/Card';
import { PLATFORM_LABELS, STATUS_LABELS } from '../utils/constants';

const SAMPLE_JSON = JSON.stringify(
  [
    {
      company: 'Frigga Cloud',
      jobTitle: 'Software Developer Intern',
      platform: 'INTERNSHALA',
      jobType: 'INTERNSHIP',
      status: 'APPLIED',
      priority: 'HIGH',
      location: 'Remote',
      salary: '₹25,000/mo',
    },
    {
      company: 'Razorpay',
      jobTitle: 'Backend Engineer',
      platform: 'LINKEDIN',
      jobType: 'FULL_TIME',
      status: 'BOOKMARKED',
      priority: 'MEDIUM',
      location: 'Bengaluru',
      salary: '₹18 LPA',
    },
  ],
  null,
  2
);

/**
 * Parses a single CSV row while respecting quoted fields containing commas.
 */
function parseCsvRow(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current.trim());
  return values;
}

/**
 * Converts CSV text into an array of application objects keyed by header row.
 */
function parseCsvText(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = parseCsvRow(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCsvRow(line);
    const obj = {};
    headers.forEach((header, idx) => {
      if (header && values[idx] !== undefined && values[idx] !== '') {
        obj[header] = values[idx];
      }
    });
    return obj;
  });
}

export default function ImportApplicationsPage() {
  const [rawInput, setRawInput] = useState('');
  const [fileName, setFileName] = useState('');
  const [parsedRecords, setParsedRecords] = useState([]);
  const [previewData, setPreviewData] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [importError, setImportError] = useState('');
  const [previewing, setPreviewing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      if (file.name.toLowerCase().endsWith('.csv')) {
        const records = parseCsvText(content);
        if (records.length === 0) {
          setImportError('CSV file must contain a header row and at least one data row.');
          setRawInput('');
        } else {
          setImportError('');
          setRawInput(JSON.stringify(records, null, 2));
        }
      } else {
        setImportError('');
        setRawInput(content);
      }
      setPreviewData(null);
      setImportResult(null);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleLoadSample = () => {
    setFileName('');
    setRawInput(SAMPLE_JSON);
    setPreviewData(null);
    setImportResult(null);
    setImportError('');
  };

  const handleClear = () => {
    setFileName('');
    setRawInput('');
    setParsedRecords([]);
    setPreviewData(null);
    setImportResult(null);
    setImportError('');
  };

  const handlePreview = async () => {
    setImportError('');
    setImportResult(null);
    setPreviewData(null);

    let records;
    try {
      records = JSON.parse(rawInput);
      if (!Array.isArray(records) || records.length === 0) {
        setImportError('Please provide a non-empty JSON array of job application records.');
        return;
      }
    } catch {
      setImportError('Invalid JSON format. Paste a JSON array or upload a CSV/JSON file.');
      return;
    }

    try {
      setPreviewing(true);
      setParsedRecords(records);
      const preview = await importsApi.preview(records);
      setPreviewData(preview);
    } catch (err) {
      setImportError(getApiErrorMessage(err, 'Failed to preview import records.'));
    } finally {
      setPreviewing(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!parsedRecords.length) return;
    try {
      setConfirming(true);
      setImportError('');
      const result = await importsApi.confirm(parsedRecords);
      setImportResult(result);
      setPreviewData(null);
    } catch (err) {
      setImportError(getApiErrorMessage(err, 'Failed to confirm import.'));
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact guidance strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-white border border-line rounded-xl p-3.5 shadow-card flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-light text-brand flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-ink">CSV &amp; JSON Upload</p>
            <p className="text-[11px] text-ink-secondary mt-0.5">
              Upload a CSV spreadsheet or paste a JSON array (up to 200 records per batch).
            </p>
          </div>
        </div>

        <div className="bg-white border border-line rounded-xl p-3.5 shadow-card flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent-light text-accent flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-ink">Duplicate Detection</p>
            <p className="text-[11px] text-ink-secondary mt-0.5">
              Matches existing applications by external ID, normalized company &amp; title, or job URL.
            </p>
          </div>
        </div>

        <div className="bg-white border border-line rounded-xl p-3.5 shadow-card flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-canvas border border-line text-ink flex items-center justify-center shrink-0">
            <FileJson className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-semibold text-ink">Required Fields</p>
            <p className="text-[11px] text-ink-secondary mt-0.5">
              Each record needs <code className="text-ink">company</code> and{' '}
              <code className="text-ink">jobTitle</code>; optional fields default safely.
            </p>
          </div>
        </div>
      </div>

      {/* Main Structured Import Card */}
      <Card
        title="Structured Job Record Import"
        subtitle="Validate, normalize, and review duplicates before adding applications to your tracker"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="text-xs font-medium text-brand hover:underline"
            >
              Load Sample JSON
            </button>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-canvas hover:bg-slate-100 text-xs font-medium text-ink cursor-pointer">
              <FileSpreadsheet className="w-3.5 h-3.5 text-brand" />
              Upload CSV / JSON
              <input
                id="import-file-upload"
                name="importFile"
                type="file"
                accept=".json,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        }
      >
        <div className="space-y-3.5">
          {fileName && (
            <p className="text-[11px] text-ink-secondary">
              Loaded file: <span className="font-medium text-ink">{fileName}</span>
            </p>
          )}

          {importError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700"
            >
              {importError}
            </div>
          )}

          {importResult && (
            <div
              role="status"
              className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <span>
                Import complete: <strong>{importResult.createdCount}</strong> application
                {importResult.createdCount === 1 ? '' : 's'} created,{' '}
                <strong>{importResult.skippedCount}</strong> skipped (duplicates/invalid).
              </span>
              <Link
                to="/applications"
                className="inline-flex items-center gap-1 font-semibold text-brand hover:underline shrink-0"
              >
                View Applications <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          <div>
            <label htmlFor="import-json-input" className="block text-xs font-medium text-ink mb-1.5">
              Import Payload (JSON Array)
            </label>
            <textarea
              id="import-json-input"
              name="importJson"
              rows={8}
              value={rawInput}
              onChange={(e) => {
                setRawInput(e.target.value);
                setPreviewData(null);
                setImportResult(null);
              }}
              placeholder='Paste JSON array: [{"company": "Acme", "jobTitle": "SWE", "platform": "LINKEDIN"}]'
              className="w-full p-3 text-xs font-mono border border-line rounded-lg bg-canvas/50 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePreview}
                disabled={previewing || !rawInput.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-medium disabled:opacity-50 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                {previewing ? 'Validating...' : 'Preview Import'}
              </button>

              {previewData && previewData.validCount > 0 && (
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  disabled={confirming}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent hover:opacity-90 text-white text-xs font-medium disabled:opacity-50 transition-colors"
                >
                  {confirming
                    ? 'Importing...'
                    : `Confirm Import (${previewData.validCount} Valid)`}
                </button>
              )}
            </div>

            {rawInput && (
              <button
                type="button"
                onClick={handleClear}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-ink-secondary hover:text-ink hover:bg-canvas"
              >
                Clear
              </button>
            )}
          </div>

          {previewData && (
            <div className="mt-4 space-y-3 pt-4 border-t border-line">
              <div className="flex flex-wrap gap-2.5 text-xs">
                <span className="px-2.5 py-1 rounded-md bg-canvas border border-line font-medium text-ink">
                  Total: {previewData.total}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                  Valid: {previewData.validCount}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                  Duplicates: {previewData.duplicateCount}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 border border-rose-200 font-medium">
                  Invalid: {previewData.invalidCount}
                </span>
              </div>

              <div className="overflow-x-auto border border-line rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-canvas border-b border-line text-[11px] text-ink-secondary uppercase">
                    <tr>
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">Validation</th>
                      <th className="py-2.5 px-3">Company &amp; Role</th>
                      <th className="py-2.5 px-3 hidden sm:table-cell">Platform &amp; Status</th>
                      <th className="py-2.5 px-3">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {previewData.items.map((item) => (
                      <tr key={item.index} className="hover:bg-canvas/40">
                        <td className="py-2.5 px-3 text-ink-secondary">{item.index + 1}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {item.status === 'VALID' && (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                            </span>
                          )}
                          {item.status === 'DUPLICATE' && (
                            <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                              <AlertTriangle className="w-3.5 h-3.5" /> Duplicate
                            </span>
                          )}
                          {item.status === 'INVALID' && (
                            <span className="inline-flex items-center gap-1 text-rose-700 font-medium">
                              <XCircle className="w-3.5 h-3.5" /> Invalid
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-ink">
                          {item.record
                            ? `${item.record.company} — ${item.record.jobTitle}`
                            : `${item.raw?.company || '—'} — ${item.raw?.jobTitle || '—'}`}
                        </td>
                        <td className="py-2.5 px-3 hidden sm:table-cell text-ink-secondary">
                          {item.record
                            ? `${PLATFORM_LABELS[item.record.platform] || item.record.platform} • ${
                                STATUS_LABELS[item.record.status] || item.record.status
                              }`
                            : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-ink-secondary">
                          {item.reason || 'Ready to import'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
