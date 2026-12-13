import { useState } from 'react';
import { Target, Edit3, Check } from 'lucide-react';
import Card from '../common/Card';

const STORAGE_KEY = 'careertrack_weekly_goal';

export default function WeeklyGoalsCard({ applications = [] }) {
  const [goal, setGoal] = useState(() => {
    const saved = parseInt(localStorage.getItem(STORAGE_KEY) || '5', 10);
    return Number.isFinite(saved) && saved > 0 ? saved : 5;
  });
  const [editing, setEditing] = useState(false);
  const [draftGoal, setDraftGoal] = useState(String(goal));

  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weeklyCount = applications.filter((app) => {
    if (app.status === 'BOOKMARKED') return false;
    const dateVal = new Date(app.appliedAt || app.createdAt).getTime();
    return dateVal >= sevenDaysAgo;
  }).length;

  const pct = Math.min(Math.round((weeklyCount / goal) * 100), 100);

  const handleSave = () => {
    const parsed = parseInt(draftGoal, 10);
    const nextGoal = Number.isFinite(parsed) && parsed > 0 && parsed <= 100 ? parsed : 5;
    setGoal(nextGoal);
    setDraftGoal(String(nextGoal));
    localStorage.setItem(STORAGE_KEY, String(nextGoal));
    setEditing(false);
  };

  return (
    <Card
      title="Weekly Goal"
      subtitle="Local preference • last 7 days"
      action={
        editing ? (
          <button
            type="button"
            onClick={handleSave}
            aria-label="Save weekly goal"
            className="p-1.5 rounded-lg bg-brand text-white hover:bg-brand-dark"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label="Edit weekly goal"
            className="p-1.5 rounded-lg text-ink-secondary hover:bg-canvas hover:text-ink"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        )
      }
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent-light text-accent flex items-center justify-center">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <p className="text-lg font-bold text-ink leading-tight">
              {weeklyCount}{' '}
              <span className="text-xs font-normal text-ink-secondary">/ {goal} applied</span>
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-accent">{pct}%</span>
      </div>

      {editing && (
        <div className="mb-3 flex items-center gap-2">
          <label htmlFor="weekly-goal-input" className="text-xs text-ink-secondary">
            Target:
          </label>
          <input
            id="weekly-goal-input"
            type="number"
            min={1}
            max={100}
            value={draftGoal}
            onChange={(e) => setDraftGoal(e.target.value)}
            className="w-20 px-2 py-1 text-xs border border-line rounded-md focus:outline-none focus:border-brand"
          />
        </div>
      )}

      <div className="w-full h-2 bg-canvas rounded-full overflow-hidden border border-line/60">
        <div
          className="h-full bg-accent rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-[11px] text-ink-secondary mt-2">
        {weeklyCount >= goal
          ? 'Weekly target reached. Great momentum!'
          : `${goal - weeklyCount} more application${goal - weeklyCount === 1 ? '' : 's'} to hit your target.`}
      </p>
    </Card>
  );
}
