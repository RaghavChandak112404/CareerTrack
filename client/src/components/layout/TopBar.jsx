import { Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function TopBar({ title, subtitle, onOpenMobile, actions }) {
  const { user } = useAuth();

  return (
    <header className="h-14 bg-white border-b border-line px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-20">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation"
          className="md:hidden p-1.5 rounded-lg text-ink-secondary hover:bg-canvas hover:text-ink"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-semibold text-ink truncate">{title}</h1>
            <span className="hidden sm:inline-flex text-[11px] font-medium px-2 py-0.5 rounded-full bg-brand-light text-brand">
              CareerTrack
            </span>
          </div>
          {subtitle && (
            <p className="text-[11px] text-ink-secondary truncate hidden sm:block">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {actions}
        <div className="hidden sm:flex flex-col items-end">
          <span className="text-xs font-medium text-ink">{user?.name}</span>
          <span className="text-[11px] text-ink-secondary">{user?.email}</span>
        </div>
      </div>
    </header>
  );
}
