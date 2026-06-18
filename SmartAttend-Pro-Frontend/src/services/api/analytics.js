import api from './axios';

export const analyticsService = {
  getSessionAnalytics: (sessionId) => api.get(`/analytics/session/${sessionId}`),
  getFraudCases: (sessionId) => api.get(`/fraud/session/${sessionId}`),
};
