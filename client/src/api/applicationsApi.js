import apiClient from './client';

export const applicationsApi = {
  list: (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    );
    return apiClient.get('/applications', { params: cleanParams }).then((r) => r.data.data);
  },
  getById: (id) => apiClient.get(`/applications/${id}`).then((r) => r.data.data),
  create: (payload) => apiClient.post('/applications', payload).then((r) => r.data.data),
  update: (id, payload) => apiClient.patch(`/applications/${id}`, payload).then((r) => r.data.data),
  remove: (id) => apiClient.delete(`/applications/${id}`).then((r) => r.data),
  stats: () => apiClient.get('/applications/stats').then((r) => r.data.data),
};
