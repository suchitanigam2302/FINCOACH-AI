import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  sendOTP: (phone) => api.post('/auth/send-otp', { phone }),
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
};

// Profile API
export const profileAPI = {
  updateWork: (data) => api.post('/profile/work', data),
  updateGoals: (data) => api.post('/profile/goals', data),
  getProfile: () => api.get('/profile/me'),
  getOnboardingStatus: () => api.get('/profile/onboarding-status'),
};

// Transactions API
export const transactionsAPI = {
  add: (data) => api.post('/transactions/add', data),
  list: (params) => api.get('/transactions/list', { params }),
  uploadCSV: (file) => {
    const formData = new FormData();
    formData.append('csvFile', file);
    return api.post('/transactions/upload-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getSummary: (period) => api.get('/transactions/summary', { params: { period } }),
};

// Agent API
export const agentAPI = {
  analyze: () => api.get('/agent/analyze'),
  chat: (message) => api.post('/agent/chat', { message }),
  getChatHistory: (limit) => api.get('/agent/chat/history', { params: { limit } }),
  generateNudges: () => api.post('/agent/generate-nudges'),
  getNudges: (status) => api.get('/agent/nudges', { params: { status } }),
  markNudgeRead: (id) => api.patch(`/agent/nudges/${id}/read`),
};

export default api;