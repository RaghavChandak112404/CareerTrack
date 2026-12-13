import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Columns3,
  CalendarCheck,
  Upload,
  BarChart3,
  RefreshCw,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/applications', label: 'Applications', icon: Briefcase },
  { to: '/pipeline', label: 'Pipeline', icon: Columns3 },
  { to: '/interviews', label: 'Interviews', icon: CalendarCheck },
  { to: '/integrations', label: 'Import Applications', icon: Upload },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/sync', label: 'Sync Activity', icon: RefreshCw },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const { user, logout } = useAuth();
  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Desktop slim icon-only sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex md:flex-col md:w-16 md:fixed md:inset-y-0 md:left-0 bg-white border-r border-line z-30 items-center py-3 justify-between"
      >
        <div className="flex flex-col items-center gap-3 w-full">
          {/* CareerTrack brand mark */}
          <NavLink
            to="/"
            title="CareerTrack"
            className="w-10 h-10 rounded-xl bg-brand text-white flex items-center justify-center font-bold text-sm tracking-tight shadow-sm hover:bg-brand-dark transition-colors"
          >
            CT
          </NavLink>

          <nav className="flex flex-col items-center gap-1.5 mt-2 w-full px-2">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                title={label}
                aria-label={label}
                className={({ isActive }) =>
                  `group relative w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                    isActive
                      ? 'bg-brand text-white shadow-sm'
                      : 'text-ink-secondary hover:bg-canvas hover:text-ink'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="pointer-events-none absolute left-14 px-2 py-1 rounded-md bg-ink text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-50">
                  {label}
                </span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-2 w-full px-2">
          <NavLink
            to="/settings"
            title={user?.name || 'Profile'}
            aria-label="User profile"
            className="w-9 h-9 rounded-full bg-brand-light text-brand border border-brand/20 flex items-center justify-center text-xs font-semibold"
          >
            {initials}
          </NavLink>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-ink-secondary hover:bg-rose-50 hover:text-rose-600 transition-colors"
          >
            <LogOut className="w-[18px] h-[18px]" />
          </button>
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-ink/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full border-r border-line flex flex-col justify-between p-4 z-10">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center font-bold text-xs">
                    CT
                  </div>
                  <span className="font-semibold text-sm text-ink">CareerTrack</span>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation"
                  className="p-1 rounded-lg text-ink-secondary hover:bg-canvas"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="mt-4 space-y-1">
                {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-brand text-white'
                          : 'text-ink-secondary hover:bg-canvas hover:text-ink'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="pt-3 border-t border-line flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink truncate">{user?.name}</p>
                <p className="text-[11px] text-ink-secondary truncate">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onCloseMobile();
                  logout();
                }}
                aria-label="Sign out"
                className="p-2 rounded-lg text-ink-secondary hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
