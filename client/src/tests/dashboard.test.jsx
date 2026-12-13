import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import DashboardPage from '../pages/DashboardPage';
import { applicationsApi } from '../api/applicationsApi';
import { interviewsApi } from '../api/interviewsApi';

vi.mock('../api/applicationsApi', () => ({
  applicationsApi: {
    stats: vi.fn(),
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock('../api/interviewsApi', () => ({
  interviewsApi: {
    list: vi.fn(),
    create: vi.fn(),
  },
}));

describe('DashboardPage', () => {
  test('renders stats, recent activity, saved jobs, offers, and right-panel widgets', async () => {
    applicationsApi.stats.mockResolvedValueOnce({
      stats: {
        total: 3,
        byStatus: { APPLIED: 1, INTERVIEW: 0, BOOKMARKED: 1, OFFER: 1 },
      },
    });
    applicationsApi.list.mockResolvedValueOnce({
      applications: [
        {
          _id: 'a1',
          company: 'Frigga Cloud',
          jobTitle: 'SDE Intern',
          platform: 'INTERNSHALA',
          status: 'APPLIED',
          appliedAt: new Date().toISOString(),
        },
        {
          _id: 'a2',
          company: 'Stripe',
          jobTitle: 'Backend Engineer',
          platform: 'LINKEDIN',
          status: 'BOOKMARKED',
          createdAt: new Date().toISOString(),
        },
        {
          _id: 'a3',
          company: 'Razorpay',
          jobTitle: 'Product Engineer',
          platform: 'WELLFOUND',
          status: 'OFFER',
          salary: '₹18 LPA',
          createdAt: new Date().toISOString(),
        },
      ],
    });
    interviewsApi.list.mockResolvedValueOnce({
      interviews: [
        {
          _id: 'i1',
          round: 'Technical Round 1',
          scheduledAt: new Date(Date.now() + 86400000).toISOString(),
          outcome: 'PENDING',
          applicationId: { _id: 'a1', company: 'Frigga Cloud', jobTitle: 'SDE Intern' },
        },
      ],
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Quick Actions')).toBeInTheDocument();
      expect(screen.getByText('Weekly Goal')).toBeInTheDocument();
      expect(screen.getByText('Calendar & Tasks')).toBeInTheDocument();
      expect(screen.getAllByText('SDE Intern').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Product Engineer').length).toBeGreaterThan(0);
    });
  });

  test('renders empty states when no applications or interviews exist', async () => {
    applicationsApi.stats.mockResolvedValueOnce({ stats: { total: 0, byStatus: {} } });
    applicationsApi.list.mockResolvedValueOnce({ applications: [] });
    interviewsApi.list.mockResolvedValueOnce({ interviews: [] });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('No applications yet')).toBeInTheDocument();
      expect(screen.getByText('No upcoming interviews')).toBeInTheDocument();
      expect(screen.getByText('No saved jobs')).toBeInTheDocument();
      expect(screen.getByText('No offers yet')).toBeInTheDocument();
    });
  });

  test('handles API failure gracefully with retry button', async () => {
    applicationsApi.stats.mockRejectedValueOnce({
      response: { data: { error: { message: 'Server unavailable' } } },
    });
    applicationsApi.list.mockResolvedValueOnce({ applications: [] });
    interviewsApi.list.mockResolvedValueOnce({ interviews: [] });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Server unavailable');
      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    });
  });
});
