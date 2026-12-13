import { useCallback, useEffect, useState } from 'react';
import { CalendarCheck, ExternalLink, Pencil, Plus, Trash2, UserCheck } from 'lucide-react';
import { interviewsApi } from '../api/interviewsApi';
import { applicationsApi } from '../api/applicationsApi';
import { getApiErrorMessage } from '../api/client';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { SkeletonBox } from '../components/common/Skeleton';
import InterviewFormModal from '../components/interviews/InterviewFormModal';
import { formatDateTime } from '../utils/formatters';

export default function InterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setError('');
      const [intRes, appRes] = await Promise.all([
        interviewsApi.list(),
        applicationsApi.list({ limit: 100 }),
      ]);
      setInterviews(intRes.interviews || []);
      setApplications(appRes.applications || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load interviews.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (payload, id) => {
    if (id) {
      await interviewsApi.update(id, payload);
    } else {
      await interviewsApi.create(payload);
    }
    await loadData();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await interviewsApi.remove(deleteTarget._id);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete interview.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const now = Date.now();
  const upcoming = interviews.filter((i) => new Date(i.scheduledAt).getTime() >= now);
  const past = interviews.filter((i) => new Date(i.scheduledAt).getTime() < now);

  const renderInterviewList = (items, emptyTitle, emptyDesc) => {
    if (items.length === 0) {
      return <EmptyState icon={CalendarCheck} title={emptyTitle} description={emptyDesc} />;
    }

    return (
      <div className="divide-y divide-line">
        {items.map((interview) => (
          <div
            key={interview._id}
            className="py-3.5 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-canvas/40"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-ink">
                  {interview.applicationId?.company || 'Unknown Company'} — {interview.round}
                </span>
                <StatusBadge status={interview.outcome} type="interview" />
              </div>
              <p className="text-xs text-ink-secondary">
                {interview.applicationId?.jobTitle || 'Role'} •{' '}
                <span className="font-medium text-ink">{formatDateTime(interview.scheduledAt)}</span>
              </p>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-secondary">
                {interview.interviewer && (
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="w-3 h-3" /> {interview.interviewer}
                  </span>
                )}
                {interview.meetingLink && (
                  <a
                    href={interview.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand font-medium hover:underline"
                  >
                    <ExternalLink className="w-3 h-3" /> Join Meeting
                  </a>
                )}
              </div>
              {interview.notes && (
                <p className="text-xs text-ink-secondary bg-canvas border border-line rounded-lg p-2 mt-1.5">
                  {interview.notes}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingInterview(interview);
                  setModalOpen(true);
                }}
                aria-label={`Edit ${interview.round}`}
                className="p-1.5 rounded-lg text-ink-secondary hover:text-brand hover:bg-canvas border border-line"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(interview)}
                aria-label={`Delete ${interview.round}`}
                className="p-1.5 rounded-lg text-ink-secondary hover:text-rose-600 hover:bg-rose-50 border border-line"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-ink-secondary">
          Track interview rounds linked directly to your job applications.
        </p>
        <button
          type="button"
          onClick={() => {
            setEditingInterview(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-medium shrink-0"
        >
          <Plus className="w-4 h-4" />
          Schedule Interview
        </button>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          <SkeletonBox className="h-44 rounded-xl" />
          <SkeletonBox className="h-44 rounded-xl" />
        </div>
      ) : (
        <div className="space-y-4">
          <Card title={`Upcoming Interviews (${upcoming.length})`} bodyClassName="p-0">
            {renderInterviewList(
              upcoming,
              'No upcoming interviews',
              'Schedule an interview round to keep track of dates and meeting links.'
            )}
          </Card>

          <Card title={`Past Interviews (${past.length})`} bodyClassName="p-0">
            {renderInterviewList(
              past,
              'No past interviews',
              'Completed interview rounds will appear here.'
            )}
          </Card>
        </div>
      )}

      <InterviewFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        applications={applications}
        initialData={editingInterview}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Interview"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.round}" from your interview schedule?`
            : ''
        }
      />
    </div>
  );
}
