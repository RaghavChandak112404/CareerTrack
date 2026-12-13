import apiClient from './client';

export const importsApi = {
  preview: (records) => apiClient.post('/imports/preview', { records }).then((r) => r.data.data),
  confirm: (records) => apiClient.post('/imports/confirm', { records }).then((r) => r.data.data),
};

export const syncApi = {
  status: () => apiClient.get('/sync/status').then((r) => r.data.data),
  logs: (params = {}) => apiClient.get('/sync/logs', { params }).then((r) => r.data.data),
  retry: (integrationId) => apiClient.post(`/sync/${integrationId}/retry`).then((r) => r.data.data),
};
