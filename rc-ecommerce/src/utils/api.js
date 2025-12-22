import axios from 'axios';
import { storage } from './firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const API_BASE = process.env.REACT_APP_API_BASE_URL || 'https://us-central1-winghobbieslko.cloudfunctions.net/winghobbiesapi';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000
});

api.interceptors.request.use(async (config) => {
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  // Automatically attach auth token (adminToken or user token) if available
  try {
    const storedAdminToken = localStorage.getItem('adminToken');
    const storedUserToken = localStorage.getItem('token');
    const authToken = storedAdminToken || storedUserToken;
    if (authToken && !config.headers?.Authorization) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${authToken}`
      };
    }
  } catch (e) {
    // localStorage may not be available in some contexts; ignore silently
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const data = response.data;
    if (data && typeof data === 'object' && 'data' in data) {
      return data;
    }
    return { success: true, data };
  },
  (error) => {
    if (error.response?.data) {
      return Promise.reject(error.response.data);
    }
    return Promise.reject({ success: false, message: error.message || 'Network error' });
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  googleLogin: (data) => api.post('/auth/google', data),
  getUser: (token) => api.get('/auth/user', { headers: { Authorization: `Bearer ${token}` } }),
  logout: (token) => api.post('/auth/logout', {}, { headers: { Authorization: `Bearer ${token}` } })
};

export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (data, token) => api.post('/products', data, { headers: { Authorization: `Bearer ${token}` } }),
  update: (id, data, token) => api.put(`/products/${id}`, data, { headers: { Authorization: `Bearer ${token}` } }),
  delete: (id, token) => api.delete(`/products/${id}`, { headers: { Authorization: `Bearer ${token}` } })
};

export const categoryAPI = {
  getAll: () => api.get('/categories'),
  getAllAdmin: () => api.get('/categories/admin'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`)
};

export const bannerAPI = {
  getAll: () => api.get('/banners'),
  getAllAdmin: (token) => api.get('/banners/all', { headers: { Authorization: `Bearer ${token}` } }),
  create: (data, token) => api.post('/banners', data, { headers: { Authorization: `Bearer ${token}` } }),
  update: (id, data, token) => api.put(`/banners/${id}`, data, { headers: { Authorization: `Bearer ${token}` } }),
  delete: (id, token) => api.delete(`/banners/${id}`, { headers: { Authorization: `Bearer ${token}` } })
};

export const cartAPI = {
  get: (token) => api.get('/cart', { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
  getSummary: (token) => api.get('/cart/summary', { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
  add: (data, token) => api.post('/cart/add', data, { headers: { Authorization: `Bearer ${token}` } }),
  remove: (productId, token) => api.delete(`/cart/remove/${productId}`, { headers: { Authorization: `Bearer ${token}` } }),
  update: (productId, data, token) => api.put(`/cart/update/${productId}`, data, { headers: { Authorization: `Bearer ${token}` } }),
  clear: (token) => api.delete('/cart/clear', { headers: { Authorization: `Bearer ${token}` } })
};

export const wishlistAPI = {
  get: (params, token) => api.get('/wishlist', { params, headers: { Authorization: `Bearer ${token}` } }),
  getSummary: (token) => api.get('/wishlist/summary', { headers: { Authorization: `Bearer ${token}` } }),
  add: (productId, token) => api.post(`/wishlist/add/${productId}`, {}, { headers: { Authorization: `Bearer ${token}` } }),
  remove: (productId, token) => api.delete(`/wishlist/remove/${productId}`, { headers: { Authorization: `Bearer ${token}` } }),
  clear: (token) => api.delete('/wishlist/clear', { headers: { Authorization: `Bearer ${token}` } }),
  check: (productId, token) => api.get(`/wishlist/check/${productId}`, { headers: { Authorization: `Bearer ${token}` } })
};

export const notificationsAPI = {
  getAll: (params, token) => api.get('/notifications', { params, headers: { Authorization: `Bearer ${token}` } }),
  getSettings: (token) => api.get('/notifications/settings', { headers: { Authorization: `Bearer ${token}` } }),
  markAsRead: (id, token) => api.put(`/notifications/${id}/read`, {}, { headers: { Authorization: `Bearer ${token}` } }),
  markAllAsRead: (token) => api.put('/notifications/read-all', {}, { headers: { Authorization: `Bearer ${token}` } }),
  delete: (id, token) => api.delete(`/notifications/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
  updateSettings: (data, token) => api.put('/notifications/settings', data, { headers: { Authorization: `Bearer ${token}` } })
};

export const orderAPI = {
  getAll: (params, token) => api.get('/orders', { params, headers: { Authorization: `Bearer ${token}` } }),
  getUserOrders: (token) => api.get('/orders/my-orders', { headers: { Authorization: `Bearer ${token}` } }),
  getById: (id, token) => api.get(`/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
  create: (data, token) => api.post('/orders', data, { headers: { Authorization: `Bearer ${token}` } }),
  update: (id, data, token) => api.put(`/orders/${id}`, data, { headers: { Authorization: `Bearer ${token}` } }),
  updateStatus: (id, data, token) => api.put(`/orders/${id}/status`, data, { headers: { Authorization: `Bearer ${token}` } }),
  bulkUpdate: (data) => api.post('/orders/bulk-update', data),
  downloadInvoice: (id) => api.get(`/orders/${id}/invoice`),
  trackShipment: (id) => api.get(`/orders/${id}/track`)
};

export const usersAPI = {
  getDashboard: (token) => api.get('/users/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
  getStats: (token) => api.get('/users/stats', { headers: { Authorization: `Bearer ${token}` } }),
  getAll: (params, token) => api.get('/users', { params, headers: { Authorization: `Bearer ${token}` } }),
  update: (id, data, token) => api.put(`/users/${id}`, data, { headers: { Authorization: `Bearer ${token}` } }),
  updateStatus: (id, data, token) => api.put(`/users/${id}/status`, data, { headers: { Authorization: `Bearer ${token}` } }),
  updateRole: (id, data, token) => api.put(`/users/${id}/role`, data, { headers: { Authorization: `Bearer ${token}` } }),
  addAddress: (data, token) => api.post('/users/addresses', data, { headers: { Authorization: `Bearer ${token}` } }),
  deleteAddress: (addressId, token) => api.delete(`/users/addresses/${addressId}`, { headers: { Authorization: `Bearer ${token}` } })
};

export const realtimeAPI = {
  getMetrics: (token) => api.get('/realtime/metrics', { headers: token ? { Authorization: `Bearer ${token}` } : {} }),
  getHealth: () => api.get('/realtime/health'),
  getUserPresence: (token) => api.get('/realtime/presence', { headers: token ? { Authorization: `Bearer ${token}` } : {} })
};

export const couponAPI = {
  getAllAdmin: (token) => api.get('/coupons', { headers: { Authorization: `Bearer ${token}` } }),
  validate: (data) => api.post('/coupons/validate', data),
  create: (data, token) => api.post('/coupons', data, { headers: { Authorization: `Bearer ${token}` } }),
  update: (id, data, token) => api.put(`/coupons/${id}`, data, { headers: { Authorization: `Bearer ${token}` } }),
  delete: (id, token) => api.delete(`/coupons/${id}`, { headers: { Authorization: `Bearer ${token}` } })
};

export const analyticsAPI = {
  getDashboard: (token) => api.get('/analytics/dashboard', { headers: { Authorization: `Bearer ${token}` } })
};

export const uploadAPI = {
  single: async (formData, token) => {
    return api.post('/upload/single', formData, { headers: { Authorization: `Bearer ${token}` } });
  },
  multiple: async (files) => {
    const uploadedFiles = [];
    for (const file of files) {
      const fileName = `products/${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${file.name}`;
      const storageRef = ref(storage, fileName);
      console.log('Uploading:', fileName);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      console.log('URL:', url);
      uploadedFiles.push({ url, name: file.name });
    }
    return { success: true, data: { files: uploadedFiles } };
  }
};

export const searchAPI = {
  search: (query, params) => api.get('/search', { params: { q: query, ...params } }),
  suggestions: (query) => api.get('/search/suggestions', { params: { q: query } })
};

export const reviewAPI = {
  getAll: () => api.get('/reviews'),
  getByProduct: (productId) => api.get(`/reviews/product/${productId}`),
  create: (data, token) => api.post('/reviews', data, { headers: { Authorization: `Bearer ${token}` } }),
  update: (id, data, token) => api.put(`/reviews/${id}`, data, { headers: { Authorization: `Bearer ${token}` } }),
  delete: (id, token) => api.delete(`/reviews/${id}`, { headers: { Authorization: `Bearer ${token}` } })
};

export const qnaAPI = {
  getAll: () => api.get('/qna'),
  getByProduct: (productId) => api.get(`/qna/product/${productId}`),
  create: (data, token) => api.post('/qna', data, { headers: { Authorization: `Bearer ${token}` } }),
  answer: (id, data, token) => api.put(`/qna/${id}/answer`, data, { headers: { Authorization: `Bearer ${token}` } }),
  delete: (id, token) => api.delete(`/qna/${id}`, { headers: { Authorization: `Bearer ${token}` } })
};

export const paymentMethodAPI = {
  getAll: () => api.get('/payment-methods'),
  getAllAdmin: (token) => api.get('/payment-methods/all', { headers: { Authorization: `Bearer ${token}` } }),
  create: (data, token) => api.post('/payment-methods', data, { headers: { Authorization: `Bearer ${token}` } }),
  update: (id, data, token) => api.put(`/payment-methods/${id}`, data, { headers: { Authorization: `Bearer ${token}` } }),
  delete: (id, token) => api.delete(`/payment-methods/${id}`, { headers: { Authorization: `Bearer ${token}` } })
};

export const inventoryAPI = {
  getAll: (params, token) => api.get('/inventory', { params, headers: { Authorization: `Bearer ${token}` } }),
  updateStock: (productId, quantity, reason, token) => api.put(`/inventory/${productId}`, { quantity, reason }, { headers: { Authorization: `Bearer ${token}` } }),
  bulkUpdate: (updates, token) => api.post('/inventory/bulk-update', updates, { headers: { Authorization: `Bearer ${token}` } }),
  getMovements: (productId, token) => api.get(`/inventory/${productId}/movements`, { headers: { Authorization: `Bearer ${token}` } })
};

export const featuredAPI = {
  getAll: (token) => api.get('/featured', { headers: { Authorization: `Bearer ${token}` } }),
  update: (data, token) => api.put('/featured', data, { headers: { Authorization: `Bearer ${token}` } })
};

export const trendingAPI = {
  getAll: (token) => api.get('/trending', { headers: { Authorization: `Bearer ${token}` } }),
  update: (data, token) => api.put('/trending', data, { headers: { Authorization: `Bearer ${token}` } })
};

export const dealsAPI = {
  getAll: (token) => api.get('/deals', { headers: { Authorization: `Bearer ${token}` } }),
  update: (data, token) => api.put('/deals', data, { headers: { Authorization: `Bearer ${token}` } })
};

export const settingsAPI = {
  get: (token) => api.get('/settings', { headers: { Authorization: `Bearer ${token}` } }),
  update: (data, token) => api.put('/settings', data, { headers: { Authorization: `Bearer ${token}` } })
};

export const homePageAPI = {
  get: (token) => api.get('/homepage', { headers: { Authorization: `Bearer ${token}` } }),
  update: (data, token) => api.put('/homepage', data, { headers: { Authorization: `Bearer ${token}` } })
};

export const razorpayAPI = {
  createOrder: (amount) => api.post('/payment/razorpay/create-order', { amount }),
  verifyPayment: (paymentData) => api.post('/payment/razorpay/verify', paymentData)
};

export { API_BASE };
export default api;
