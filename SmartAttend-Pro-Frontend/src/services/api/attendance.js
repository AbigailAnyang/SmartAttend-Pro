import api from './axios';

export const attendanceService = {
  mark: (data) => api.post('/attendance/mark', data),
  getBySession: (sessionId) => api.get(`/sessions/${sessionId}/attendance`),
  getMyAttendance: () => api.get('/my-attendance'),
};
