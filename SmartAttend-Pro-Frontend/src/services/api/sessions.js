import api from './axios';

export const sessionService = {
  start: (data) => api.post('/sessions/start', data),
  end: (id) => api.put(`/sessions/${id}/end`),
  getActive: () => api.get('/sessions/active'),
  getQr: (id) => api.get(`/sessions/${id}/qr`),
};
