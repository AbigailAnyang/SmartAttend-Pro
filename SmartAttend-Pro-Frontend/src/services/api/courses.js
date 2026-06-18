import api from './axios';

export const courseService = {
  getAll: () => api.get('/courses'),
  create: (data) => api.post('/courses', data),
};
