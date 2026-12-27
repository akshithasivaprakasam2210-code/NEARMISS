import api from './axios';

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  getProfile: () => api.get('/users/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/users/me', payload).then((r) => r.data),
};

export const categoryApi = {
  getAll: () => api.get('/categories').then((r) => r.data),
};

export const reportApi = {
  previewRisk: (payload) => api.post('/reports/risk-preview', payload).then((r) => r.data),
  createMultipart: (reportData, files = []) => {
    const formData = new FormData();
    formData.append('report', JSON.stringify(reportData));
    files.forEach((file) => formData.append('images', file));
    return api
      .post('/reports', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
  uploadImages: (reportId, files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    return api
      .post(`/reports/${reportId}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  getMyReports: (params) => api.get('/reports/my', { params }).then((r) => r.data),
  getById: (id) => api.get(`/reports/${id}`).then((r) => r.data),
};

export const dashboardApi = {
  getPublicSummary: () => api.get('/dashboard/public-summary').then((r) => r.data),
  getUserStats: () => api.get('/dashboard/user').then((r) => r.data),
  getAdminStats: () => api.get('/dashboard/admin').then((r) => r.data),
};

export const notificationApi = {
  getAll: () => api.get('/notifications').then((r) => r.data),
  getUnreadCount: () => api.get('/notifications/unread-count').then((r) => r.data),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

export const adminApi = {
  getReports: (params) => api.get('/admin/reports', { params }).then((r) => r.data),
  updateStatus: (id, payload) => api.patch(`/admin/reports/${id}/status`, payload).then((r) => r.data),
  assignReport: (id, payload) => api.post(`/admin/reports/${id}/assign`, payload).then((r) => r.data),
  deleteReport: (id) => api.delete(`/admin/reports/${id}`),
  getUsers: (search) => api.get('/admin/users', { params: search ? { search } : {} }).then((r) => r.data),
  toggleUserStatus: (id, isActive) =>
    api.patch(`/admin/users/${id}/status`, { isActive }).then((r) => r.data),
  updateUserRole: (id, role, department) =>
    api.patch(`/admin/users/${id}/role`, { role, department }).then((r) => r.data),
};
