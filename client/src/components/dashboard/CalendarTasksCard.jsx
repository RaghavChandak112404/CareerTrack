import { useState } from 'react';
import { Calendar, Plus, Trash2, CheckSquare, Square } from 'lucide-react';
import Card from '../common/Card';
import { formatDateTime } from '../../utils/formatters';

const TASKS_STORAGE_KEY = 'careertrack_local_tasks';

export default function CalendarTasksCard({ interviews = [] }) {
  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem(TASKS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [newTask, setNewTask] = useState('');

  const upcomingInterviews = interviews
    .filter((i) => new Date(i.scheduledAt).getTime() >= Date.now() - 3600000)
    .slice(0, 4);

  const persistTasks = (next) => {
    setTasks(next);
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(next));
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    persistTasks([
      ...tasks,
      { id: Date.now().toString(), text: newTask.trim(), done: false },
    ]);
    setNewTask('');
  };

  const toggleTask = (id) => {
    persistTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const removeTask = (id) => {
    persistTasks(tasks.filter((t) => t.id !== id));
  };

  return (
    <Card title="Calendar & Tasks" subtitle="Upcoming interviews & local checklist">
      {/* Upcoming interviews */}
      <div className="mb-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-2">
          Upcoming Schedule
        </p>
        {upcomingInterviews.length === 0 ? (
          <p className="text-xs text-ink-secondary py-2">No upcoming interviews scheduled.</p>
        ) : (
          <ul className="space-y-2">
            {upcomingInterviews.map((interview) => (
              <li
                key={interview._id}
                className="p-2.5 rounded-lg bg-canvas border border-line flex items-start gap-2.5"
              >
                <Calendar className="w-3.5 h-3.5 text-brand mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-ink truncate">
                    {interview.applicationId?.company || 'Interview'} — {interview.round}
                  </p>
                  <p className="text-[11px] text-ink-secondary">
                    {formatDateTime(interview.scheduledAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Compact local-only tasks */}
      <div className="pt-3 border-t border-line">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
            Quick Tasks (Local)
          </p>
        </div>

        <form onSubmit={addTask} className="flex gap-1.5 mb-2.5">
          <input
            id="local-task-input"
            name="localTask"
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add follow-up reminder..."
            aria-label="New local task"
            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-line rounded-lg focus:outline-none focus:border-brand"
          />
          <button
            type="submit"
            aria-label="Add task"
            className="p-1.5 rounded-lg bg-brand text-white hover:bg-brand-dark shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </form>

        {tasks.length === 0 ? (
          <p className="text-[11px] text-ink-secondary">No local tasks yet.</p>
        ) : (
          <ul className="space-y-1.5 max-h-40 overflow-y-auto">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-2 text-xs py-1 px-1.5 rounded hover:bg-canvas"
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="flex items-center gap-2 min-w-0 text-left flex-1"
                >
                  {task.done ? (
                    <CheckSquare className="w-3.5 h-3.5 text-brand shrink-0" />
                  ) : (
                    <Square className="w-3.5 h-3.5 text-ink-secondary shrink-0" />
                  )}
                  <span
                    className={`truncate ${
                      task.done ? 'line-through text-ink-secondary' : 'text-ink'
                    }`}
                  >
                    {task.text}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => removeTask(task.id)}
                  aria-label="Remove task"
                  className="text-ink-secondary hover:text-rose-600 p-0.5"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
