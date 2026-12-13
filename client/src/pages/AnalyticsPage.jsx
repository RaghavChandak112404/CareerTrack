import { useCallback, useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { applicationsApi } from '../api/applicationsApi';
import { getApiErrorMessage } from '../api/client';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import { SkeletonBox } from '../components/common/Skeleton';
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  PLATFORM_LABELS,
} from '../utils/constants';

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [statsRes, appsRes] = await Promise.all([
        applicationsApi.stats(),
        applicationsApi.list({ limit: 100, sortBy: 'appliedAt', sortOrder: 'asc' }),
      ]);
      setStats(statsRes.stats);
      setApplications(appsRes.applications || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load analytics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SkeletonBox className="h-72 rounded-xl" />
        <SkeletonBox className="h-72 rounded-xl" />
        <SkeletonBox className="h-72 rounded-xl lg:col-span-2" />
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
        {error}
      </div>
    );
  }

  if (!stats || stats.total === 0) {
    return (
      <Card>
        <EmptyState
          icon={BarChart3}
          title="No analytics data yet"
          description="Add job applications to visualize your pipeline funnel, platform breakdown, and timeline."
        />
      </Card>
    );
  }

  const statusData = APPLICATION_STATUSES.map((status) => ({
    name: STATUS_LABELS[status],
    count: stats.byStatus?.[status] || 0,
  }));

  const platformData = Object.entries(stats.byPlatform || {}).map(([key, count]) => ({
    name: PLATFORM_LABELS[key] || key,
    count,
  }));

  // Group applications over time by date (DD MMM)
  const timelineMap = new Map();
  applications.forEach((app) => {
    const d = new Date(app.appliedAt || app.createdAt);
    if (Number.isNaN(d.getTime())) return;
    const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    timelineMap.set(label, (timelineMap.get(label) || 0) + 1);
  });
  const timelineData = Array.from(timelineMap.entries()).map(([date, count]) => ({
    date,
    count,
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Applications by Status" subtitle={`Total tracked: ${stats.total}`}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E1E7E6" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#737C7B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#737C7B' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#075B58" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Applications by Platform" subtitle="Distribution across job sources">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E1E7E6" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#737C7B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#737C7B' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#D65A16" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="Applications Over Time" subtitle="Based on recorded application dates">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timelineData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E1E7E6" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#737C7B' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#737C7B' }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#075B58"
                fill="#EBF3F2"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
