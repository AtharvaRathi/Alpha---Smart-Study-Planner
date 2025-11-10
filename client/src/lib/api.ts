import axios from 'axios';
import type { ApiResponse, PaginatedResponse } from '../types';

// Vite environment variable access
const API_URL = (import.meta.env?.VITE_API_URL as string) || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshResponse = await axios.post(
          `${API_URL}/api/auth/refresh`,
          {},
          { withCredentials: true }
        );

        const { accessToken } = refreshResponse.data.data;
        localStorage.setItem('accessToken', accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<{ user: any; accessToken: string }>>('/api/auth/login', data),

  register: (data: { name: string; email: string; password: string }) =>
    api.post<ApiResponse<{ user: any; accessToken: string }>>('/api/auth/register', data),

  logout: () => api.post('/api/auth/logout'),

  refresh: () => api.post<ApiResponse<{ accessToken: string }>>('/api/auth/refresh'),

  me: () => api.get<ApiResponse<any>>('/api/auth/me'),

  forgotPassword: (email: string) => api.post('/api/auth/forgot', { email }),

  resetPassword: (data: { token: string; password: string }) =>
    api.post('/api/auth/reset', data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.patch('/api/auth/change-password', data),
};

// Subjects API
export const subjectsApi = {
  getAll: () => api.get<{ subjects: any[] }>('/api/subjects'),

  getById: (id: string) => api.get<ApiResponse<any>>(`/api/subjects/${id}`),

  create: (data: any) => api.post<ApiResponse<any>>('/api/subjects', data),

  update: (id: string, data: any) => api.put<ApiResponse<any>>(`/api/subjects/${id}`, data),

  delete: (id: string) => api.delete(`/api/subjects/${id}`),
};

// Tasks API
export const tasksApi = {
  getAll: (params?: any) => api.get<{ tasks: any[]; pagination?: any }>('/api/tasks', { params }),

  getById: (id: string) => api.get<ApiResponse<any>>(`/api/tasks/${id}`),

  create: (data: any) => api.post<ApiResponse<any>>('/api/tasks', data),

  update: (id: string, data: any) => api.put<ApiResponse<any>>(`/api/tasks/${id}`, data),

  delete: (id: string) => api.delete(`/api/tasks/${id}`),

  updateStatus: (id: string, status: string) =>
    api.patch<ApiResponse<any>>(`/api/tasks/${id}/status`, { status }),

  bulkUpdate: (data: { ids: string[]; updates: any }) =>
    api.patch('/api/tasks/bulk', data),

  bulkDelete: (ids: string[]) => api.delete('/api/tasks/bulk', { data: { ids } }),
};

// Sessions API
export const sessionsApi = {
  getAll: (params?: any) => api.get<PaginatedResponse<any>>('/api/sessions', { params }),

  getById: (id: string) => api.get<ApiResponse<any>>(`/api/sessions/${id}`),

  create: (data: any) => api.post<ApiResponse<any>>('/api/sessions', data),

  update: (id: string, data: any) => api.put<ApiResponse<any>>(`/api/sessions/${id}`, data),

  delete: (id: string) => api.delete(`/api/sessions/${id}`),

  getRange: (start: string, end: string) =>
    api.get<ApiResponse<any[]>>('/api/sessions/range', { params: { start, end } }),

  generateRecurring: (data: any) =>
    api.post<ApiResponse<any[]>>('/api/sessions/recurrence/generate', data),
};

// Pomodoro API
export const pomodoroApi = {
  log: (data: any) => api.post<ApiResponse<any>>('/api/pomodoro/log', data),

  getLogs: (params?: any) => api.get<PaginatedResponse<any>>('/api/pomodoro/log', { params }),

  getStats: (params?: any) => api.get<ApiResponse<any>>('/api/pomodoro/stats', { params }),

  getSubjectBreakdown: (params?: any) =>
    api.get<ApiResponse<any>>('/api/pomodoro/subject-breakdown', { params }),
};

// Notes API
export const notesApi = {
  getAll: (params?: any) => api.get<{ notes: any[]; pagination?: any }>('/api/notes', { params }),

  getById: (id: string) => api.get<ApiResponse<any>>(`/api/notes/${id}`),

  create: (data: any) => api.post<ApiResponse<any>>('/api/notes', data),

  update: (id: string, data: any) => api.put<ApiResponse<any>>(`/api/notes/${id}`, data),

  delete: (id: string) => api.delete(`/api/notes/${id}`),
};

// Analytics API
export const analyticsApi = {
  getOverview: (params?: any) => api.get<ApiResponse<any>>('/api/analytics/overview', { params }),

  exportCsv: (params?: any) => api.get('/api/analytics/export.csv', { params, responseType: 'blob' }),
};

// Streak API
export const streakApi = {
  getStreak: () => api.get<ApiResponse<any>>('/api/streak'),
};

// Uploads API
export const uploadsApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<ApiResponse<{ url: string }>>('/api/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getFiles: () => api.get<ApiResponse<any[]>>('/api/uploads'),

  deleteFile: (filename: string) => api.delete(`/api/uploads/${filename}`),
};

export default api;
