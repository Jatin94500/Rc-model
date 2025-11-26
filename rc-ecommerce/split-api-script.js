const fs = require('fs');
const path = require('path');

const apiDir = path.join(__dirname, 'src', 'api');
if (!fs.existsSync(apiDir)) fs.mkdirSync(apiDir, { recursive: true });

const files = {
  'client.js': `import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_BASE_URL || 'https://us-central1-winghobbieslko.cloudfunctions.net/winghobbiesapi';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = \`Bearer \${token}\`;
  }
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json';
  }
  config.withCredentials = true;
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

export default api;
`,

  'auth.js': `import api from './client';

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  googleLogin: (data) => api.post('/auth/google', data),
  getUser: (token) => api.get('/auth/user', { headers: { Authorization: \`Bearer \${token}\` } }),
  logout: (token) => api.post('/auth/logout', {}, { headers: { Authorization: \`Bearer \${token}\` } })
};
`,

  'products.js': `import api from './client';

export const productAPI = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(\`/products/\${id}\`),
  create: (data, token) => api.post('/products', data, { headers: { Authorization: \`Bearer \${token}\` } }),
  update: (id, data, token) => api.put(\`/products/\${id}\`, data, { headers: { Authorization: \`Bearer \${token}\` } }),
  delete: (id, token) => api.delete(\`/products/\${id}\`, { headers: { Authorization: \`Bearer \${token}\` } })
};
`,

  'categories.js': `import api from './client';

export const categoryAPI = {
  getAll: () => api.get('/categories'),
  getAllAdmin: () => api.get('/categories/admin'),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(\`/categories/\${id}\`, data),
  delete: (id) => api.delete(\`/categories/\${id}\`)
};
`,

  'banners.js': `import api from './client';

export const bannerAPI = {
  getAll: () => api.get('/banners'),
  getAllAdmin: (token) => api.get('/banners/all', { headers: { Authorization: \`Bearer \${token}\` } }),
  create: (data, token) => api.post('/banners', data, { headers: { Authorization: \`Bearer \${token}\` } }),
  update: (id, data, token) => api.put(\`/banners/\${id}\`, data, { headers: { Authorization: \`Bearer \${token}\` } }),
  delete: (id, token) => api.delete(\`/banners/\${id}\`, { headers: { Authorization: \`Bearer \${token}\` } })
};
`,

  'cart.js': `import api from './client';

export const cartAPI = {
  get: (token) => api.get('/cart', { headers: token ? { Authorization: \`Bearer \${token}\` } : {} }),
  getSummary: (token) => api.get('/cart/summary', { headers: token ? { Authorization: \`Bearer \${token}\` } : {} }),
  add: (data, token) => api.post('/cart/add', data, { headers: { Authorization: \`Bearer \${token}\` } }),
  remove: (productId, token) => api.delete(\`/cart/remove/\${productId}\`, { headers: { Authorization: \`Bearer \${token}\` } }),
  update: (productId, data, token) => api.put(\`/cart/update/\${productId}\`, data, { headers: { Authorization: \`Bearer \${token}\` } }),
  clear: (token) => api.delete('/cart/clear', { headers: { Authorization: \`Bearer \${token}\` } })
};
`,

  'orders.js': `import api from './client';

export const orderAPI = {
  getAll: (params, token) => api.get('/orders', { params, headers: { Authorization: \`Bearer \${token}\` } }),
  getById: (id, token) => api.get(\`/orders/\${id}\`, { headers: { Authorization: \`Bearer \${token}\` } }),
  create: (data, token) => api.post('/orders', data, { headers: { Authorization: \`Bearer \${token}\` } }),
  update: (id, data, token) => api.put(\`/orders/\${id}\`, data, { headers: { Authorization: \`Bearer \${token}\` } }),
  updateStatus: (id, status) => api.put(\`/orders/\${id}/status\`, { status }),
  bulkUpdate: (data) => api.post('/orders/bulk-update', data),
  downloadInvoice: (id) => api.get(\`/orders/\${id}/invoice\`),
  trackShipment: (id) => api.get(\`/orders/\${id}/track\`)
};
`,

  'index.js': `export { authAPI } from './auth';
export { productAPI } from './products';
export { categoryAPI } from './categories';
export { bannerAPI } from './banners';
export { cartAPI } from './cart';
export { orderAPI } from './orders';
export { default as api } from './client';
`
};

Object.entries(files).forEach(([filename, content]) => {
  fs.writeFileSync(path.join(apiDir, filename), content);
  console.log(\`Created: src/api/\${filename}\`);
});

console.log('\\nAPI files created successfully!');
console.log('Update imports from: import { productAPI } from "../utils/api"');
console.log('To: import { productAPI } from "../api"');
