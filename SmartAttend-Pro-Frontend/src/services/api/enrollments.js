import api from './axios';

export const enrollmentService = {
  getAll: () => api.get('/enrollments'),
  enroll: (data) => api.post('/enroll', data),
};
