import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { syncApi } from '../api/importsApi';
import { getApiErrorMessage } from '../api/client';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import { SkeletonBox } from '../components/common/Skeleton';
import { formatDateTime } from '../utils/formatters';

export default function SyncActivityPage() {
  const [statusData, setStatusData] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSync = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [statusRes, logsRes] = await Promise.all([
        syncApi.status(),
        syncApi.logs({ limit: 30 }),
      ]);
      setStatusData(statusRes);
      setLogs(logsRes.logs || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load synchronization activity.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSync();
  }, [loadSync]);

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonBox className="h-32 rounded-xl" />
        <SkeletonBox className="h-64 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Provider Sync Status Summary */}
      <Card
        title="Provider Availability"
        subtitle={
          statusData
            ? `${statusData.connectedCount} of ${statusData.totalProviders} providers connected`
            : ''
        }
        action={
          <button
            type="button"
            onClick={loadSync}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-canvas hover:bg-slate-100 text-xs font-medium text-ink"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
        }
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {(statusData?.providers || []).map((p) => (
            <div key={p.provider} className="p-3 rounded-lg bg-canvas border border-line">
              <p className="text-xs font-semibold text-ink">{p.provider}</p>
              <p className="text-[11px] text-ink-secondary mt-1">{p.connectionStatus}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Sync Logs Table */}
      <Card title="Synchronization Logs" bodyClassName="p-0">
        {logs.length === 0 ? (
          <EmptyState
            icon={RefreshCw}
            title="No synchronization logs yet"
            description="Sync logs will appear here once an authorized provider is connected and synchronized."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-canvas border-b border-line text-[11px] uppercase text-ink-secondary">
                <tr>
                  <th className="py-2.5 px-4">Provider</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Started</th>
                  <th className="py-2.5 px-4">Fetched</th>
                  <th className="py-2.5 px-4">Created</th>
                  <th className="py-2.5 px-4">Updated</th>
                  <th className="py-2.5 px-4">Error Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {logs.map((log) => (
                  <tr key={log._id}>
                    <td className="py-2.5 px-4 font-semibold text-ink">{log.provider}</td>
                    <td className="py-2.5 px-4">{log.status}</td>
                    <td className="py-2.5 px-4 text-ink-secondary">
                      {formatDateTime(log.startedAt || log.createdAt)}
                    </td>
                    <td className="py-2.5 px-4">{log.recordsFetched}</td>
                    <td className="py-2.5 px-4">{log.recordsCreated}</td>
                    <td className="py-2.5 px-4">{log.recordsUpdated}</td>
                    <td className="py-2.5 px-4 text-rose-700">{log.errorMessage || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
