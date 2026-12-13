import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { applicationsApi } from '../api/applicationsApi';
import { getApiErrorMessage } from '../api/client';
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  PLATFORM_LABELS,
} from '../utils/constants';
import { formatDate } from '../utils/formatters';
import { SkeletonBox } from '../components/common/Skeleton';
import ApplicationFormModal from '../components/applications/ApplicationFormModal';

export default function PipelinePage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  const loadApplications = useCallback(async () => {
    try {
      setError('');
      const res = await applicationsApi.list({ limit: 100, sortBy: 'createdAt', sortOrder: 'desc' });
      setApplications(res.applications || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load pipeline.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      setUpdatingId(appId);
      setError('');
      const res = await applicationsApi.update(appId, { status: newStatus });
      setApplications((prev) =>
        prev.map((item) => (item._id === appId ? res.application : item))
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update application status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {APPLICATION_STATUSES.map((s) => (
          <SkeletonBox key={s} className="h-80 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-ink-secondary">
          Move applications across hiring stages using the stage selector or drag-and-drop.
        </p>
        <button
          type="button"
          onClick={() => setFormOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-medium shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Application
        </button>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Kanban board: 6-column grid on xl desktop, horizontally scrollable below xl */}
      <div className="flex xl:grid xl:grid-cols-6 gap-3 overflow-x-auto xl:overflow-visible pb-3">
        {APPLICATION_STATUSES.map((status) => {
          const columnApps = applications.filter((a) => a.status === status);
          return (
            <div
              key={status}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const draggedId = e.dataTransfer.getData('text/plain');
                if (draggedId) {
                  const targetApp = applications.find((a) => a._id === draggedId);
                  if (targetApp && targetApp.status !== status) {
                    handleStatusChange(draggedId, status);
                  }
                }
              }}
              className="w-64 xl:w-auto shrink-0 bg-white border border-line rounded-xl shadow-card flex flex-col max-h-[72vh]"
            >
              <div className="px-3.5 py-2.5 border-b border-line flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">{STATUS_LABELS[status]}</span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-canvas text-ink-secondary border border-line">
                  {columnApps.length}
                </span>
              </div>

              <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1 bg-canvas/40">
                {columnApps.length === 0 ? (
                  <p className="text-[11px] text-ink-secondary text-center py-6">No items</p>
                ) : (
                  columnApps.map((app) => (
                    <div
                      key={app._id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', app._id)}
                      className="bg-white border border-line rounded-lg p-3 shadow-card space-y-2 cursor-grab active:cursor-grabbing"
                    >
                      <div>
                        <p className="text-xs font-semibold text-ink truncate">{app.jobTitle}</p>
                        <p className="text-[11px] text-ink-secondary truncate">{app.company}</p>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-ink-secondary">
                        <span>{PLATFORM_LABELS[app.platform] || app.platform}</span>
                        <span>{formatDate(app.appliedAt)}</span>
                      </div>

                      <select
                        value={app.status}
                        disabled={updatingId === app._id}
                        onChange={(e) => handleStatusChange(app._id, e.target.value)}
                        aria-label={`Change status for ${app.company}`}
                        className="w-full px-2 py-1 text-[11px] border border-line rounded-md bg-canvas text-ink focus:outline-none focus:border-brand disabled:opacity-50"
                      >
                        {APPLICATION_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ApplicationFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={async (payload) => {
          await applicationsApi.create(payload);
          await loadApplications();
        }}
      />
    </div>
  );
}
