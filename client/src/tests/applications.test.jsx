import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import ApplicationsPage from '../pages/ApplicationsPage';
import PipelinePage from '../pages/PipelinePage';
import { applicationsApi } from '../api/applicationsApi';

vi.mock('../api/applicationsApi', () => ({
  applicationsApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

describe('Applications & Pipeline Management', () => {
  const sampleApp = {
    _id: 'app1',
    company: 'Acme Labs',
    jobTitle: 'MERN Intern',
    platform: 'LINKEDIN',
    jobType: 'INTERNSHIP',
    status: 'APPLIED',
    priority: 'HIGH',
    appliedAt: '2026-12-10T00:00:00.000Z',
  };

  test('lists, creates, edits, and deletes an application', async () => {
    const user = userEvent.setup();
    applicationsApi.list.mockResolvedValue({
      applications: [sampleApp],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    });
    applicationsApi.create.mockResolvedValueOnce({ application: { ...sampleApp, _id: 'app2' } });
    applicationsApi.update.mockResolvedValueOnce({ application: { ...sampleApp, status: 'INTERVIEW' } });
    applicationsApi.remove.mockResolvedValueOnce({ success: true });

    render(
      <MemoryRouter>
        <ApplicationsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('MERN Intern')).toBeInTheDocument();
    });

    // Create flow
    await user.click(screen.getByRole('button', { name: /add application/i }));
    await user.type(screen.getByLabelText(/company \*/i), 'Beta Corp');
    await user.type(screen.getByLabelText(/job title \*/i), 'Full Stack Dev');
    await user.click(screen.getByRole('button', { name: /create application/i }));

    await waitFor(() => {
      expect(applicationsApi.create).toHaveBeenCalled();
    });

    // Edit flow
    await user.click(screen.getByRole('button', { name: /edit acme labs/i }));
    await user.selectOptions(screen.getByLabelText(/^status$/i), 'INTERVIEW');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(applicationsApi.update).toHaveBeenCalledWith(
        'app1',
        expect.objectContaining({ status: 'INTERVIEW' })
      );
    });

    // Delete flow with confirmation dialog
    await user.click(screen.getByRole('button', { name: /delete acme labs/i }));
    expect(screen.getByText(/are you sure you want to delete/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^delete$/i }));

    await waitFor(() => {
      expect(applicationsApi.remove).toHaveBeenCalledWith('app1');
    });
  });

  test('updates application status from PipelinePage', async () => {
    const user = userEvent.setup();
    applicationsApi.list.mockResolvedValueOnce({ applications: [sampleApp] });
    applicationsApi.update.mockResolvedValueOnce({
      application: { ...sampleApp, status: 'OFFER' },
    });

    render(
      <MemoryRouter>
        <PipelinePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('MERN Intern')).toBeInTheDocument();
    });

    const select = screen.getByLabelText(/change status for acme labs/i);
    await user.selectOptions(select, 'OFFER');

    await waitFor(() => {
      expect(applicationsApi.update).toHaveBeenCalledWith('app1', { status: 'OFFER' });
    });
  });
});
