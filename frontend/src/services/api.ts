import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default api;

// Auth
export const authApi = {
  register: (data: { email: string; password: string; name: string }) =>
    api.post('/auth/register', data).then((r) => r.data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

// Profile
export const profileApi = {
  get: () => api.get('/profiles/me').then((r) => r.data),
  update: (data: Partial<any>) => api.patch('/profiles/me', data).then((r) => r.data),
};

// Job Offers
export const jobOffersApi = {
  list: (params?: Record<string, any>) =>
    api.get('/job-offers', { params }).then((r) => r.data),
  get: (id: string) => api.get(`/job-offers/${id}`).then((r) => r.data),
  stats: () => api.get('/job-offers/stats').then((r) => r.data),
  updateStatus: (id: string, status: string, notes?: string) =>
    api.patch(`/job-offers/${id}/status`, { status, notes }).then((r) => r.data),
  createManual: (sourceId: string, offers: any[]) =>
    api.post('/ingestion/manual', { sourceId, offers }).then((r) => r.data),
};

// Search Preferences
export const searchPrefsApi = {
  list: () => api.get('/search-preferences').then((r) => r.data),
  get: (id: string) => api.get(`/search-preferences/${id}`).then((r) => r.data),
  create: (data: any) => api.post('/search-preferences', data).then((r) => r.data),
  update: (id: string, data: any) =>
    api.patch(`/search-preferences/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/search-preferences/${id}`).then((r) => r.data),
  toggle: (id: string) =>
    api.patch(`/search-preferences/${id}/toggle`).then((r) => r.data),
};

// Applications
export const applicationsApi = {
  list: (status?: string) =>
    api.get('/applications', { params: status ? { status } : {} }).then((r) => r.data),
  kanban: () => api.get('/applications/kanban').then((r) => r.data),
  create: (data: any) => api.post('/applications', data).then((r) => r.data),
  update: (id: string, data: any) =>
    api.patch(`/applications/${id}`, data).then((r) => r.data),
  updateStatus: (id: string, status: string) =>
    api.patch(`/applications/${id}/status`, { status }).then((r) => r.data),
  remove: (id: string) => api.delete(`/applications/${id}`).then((r) => r.data),
};

// Job Sources
export const sourcesApi = {
  list: () => api.get('/job-sources').then((r) => r.data),
};

// Notifications
export const notificationsApi = {
  channels: () => api.get('/notifications/channels').then((r) => r.data),
  createChannel: (data: any) =>
    api.post('/notifications/channels', data).then((r) => r.data),
  toggleChannel: (id: string) =>
    api.patch(`/notifications/channels/${id}/toggle`).then((r) => r.data),
  deleteChannel: (id: string) =>
    api.delete(`/notifications/channels/${id}`).then((r) => r.data),
  sendTest: () => api.post('/notifications/test').then((r) => r.data),
  logs: () => api.get('/notifications/logs').then((r) => r.data),
};
