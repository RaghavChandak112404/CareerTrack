import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

const PAGE_META = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Track your job search momentum, interviews, and offers',
  },
  '/applications': {
    title: 'Applications',
    subtitle: 'Manage, filter, and update your job applications',
  },
  '/pipeline': {
    title: 'Application Pipeline',
    subtitle: 'Visual Kanban workflow across hiring stages',
  },
  '/interviews': {
    title: 'Interviews',
    subtitle: 'Upcoming rounds, meeting links, and outcomes',
  },
  '/integrations': {
    title: 'Import Applications',
    subtitle: 'Import and organize your job applications in CareerTrack.',
  },
  '/imports': {
    title: 'Import Applications',
    subtitle: 'Import and organize your job applications in CareerTrack.',
  },
  '/analytics': {
    title: 'Analytics',
    subtitle: 'Real-time breakdown of your application funnel',
  },
  '/sync': {
    title: 'Sync Activity',
    subtitle: 'Provider status and synchronization logs',
  },
  '/settings': {
    title: 'Settings',
    subtitle: 'Account details and local dashboard preferences',
  },
};

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const meta = PAGE_META[pathname] || { title: 'CareerTrack', subtitle: '' };

  return (
    <div className="min-h-screen bg-canvas flex">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 md:pl-16 flex flex-col min-w-0">
        <TopBar
          title={meta.title}
          subtitle={meta.subtitle}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-5 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
