import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import {
  PLATFORMS,
  PLATFORM_LABELS,
  JOB_TYPES,
  JOB_TYPE_LABELS,
  APPLICATION_STATUSES,
  STATUS_LABELS,
  PRIORITIES,
  PRIORITY_LABELS,
} from '../../utils/constants';
import { toDateInputValue } from '../../utils/formatters';
import { getApiErrorMessage } from '../../api/client';

const DEFAULT_FORM = {
  company: '',
  jobTitle: '',
  jobUrl: '',
  platform: 'LINKEDIN',
  location: '',
  jobType: 'FULL_TIME',
  salary: '',
  status: 'APPLIED',
  priority: 'MEDIUM',
  appliedAt: toDateInputValue(new Date()),
  notes: '',
};

export default function ApplicationFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  defaultStatus = 'APPLIED',
}) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(initialData?._id);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setForm({
        company: initialData.company || '',
        jobTitle: initialData.jobTitle || '',
        jobUrl: initialData.jobUrl || '',
        platform: initialData.platform || 'OTHER',
        location: initialData.location || '',
        jobType: initialData.jobType || 'FULL_TIME',
        salary: initialData.salary || '',
        status: initialData.status || 'APPLIED',
        priority: initialData.priority || 'MEDIUM',
        appliedAt: initialData.appliedAt ? toDateInputValue(initialData.appliedAt) : '',
        notes: initialData.notes || '',
      });
    } else {
      setForm({
        ...DEFAULT_FORM,
        status: defaultStatus || 'APPLIED',
        appliedAt: toDateInputValue(new Date()),
      });
    }
  }, [isOpen, initialData, defaultStatus]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.company.trim() || !form.jobTitle.trim()) {
      setError('Company name and job title are required.');
      return;
    }

    if (form.jobUrl.trim() && !/^https?:\/\/.+/i.test(form.jobUrl.trim())) {
      setError('Job URL must start with http:// or https://');
      return;
    }

    const payload = {
      company: form.company.trim(),
      jobTitle: form.jobTitle.trim(),
      platform: form.platform,
      jobType: form.jobType,
      status: form.status,
      priority: form.priority,
      ...(form.jobUrl.trim() ? { jobUrl: form.jobUrl.trim() } : { jobUrl: '' }),
      ...(form.location.trim() ? { location: form.location.trim() } : { location: '' }),
      ...(form.salary.trim() ? { salary: form.salary.trim() } : { salary: '' }),
      ...(form.appliedAt ? { appliedAt: new Date(form.appliedAt).toISOString() } : {}),
      ...(form.notes.trim() ? { notes: form.notes.trim() } : { notes: '' }),
    };

    try {
      setSubmitting(true);
      await onSubmit(payload, initialData?._id);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Application' : 'Add Job Application'}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="app-company" className="block text-xs font-medium text-ink mb-1">
              Company *
            </label>
            <input
              id="app-company"
              name="company"
              type="text"
              required
              maxLength={150}
              value={form.company}
              onChange={handleChange}
              placeholder="e.g., Frigga Cloud"
              className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>

          <div>
            <label htmlFor="app-jobTitle" className="block text-xs font-medium text-ink mb-1">
              Job Title *
            </label>
            <input
              id="app-jobTitle"
              name="jobTitle"
              type="text"
              required
              maxLength={150}
              value={form.jobTitle}
              onChange={handleChange}
              placeholder="e.g., Software Developer Intern"
              className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="app-platform" className="block text-xs font-medium text-ink mb-1">
              Platform
            </label>
            <select
              id="app-platform"
              name="platform"
              value={form.platform}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm border border-line rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {PLATFORM_LABELS[p]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="app-status" className="block text-xs font-medium text-ink mb-1">
              Status
            </label>
            <select
              id="app-status"
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm border border-line rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            >
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="app-priority" className="block text-xs font-medium text-ink mb-1">
              Priority
            </label>
            <select
              id="app-priority"
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm border border-line rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="app-jobType" className="block text-xs font-medium text-ink mb-1">
              Job Type
            </label>
            <select
              id="app-jobType"
              name="jobType"
              value={form.jobType}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm border border-line rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            >
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {JOB_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="app-location" className="block text-xs font-medium text-ink mb-1">
              Location
            </label>
            <input
              id="app-location"
              name="location"
              type="text"
              maxLength={150}
              value={form.location}
              onChange={handleChange}
              placeholder="e.g., Bengaluru / Remote"
              className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>

          <div>
            <label htmlFor="app-salary" className="block text-xs font-medium text-ink mb-1">
              Compensation
            </label>
            <input
              id="app-salary"
              name="salary"
              type="text"
              maxLength={100}
              value={form.salary}
              onChange={handleChange}
              placeholder="e.g., ₹25,000/mo or ₹10 LPA"
              className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="app-jobUrl" className="block text-xs font-medium text-ink mb-1">
              Job Posting URL
            </label>
            <input
              id="app-jobUrl"
              name="jobUrl"
              type="url"
              value={form.jobUrl}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>

          <div>
            <label htmlFor="app-appliedAt" className="block text-xs font-medium text-ink mb-1">
              Applied Date
            </label>
            <input
              id="app-appliedAt"
              name="appliedAt"
              type="date"
              value={form.appliedAt}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>
        </div>

        <div>
          <label htmlFor="app-notes" className="block text-xs font-medium text-ink mb-1">
            Notes
          </label>
          <textarea
            id="app-notes"
            name="notes"
            rows={3}
            maxLength={5000}
            value={form.notes}
            onChange={handleChange}
            placeholder="Referral contact, tech stack, key requirements..."
            className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand resize-y"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-ink bg-white border border-line rounded-lg hover:bg-canvas"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-xs font-medium text-white bg-brand rounded-lg hover:bg-brand-dark disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Application'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
