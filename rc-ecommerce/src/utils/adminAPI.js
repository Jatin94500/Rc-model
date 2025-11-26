import api from './api';

export const adminAPI = {
  login: (data) => api.post('/auth/admin-login', data),
  
  // Products
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (data, token) => api.post('/products', data, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  update: (id, data, token) => api.put(`/products/${id}`, data, {
    headers: { Authorization: `Bearer ${token}` }
  }),
  delete: (id, token) => api.delete(`/products/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  })
};

export default adminAPI;
