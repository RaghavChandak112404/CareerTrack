import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { INTERVIEW_OUTCOMES } from '../../utils/constants';
import { toDateTimeLocalValue } from '../../utils/formatters';
import { getApiErrorMessage } from '../../api/client';

export default function InterviewFormModal({
  isOpen,
  onClose,
  onSubmit,
  applications = [],
  initialData = null,
}) {
  const [form, setForm] = useState({
    applicationId: '',
    round: '',
    scheduledAt: '',
    meetingLink: '',
    interviewer: '',
    notes: '',
    outcome: 'PENDING',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(initialData?._id);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialData) {
      setForm({
        applicationId:
          typeof initialData.applicationId === 'object'
            ? initialData.applicationId?._id || ''
            : initialData.applicationId || '',
        round: initialData.round || '',
        scheduledAt: toDateTimeLocalValue(initialData.scheduledAt),
        meetingLink: initialData.meetingLink || '',
        interviewer: initialData.interviewer || '',
        notes: initialData.notes || '',
        outcome: initialData.outcome || 'PENDING',
      });
    } else {
      setForm({
        applicationId: applications[0]?._id || '',
        round: '',
        scheduledAt: '',
        meetingLink: '',
        interviewer: '',
        notes: '',
        outcome: 'PENDING',
      });
    }
  }, [isOpen, initialData, applications]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isEditing && !form.applicationId) {
      setError('Please select an application first.');
      return;
    }
    if (!form.round.trim() || !form.scheduledAt) {
      setError('Interview round and scheduled date/time are required.');
      return;
    }
    if (form.meetingLink.trim() && !/^https?:\/\/.+/i.test(form.meetingLink.trim())) {
      setError('Meeting link must start with http:// or https://');
      return;
    }

    const payload = {
      ...(isEditing ? {} : { applicationId: form.applicationId }),
      round: form.round.trim(),
      scheduledAt: new Date(form.scheduledAt).toISOString(),
      outcome: form.outcome,
      ...(form.meetingLink.trim() ? { meetingLink: form.meetingLink.trim() } : { meetingLink: '' }),
      ...(form.interviewer.trim() ? { interviewer: form.interviewer.trim() } : { interviewer: '' }),
      ...(form.notes.trim() ? { notes: form.notes.trim() } : { notes: '' }),
    };

    try {
      setSubmitting(true);
      await onSubmit(payload, initialData?._id);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save interview.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Interview' : 'Schedule Interview'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        {!isEditing && (
          <div>
            <label htmlFor="int-app" className="block text-xs font-medium text-ink mb-1">
              Linked Application *
            </label>
            <select
              id="int-app"
              name="applicationId"
              value={form.applicationId}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 text-sm border border-line rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            >
              {applications.length === 0 ? (
                <option value="">No applications available — create one first</option>
              ) : (
                applications.map((app) => (
                  <option key={app._id} value={app._id}>
                    {app.company} — {app.jobTitle}
                  </option>
                ))
              )}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="int-round" className="block text-xs font-medium text-ink mb-1">
              Interview Round *
            </label>
            <input
              id="int-round"
              name="round"
              type="text"
              required
              maxLength={100}
              value={form.round}
              onChange={handleChange}
              placeholder="e.g., Technical Round 1"
              className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>

          <div>
            <label htmlFor="int-scheduledAt" className="block text-xs font-medium text-ink mb-1">
              Date & Time *
            </label>
            <input
              id="int-scheduledAt"
              name="scheduledAt"
              type="datetime-local"
              required
              value={form.scheduledAt}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="int-interviewer" className="block text-xs font-medium text-ink mb-1">
              Interviewer
            </label>
            <input
              id="int-interviewer"
              name="interviewer"
              type="text"
              maxLength={150}
              value={form.interviewer}
              onChange={handleChange}
              placeholder="e.g., Hiring Manager"
              className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>

          <div>
            <label htmlFor="int-outcome" className="block text-xs font-medium text-ink mb-1">
              Outcome
            </label>
            <select
              id="int-outcome"
              name="outcome"
              value={form.outcome}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm border border-line rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            >
              {INTERVIEW_OUTCOMES.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="int-meetingLink" className="block text-xs font-medium text-ink mb-1">
            Meeting Link
          </label>
          <input
            id="int-meetingLink"
            name="meetingLink"
            type="url"
            value={form.meetingLink}
            onChange={handleChange}
            placeholder="https://meet.google.com/..."
            className="w-full px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
          />
        </div>

        <div>
          <label htmlFor="int-notes" className="block text-xs font-medium text-ink mb-1">
            Preparation / Notes
          </label>
          <textarea
            id="int-notes"
            name="notes"
            rows={3}
            maxLength={3000}
            value={form.notes}
            onChange={handleChange}
            placeholder="Topics to revise, questions to ask..."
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
            disabled={submitting || (!isEditing && applications.length === 0)}
            className="px-4 py-2 text-xs font-medium text-white bg-brand rounded-lg hover:bg-brand-dark disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Schedule Interview'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
