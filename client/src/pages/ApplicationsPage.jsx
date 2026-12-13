import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  ExternalLink,
  Pencil,
  Trash2,
  Eye,
  Briefcase,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { applicationsApi } from '../api/applicationsApi';
import { getApiErrorMessage } from '../api/client';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { SkeletonBox } from '../components/common/Skeleton';
import ApplicationFormModal from '../components/applications/ApplicationFormModal';
import ApplicationDetailModal from '../components/applications/ApplicationDetailModal';
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  PLATFORMS,
  PLATFORM_LABELS,
  JOB_TYPE_LABELS,
  PRIORITY_LABELS,
  PRIORITY_BADGE_CLASSES,
} from '../utils/constants';
import { formatDate } from '../utils/formatters';

export default function ApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [platformFilter, setPlatformFilter] = useState(searchParams.get('platform') || '');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [detailApp, setDetailApp] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await applicationsApi.list({
        page,
        limit: 10,
        search: search.trim(),
        status: statusFilter,
        platform: platformFilter,
        sortBy,
        sortOrder,
      });
      setApplications(res.applications || []);
      setPagination(res.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load applications.'));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, platformFilter, sortBy, sortOrder]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleFilterChange = (setter, key, value) => {
    setter(value);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const handleSave = async (payload, id) => {
    if (id) {
      await applicationsApi.update(id, payload);
    } else {
      await applicationsApi.create(payload);
    }
    await fetchApplications();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await applicationsApi.remove(deleteTarget._id);
      setDeleteTarget(null);
      await fetchApplications();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete application.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <Card bodyClassName="p-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-2.5 flex-1">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-ink-secondary absolute left-3 top-2.5" />
              <input
                id="apps-search"
                name="search"
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search company or job title..."
                aria-label="Search applications"
                className="w-full pl-9 pr-3 py-2 text-xs border border-line rounded-lg focus:outline-none focus:border-brand"
              />
            </div>

            <select
              id="apps-status-filter"
              name="statusFilter"
              value={statusFilter}
              onChange={(e) => handleFilterChange(setStatusFilter, 'status', e.target.value)}
              aria-label="Filter by status"
              className="px-3 py-2 text-xs border border-line rounded-lg bg-white focus:outline-none focus:border-brand"
            >
              <option value="">All Statuses</option>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>

            <select
              id="apps-platform-filter"
              name="platformFilter"
              value={platformFilter}
              onChange={(e) => handleFilterChange(setPlatformFilter, 'platform', e.target.value)}
              aria-label="Filter by platform"
              className="px-3 py-2 text-xs border border-line rounded-lg bg-white focus:outline-none focus:border-brand"
            >
              <option value="">All Platforms</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {PLATFORM_LABELS[p]}
                </option>
              ))}
            </select>

            <select
              id="apps-sort"
              name="sort"
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => {
                const [sb, so] = e.target.value.split(':');
                setSortBy(sb);
                setSortOrder(so);
                setPage(1);
              }}
              aria-label="Sort applications"
              className="px-3 py-2 text-xs border border-line rounded-lg bg-white focus:outline-none focus:border-brand"
            >
              <option value="createdAt:desc">Newest Added</option>
              <option value="appliedAt:desc">Recently Applied</option>
              <option value="appliedAt:asc">Oldest Applied</option>
              <option value="createdAt:asc">Oldest Added</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-medium shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Application
          </button>
        </div>
      </Card>

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Applications Table */}
      <Card bodyClassName="p-0">
        {loading ? (
          <div className="p-4 space-y-3">
            <SkeletonBox className="h-10" />
            <SkeletonBox className="h-10" />
            <SkeletonBox className="h-10" />
          </div>
        ) : applications.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No applications found"
            description="Try adjusting your filters or add a new job application."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingApp(null);
                  setFormOpen(true);
                }}
                className="px-3.5 py-2 text-xs font-medium text-white bg-brand rounded-lg hover:bg-brand-dark"
              >
                Add Application
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-line bg-canvas/60 text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
                  <th className="py-3 px-4">Role & Company</th>
                  <th className="py-3 px-4">Platform</th>
                  <th className="py-3 px-4 hidden md:table-cell">Type & Location</th>
                  <th className="py-3 px-4 hidden lg:table-cell">Compensation</th>
                  <th className="py-3 px-4">Applied</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Priority</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-xs">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-canvas/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-ink">{app.jobTitle}</div>
                      <div className="text-ink-secondary">{app.company}</div>
                    </td>
                    <td className="py-3 px-4 text-ink-secondary">
                      {PLATFORM_LABELS[app.platform] || app.platform}
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-ink-secondary">
                      <div>{JOB_TYPE_LABELS[app.jobType] || app.jobType}</div>
                      {app.location && <div className="text-[11px]">{app.location}</div>}
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell text-ink">
                      {app.salary || '—'}
                    </td>
                    <td className="py-3 px-4 text-ink-secondary whitespace-nowrap">
                      {formatDate(app.appliedAt)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-3 px-4 hidden sm:table-cell">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                          PRIORITY_BADGE_CLASSES[app.priority] || ''
                        }`}
                      >
                        {PRIORITY_LABELS[app.priority] || app.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        {app.jobUrl && (
                          <a
                            href={app.jobUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open job posting"
                            aria-label={`Open ${app.company} job URL`}
                            className="p-1.5 rounded-lg text-ink-secondary hover:text-brand hover:bg-canvas"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setDetailApp(app)}
                          title="View details"
                          aria-label={`View ${app.company} details`}
                          className="p-1.5 rounded-lg text-ink-secondary hover:text-ink hover:bg-canvas"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingApp(app);
                            setFormOpen(true);
                          }}
                          title="Edit"
                          aria-label={`Edit ${app.company}`}
                          className="p-1.5 rounded-lg text-ink-secondary hover:text-brand hover:bg-canvas"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(app)}
                          title="Delete"
                          aria-label={`Delete ${app.company}`}
                          className="p-1.5 rounded-lg text-ink-secondary hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-line flex items-center justify-between text-xs text-ink-secondary">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-line bg-white hover:bg-canvas disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-1.5 rounded-lg border border-line bg-white hover:bg-canvas disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </Card>

      <ApplicationFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSave}
        initialData={editingApp}
      />

      <ApplicationDetailModal
        application={detailApp}
        isOpen={Boolean(detailApp)}
        onClose={() => setDetailApp(null)}
        onEdit={(app) => {
          setEditingApp(app);
          setFormOpen(true);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Application"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.jobTitle}" at ${deleteTarget.company}? Associated interviews will also be removed.`
            : ''
        }
      />
    </div>
  );
}
