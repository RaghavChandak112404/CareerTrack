import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Bookmark,
  CalendarPlus,
  Search,
  BarChart3,
  Briefcase,
  CalendarCheck,
  Award,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { applicationsApi } from '../api/applicationsApi';
import { interviewsApi } from '../api/interviewsApi';
import { getApiErrorMessage } from '../api/client';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { DashboardSkeleton } from '../components/common/Skeleton';
import WeeklyGoalsCard from '../components/dashboard/WeeklyGoalsCard';
import CalendarTasksCard from '../components/dashboard/CalendarTasksCard';
import ApplicationFormModal from '../components/applications/ApplicationFormModal';
import ApplicationDetailModal from '../components/applications/ApplicationDetailModal';
import InterviewFormModal from '../components/interviews/InterviewFormModal';
import { PLATFORM_LABELS } from '../utils/constants';
import { formatDate, formatDateTime, formatRelativeDate } from '../utils/formatters';

export default function DashboardPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ total: 0, byStatus: {} });
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);

  // Modal states
  const [appModalOpen, setAppModalOpen] = useState(false);
  const [appDefaultStatus, setAppDefaultStatus] = useState('APPLIED');
  const [editingApp, setEditingApp] = useState(null);
  const [detailApp, setDetailApp] = useState(null);
  const [interviewModalOpen, setInterviewModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setError('');
      const [statsRes, appsRes, interviewsRes] = await Promise.all([
        applicationsApi.stats(),
        applicationsApi.list({ limit: 50, sortBy: 'createdAt', sortOrder: 'desc' }),
        interviewsApi.list(),
      ]);
      setStats(statsRes.stats || { total: 0, byStatus: {} });
      setApplications(appsRes.applications || []);
      setInterviews(interviewsRes.interviews || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSaveApplication = async (payload, id) => {
    if (id) {
      await applicationsApi.update(id, payload);
    } else {
      await applicationsApi.create(payload);
    }
    await loadDashboard();
  };

  const handleSaveInterview = async (payload) => {
    await interviewsApi.create(payload);
    await loadDashboard();
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  const byStatus = stats.byStatus || {};
  const appliedCount = byStatus.APPLIED || 0;
  const interviewCount = byStatus.INTERVIEW || 0;
  const savedCount = byStatus.BOOKMARKED || 0;
  const activeCount =
    (byStatus.APPLIED || 0) +
    (byStatus.ASSESSMENT || 0) +
    (byStatus.INTERVIEW || 0) +
    (byStatus.OFFER || 0);

  const recentApps = applications.slice(0, 5);
  const savedApps = applications.filter((a) => a.status === 'BOOKMARKED').slice(0, 4);
  const offerApps = applications.filter((a) => a.status === 'OFFER').slice(0, 4);
  const upcomingInterviews = interviews
    .filter((i) => i.outcome === 'PENDING' || new Date(i.scheduledAt).getTime() >= Date.now())
    .slice(0, 4);

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={loadDashboard}
            className="font-semibold underline ml-3"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* CENTER COLUMN */}
        <div className="lg:col-span-8 space-y-4">
          {/* Quick Actions */}
          <Card title="Quick Actions" bodyClassName="p-3.5">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingApp(null);
                  setAppDefaultStatus('APPLIED');
                  setAppModalOpen(true);
                }}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-brand text-white hover:bg-brand-dark text-xs font-medium transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Application</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingApp(null);
                  setAppDefaultStatus('BOOKMARKED');
                  setAppModalOpen(true);
                }}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-canvas hover:bg-brand-light text-ink border border-line text-xs font-medium transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5 text-brand" />
                <span>Save Job</span>
              </button>

              <button
                type="button"
                onClick={() => setInterviewModalOpen(true)}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-canvas hover:bg-accent-light text-ink border border-line text-xs font-medium transition-colors"
              >
                <CalendarPlus className="w-3.5 h-3.5 text-accent" />
                <span>Schedule Interview</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/applications')}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-canvas hover:bg-slate-100 text-ink border border-line text-xs font-medium transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-ink-secondary" />
                <span>View Jobs</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/analytics')}
                className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-canvas hover:bg-slate-100 text-ink border border-line text-xs font-medium transition-colors"
              >
                <BarChart3 className="w-3.5 h-3.5 text-brand" />
                <span>Analytics</span>
              </button>
            </div>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white border border-line rounded-xl p-3.5 shadow-card">
              <p className="text-xs text-ink-secondary">Applied</p>
              <p className="text-2xl font-bold text-brand mt-1">{appliedCount}</p>
              <p className="text-[11px] text-ink-secondary mt-0.5">Submitted roles</p>
            </div>

            <div className="bg-white border border-line rounded-xl p-3.5 shadow-card">
              <p className="text-xs text-ink-secondary">Interviews</p>
              <p className="text-2xl font-bold text-accent mt-1">{interviewCount}</p>
              <p className="text-[11px] text-ink-secondary mt-0.5">In interview stage</p>
            </div>

            <div className="bg-white border border-line rounded-xl p-3.5 shadow-card">
              <p className="text-xs text-ink-secondary">Active Applications</p>
              <p className="text-2xl font-bold text-ink mt-1">{activeCount}</p>
              <p className="text-[11px] text-ink-secondary mt-0.5">In progress</p>
            </div>

            <div className="bg-white border border-line rounded-xl p-3.5 shadow-card">
              <p className="text-xs text-ink-secondary">Saved</p>
              <p className="text-2xl font-bold text-ink mt-1">{savedCount}</p>
              <p className="text-[11px] text-ink-secondary mt-0.5">Bookmarked jobs</p>
            </div>
          </div>

          {/* Recent Activity & Interview Opportunities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card
              title="Recent Activity"
              action={
                <Link
                  to="/applications"
                  className="text-xs font-medium text-brand hover:underline inline-flex items-center gap-1"
                >
                  All <ArrowRight className="w-3 h-3" />
                </Link>
              }
            >
              {recentApps.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="No applications yet"
                  description="Add your first job application to start tracking."
                />
              ) : (
                <ul className="divide-y divide-line">
                  {recentApps.map((app) => (
                    <li key={app._id} className="py-2.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setDetailApp(app)}
                        className="w-full text-left flex items-center justify-between gap-2 hover:bg-canvas/70 rounded-lg p-1 -m-1 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-ink truncate">{app.jobTitle}</p>
                          <p className="text-[11px] text-ink-secondary truncate">
                            {app.company} • {PLATFORM_LABELS[app.platform] || app.platform} •{' '}
                            {formatRelativeDate(app.appliedAt || app.createdAt)}
                          </p>
                        </div>
                        <StatusBadge status={app.status} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card
              title="Interview Opportunities"
              action={
                <Link
                  to="/interviews"
                  className="text-xs font-medium text-brand hover:underline inline-flex items-center gap-1"
                >
                  Schedule <ArrowRight className="w-3 h-3" />
                </Link>
              }
            >
              {upcomingInterviews.length === 0 ? (
                <EmptyState
                  icon={CalendarCheck}
                  title="No upcoming interviews"
                  description="Schedule an interview round from Quick Actions."
                />
              ) : (
                <ul className="divide-y divide-line">
                  {upcomingInterviews.map((interview) => (
                    <li key={interview._id} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-ink truncate">
                            {interview.applicationId?.company || 'Company'} — {interview.round}
                          </p>
                          <p className="text-[11px] text-ink-secondary truncate">
                            {interview.applicationId?.jobTitle || 'Role'} •{' '}
                            {formatDateTime(interview.scheduledAt)}
                          </p>
                        </div>
                        {interview.meetingLink && (
                          <a
                            href={interview.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-medium text-brand hover:underline inline-flex items-center gap-0.5 shrink-0"
                          >
                            Join <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* Saved Applications & Offers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card
              title="Saved Applications"
              action={
                <Link to="/applications?status=BOOKMARKED" className="text-xs text-brand hover:underline">
                  View all
                </Link>
              }
            >
              {savedApps.length === 0 ? (
                <EmptyState
                  icon={Bookmark}
                  title="No saved jobs"
                  description="Bookmark roles you plan to apply for later."
                />
              ) : (
                <ul className="space-y-2">
                  {savedApps.map((app) => (
                    <li
                      key={app._id}
                      className="p-2.5 rounded-lg bg-canvas border border-line flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink truncate">{app.jobTitle}</p>
                        <p className="text-[11px] text-ink-secondary truncate">
                          {app.company} • {formatDate(app.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingApp(app);
                          setAppModalOpen(true);
                        }}
                        className="text-[11px] font-medium text-brand hover:underline shrink-0"
                      >
                        Update
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card
              title="Offers"
              action={
                <Link to="/applications?status=OFFER" className="text-xs text-brand hover:underline">
                  View all
                </Link>
              }
            >
              {offerApps.length === 0 ? (
                <EmptyState
                  icon={Award}
                  title="No offers yet"
                  description="Offers you receive will be highlighted here."
                />
              ) : (
                <ul className="space-y-2">
                  {offerApps.map((app) => (
                    <li
                      key={app._id}
                      className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink truncate">{app.jobTitle}</p>
                        <p className="text-[11px] text-ink-secondary truncate">
                          {app.company} {app.salary ? `• ${app.salary}` : ''}
                        </p>
                      </div>
                      <StatusBadge status="OFFER" />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="lg:col-span-4 space-y-4">
          <WeeklyGoalsCard applications={applications} />
          <CalendarTasksCard interviews={interviews} />
        </div>
      </div>

      {/* Modals */}
      <ApplicationFormModal
        isOpen={appModalOpen}
        onClose={() => setAppModalOpen(false)}
        onSubmit={handleSaveApplication}
        initialData={editingApp}
        defaultStatus={appDefaultStatus}
      />

      <ApplicationDetailModal
        application={detailApp}
        isOpen={Boolean(detailApp)}
        onClose={() => setDetailApp(null)}
        onEdit={(app) => {
          setEditingApp(app);
          setAppModalOpen(true);
        }}
      />

      <InterviewFormModal
        isOpen={interviewModalOpen}
        onClose={() => setInterviewModalOpen(false)}
        onSubmit={handleSaveInterview}
        applications={applications}
      />
    </div>
  );
}
