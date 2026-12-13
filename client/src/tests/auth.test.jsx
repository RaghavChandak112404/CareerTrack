import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import { authApi } from '../api/authApi';

vi.mock('../api/authApi', () => ({
  authApi: {
    me: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}));

vi.mock('../api/applicationsApi', () => ({
  applicationsApi: {
    stats: vi.fn().mockResolvedValue({ stats: { total: 0, byStatus: {} } }),
    list: vi.fn().mockResolvedValue({ applications: [], pagination: { page: 1, totalPages: 1 } }),
  },
}));

vi.mock('../api/interviewsApi', () => ({
  interviewsApi: {
    list: vi.fn().mockResolvedValue({ interviews: [] }),
  },
}));

function renderApp(initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Authentication & Protected Routes', () => {
  test('redirects unauthenticated users from protected route to /login', async () => {
    authApi.me.mockRejectedValueOnce(new Error('Unauthorized'));
    renderApp(['/']);

    await waitFor(() => {
      expect(screen.getByText(/sign in to your account/i)).toBeInTheDocument();
    });
  });

  test('allows login and navigates to dashboard', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Unauthorized'));
    authApi.login.mockResolvedValueOnce({
      user: { _id: 'u1', name: 'Rohan', email: 'rohan@example.com', role: 'USER' },
    });

    renderApp(['/login']);

    await waitFor(() => {
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/email address/i), 'rohan@example.com');
    await user.type(screen.getByLabelText(/password/i), 'StrongPass123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(authApi.login).toHaveBeenCalledWith({
        email: 'rohan@example.com',
        password: 'StrongPass123',
      });
      expect(screen.getByRole('heading', { name: /quick actions/i })).toBeInTheDocument();
    });
  });

  test('displays backend error when login fails', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Unauthorized'));
    authApi.login.mockRejectedValueOnce({
      response: { data: { error: { message: 'Invalid email or password' } } },
    });

    renderApp(['/login']);

    await waitFor(() => {
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/email address/i), 'rohan@example.com');
    await user.type(screen.getByLabelText(/password/i), 'WrongPass123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password');
    });
  });

  test('validates and submits registration form', async () => {
    const user = userEvent.setup();
    authApi.me.mockRejectedValueOnce(new Error('Unauthorized'));
    authApi.register.mockResolvedValueOnce({
      user: { _id: 'u2', name: 'Priya', email: 'priya@example.com', role: 'USER' },
    });

    renderApp(['/register']);

    await waitFor(() => {
      expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/full name/i), 'Priya');
    await user.type(screen.getByLabelText(/email address/i), 'priya@example.com');
    await user.type(screen.getByLabelText(/password/i), 'StrongPass123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(authApi.register).toHaveBeenCalledWith({
        name: 'Priya',
        email: 'priya@example.com',
        password: 'StrongPass123',
      });
    });
  });
});
