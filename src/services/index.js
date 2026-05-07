import api from './api';
export { authService } from './authService';

// Routes API
export const routeService = {
  searchRoutes: (originStopId, destinationStopId) =>
    api.post('/routes/search', { originStopId, destinationStopId }),
  
  getAllRoutes: (limit = 50, offset = 0) =>
    api.get('/routes', { params: { limit, offset } }),

  getAll: (limit = 50, offset = 0) =>
    api.get('/routes', { params: { limit, offset } }),
  
  getRouteDetail: (routeId) =>
    api.get(`/routes/${routeId}`),
  
  getAllStops: () =>
    api.get('/routes/stops/all'),

  getStops: () =>
    api.get('/routes/stops/all'),

  // Admin: Create route
  createRoute: (data) =>
    api.post('/routes', data),

  // Admin: Update route
  updateRoute: (routeId, data) =>
    api.put(`/routes/${routeId}`, data),

  // Admin: Delete route
  deleteRoute: (routeId) =>
    api.delete(`/routes/${routeId}`)
};

export const scheduleService = {
  getAll: () => api.get('/schedules'),

  getById: (id) => api.get(`/schedules/${id}`),

  create: (data) => api.post('/schedules', data),

  update: (id, data) => api.put(`/schedules/${id}`, data),

  delete: (id) => api.delete(`/schedules/${id}`)
};

// Reports API
export const reportService = {
  createReport: (formData) =>
    api.post('/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  getReports: (params = {}) =>
    api.get('/reports', { params }),
  
  getReportDetail: (reportId) =>
    api.get(`/reports/${reportId}`),

  // Admin: Update status
  updateReportStatus: (reportId, status) =>
    api.patch(`/reports/${reportId}/status`, { status }),

  // Admin: Approve
  approveReport: (reportId) =>
    api.patch(`/reports/${reportId}/approve`),

  // Admin: Reject
  rejectReport: (reportId) =>
    api.patch(`/reports/${reportId}/reject`),

  // Admin: Delete
  deleteReport: (reportId) =>
    api.delete(`/reports/${reportId}`)
};

  export const notificationService = {
    getNotifications: (params = {}) =>
      api.get('/notifications', { params }),

    getAll: () =>
      api.get('/notifications'),

    createNotification: (data) =>
      api.post('/notifications', data),

    updateNotification: (id, data) =>
      api.patch(`/notifications/${id}`, data),

    publishNotification: (notificationId) =>
      api.patch(`/notifications/${notificationId}/publish`),

    deleteNotification: (notificationId) =>
      api.delete(`/notifications/${notificationId}`)
  };

// Bookmarks API
export const bookmarkService = {
  getBookmarks: () =>
    api.get('/bookmarks'),
  
  addBookmark: (routeId, notes) =>
    api.post('/bookmarks', { route_id: routeId, notes }),
  
  removeBookmark: (bookmarkId) =>
    api.delete(`/bookmarks/${bookmarkId}`),

  // Admin: Get all bookmarks from all users
  getAllBookmarks: () =>
    api.get('/bookmarks/admin/all'),

  // Admin: Remove bookmark
  removeBookmarkAdmin: (bookmarkId) =>
    api.delete(`/bookmarks/${bookmarkId}`)
};
