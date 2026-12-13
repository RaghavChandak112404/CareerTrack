import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import InterviewsPage from '../pages/InterviewsPage';
import ImportApplicationsPage from '../pages/ImportApplicationsPage';
import { interviewsApi } from '../api/interviewsApi';
import { applicationsApi } from '../api/applicationsApi';
import { importsApi } from '../api/importsApi';

vi.mock('../api/interviewsApi', () => ({
  interviewsApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

vi.mock('../api/applicationsApi', () => ({
  applicationsApi: {
    list: vi.fn(),
  },
}));

vi.mock('../api/importsApi', () => ({
  importsApi: {
    preview: vi.fn(),
    confirm: vi.fn(),
  },
}));

describe('Interviews & Import Applications Pages', () => {
  test('renders interviews and schedules a new interview', async () => {
    const user = userEvent.setup();
    interviewsApi.list.mockResolvedValue({
      interviews: [
        {
          _id: 'int1',
          round: 'Screening Call',
          scheduledAt: new Date(Date.now() + 86400000).toISOString(),
          outcome: 'PENDING',
          applicationId: { _id: 'app1', company: 'Frigga Cloud', jobTitle: 'SDE Intern' },
        },
      ],
    });
    applicationsApi.list.mockResolvedValue({
      applications: [{ _id: 'app1', company: 'Frigga Cloud', jobTitle: 'SDE Intern' }],
    });
    interviewsApi.create.mockResolvedValueOnce({ interview: { _id: 'int2' } });

    render(
      <MemoryRouter>
        <InterviewsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Frigga Cloud — Screening Call/)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /schedule interview/i }));
    await user.type(screen.getByLabelText(/interview round \*/i), 'System Design');
    await user.type(screen.getByLabelText(/date & time \*/i), '2026-12-25T11:00');
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /^schedule interview$/i }));

    await waitFor(() => {
      expect(interviewsApi.create).toHaveBeenCalledWith(
        expect.objectContaining({
          applicationId: 'app1',
          round: 'System Design',
        })
      );
    });
  });

  test('renders Structured Job Record Import without external connector cards and previews/confirms JSON', async () => {
    const user = userEvent.setup();
    importsApi.preview.mockResolvedValueOnce({
      total: 2,
      validCount: 1,
      duplicateCount: 1,
      invalidCount: 0,
      items: [
        {
          index: 0,
          status: 'VALID',
          reason: null,
          record: {
            company: 'Frigga Cloud',
            jobTitle: 'Software Developer Intern',
            platform: 'INTERNSHALA',
            status: 'APPLIED',
          },
        },
        {
          index: 1,
          status: 'DUPLICATE',
          reason: 'Matches an existing application or earlier record in this import',
          record: {
            company: 'Razorpay',
            jobTitle: 'Backend Engineer',
            platform: 'LINKEDIN',
            status: 'BOOKMARKED',
          },
        },
      ],
    });
    importsApi.confirm.mockResolvedValueOnce({
      createdCount: 1,
      skippedCount: 1,
      createdApplications: [{ _id: 'app-new' }],
      skipped: [{ index: 1, status: 'DUPLICATE' }],
    });

    render(
      <MemoryRouter>
        <ImportApplicationsPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Structured Job Record Import')).toBeInTheDocument();
    expect(screen.queryByText('External Connectors')).not.toBeInTheDocument();
    expect(screen.queryByText('NOT_SUPPORTED')).not.toBeInTheDocument();
    expect(screen.queryByText('NOT_CONFIGURED')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^connect$/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /load sample json/i }));
    await user.click(screen.getByRole('button', { name: /preview import/i }));

    await waitFor(() => {
      expect(importsApi.preview).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Total: 2')).toBeInTheDocument();
      expect(screen.getByText('Valid: 1')).toBeInTheDocument();
      expect(screen.getByText('Duplicates: 1')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /confirm import \(1 valid\)/i }));

    await waitFor(() => {
      expect(importsApi.confirm).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('status')).toHaveTextContent(
        /import complete: 1 application created, 1 skipped/i
      );
    });
  });

  test('parses uploaded CSV file including quoted fields and previews records', async () => {
    const user = userEvent.setup();
    importsApi.preview.mockResolvedValueOnce({
      total: 1,
      validCount: 1,
      duplicateCount: 0,
      invalidCount: 0,
      items: [
        {
          index: 0,
          status: 'VALID',
          reason: null,
          record: {
            company: 'Zerodha',
            jobTitle: 'Backend Developer',
            platform: 'COMPANY_WEBSITE',
            status: 'APPLIED',
          },
        },
      ],
    });

    render(
      <MemoryRouter>
        <ImportApplicationsPage />
      </MemoryRouter>
    );

    const csvContent =
      'company,jobTitle,platform,location,salary,status\n' +
      'Zerodha,Backend Developer,COMPANY_WEBSITE,"Bengaluru, India","₹25,000/mo",APPLIED';
    const file = new File([csvContent], 'applications.csv', { type: 'text/csv' });

    const input = document.getElementById('import-file-upload');
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      const textarea = screen.getByLabelText(/import payload/i);
      expect(textarea.value).toContain('Zerodha');
      expect(textarea.value).toContain('Bengaluru, India');
      expect(textarea.value).toContain('₹25,000/mo');
    });

    await user.click(screen.getByRole('button', { name: /preview import/i }));

    await waitFor(() => {
      expect(importsApi.preview).toHaveBeenCalledWith([
        {
          company: 'Zerodha',
          jobTitle: 'Backend Developer',
          platform: 'COMPANY_WEBSITE',
          location: 'Bengaluru, India',
          salary: '₹25,000/mo',
          status: 'APPLIED',
        },
      ]);
    });
  });
});
