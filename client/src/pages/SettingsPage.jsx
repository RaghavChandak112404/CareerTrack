import { useState } from 'react';
import { LogOut, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Card from '../components/common/Card';
import { formatDate } from '../utils/formatters';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [weeklyGoal, setWeeklyGoal] = useState(() => {
    return localStorage.getItem('careertrack_weekly_goal') || '5';
  });
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveGoal = (e) => {
    e.preventDefault();
    const num = Math.min(Math.max(parseInt(weeklyGoal, 10) || 5, 1), 100);
    setWeeklyGoal(String(num));
    localStorage.setItem('careertrack_weekly_goal', String(num));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 5000);
  };

  return (
    <div className="max-w-2xl space-y-4">
      <Card title="Account Profile" subtitle="Authenticated via HttpOnly JWT cookie">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-brand-light text-brand border border-brand/20 flex items-center justify-center shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 text-xs">
            <p className="text-sm font-semibold text-ink">{user?.name}</p>
            <p className="text-ink-secondary">{user?.email}</p>
            <div className="flex items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-canvas border border-line text-[11px] font-medium text-ink">
                <ShieldCheck className="w-3 h-3 text-brand" />
                Role: {user?.role}
              </span>
              {user?.createdAt && (
                <span className="text-[11px] text-ink-secondary">
                  Joined {formatDate(user.createdAt)}
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card
        title="Local Dashboard Preferences"
        subtitle="Stored locally in your browser (not synced to server)"
      >
        <form onSubmit={handleSaveGoal} className="space-y-3">
          <div>
            <label htmlFor="settings-weekly-goal" className="block text-xs font-medium text-ink mb-1">
              Weekly Application Target
            </label>
            <div className="flex items-center gap-2">
              <input
                id="settings-weekly-goal"
                type="number"
                min={1}
                max={100}
                value={weeklyGoal}
                onChange={(e) => setWeeklyGoal(e.target.value)}
                className="w-28 px-3 py-2 text-sm border border-line rounded-lg focus:outline-none focus:border-brand"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-xs font-medium"
              >
                Save Preference
              </button>
              {savedNotice && (
                <span role="status" className="text-xs text-emerald-700 font-medium">
                  Preference saved
                </span>
              )}
            </div>
          </div>
        </form>
      </Card>

      <Card title="Session">
        <div className="flex items-center justify-between">
          <p className="text-xs text-ink-secondary">
            Sign out of CareerTrack and clear your authentication cookie.
          </p>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-medium"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </Card>
    </div>
  );
}
