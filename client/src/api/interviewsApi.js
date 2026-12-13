import apiClient from './client';

export const interviewsApi = {
  list: (params = {}) => apiClient.get('/interviews', { params }).then((r) => r.data.data),
  create: (payload) => apiClient.post('/interviews', payload).then((r) => r.data.data),
  update: (id, payload) => apiClient.patch(`/interviews/${id}`, payload).then((r) => r.data.data),
  remove: (id) => apiClient.delete(`/interviews/${id}`).then((r) => r.data),
};
