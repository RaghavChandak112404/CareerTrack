import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api/v1';

const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extracts a human-readable error message from an Axios error.
 */
export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (data?.error?.details && Array.isArray(data.error.details) && data.error.details.length > 0) {
    return data.error.details.map((d) => d.message).join(' • ');
  }
  if (data?.error?.message) {
    return data.error.message;
  }
  if (err?.message) {
    return err.message;
  }
  return fallback;
}

export default apiClient;
