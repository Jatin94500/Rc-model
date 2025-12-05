// API Helper utilities for consistent error handling and data formatting
import { HTTP_STATUS, ERROR_MESSAGES } from './constants';
import { getId, isValidId } from './idHelper';

export const handleApiResponse = (response) => {
  if (response.data) {
    return response.data;
  }
  return response;
};

export const handleApiError = (error) => {
  const errorInfo = {
    message: error?.message || 'Unknown error',
    code: error?.code,
    status: error?.response?.status,
    statusText: error?.response?.statusText
  };
  
  console.error('API Error:', errorInfo);
  
  // For CORS/Network errors
  if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
    return {
      success: false,
      message: 'Service temporarily unavailable. Please check your connection and try again.',
      error: 'NETWORK_ERROR',
      status: 0
    };
  }
  
  // Handle 404 errors
  if (error?.response?.status === 404) {
    return {
      success: false,
      message: 'Endpoint not found. Please check the API configuration.',
      error: 'NOT_FOUND',
      status: 404
    };
  }
  
  // Handle response errors
  if (error?.response?.data) {
    const errorData = error.response.data;
    return {
      success: false,
      message: errorData.error?.message || errorData.message || ERROR_MESSAGES.SERVER_ERROR,
      error: errorData.error?.type || 'API_ERROR',
      status: error.response.status
    };
  }
  
  // Handle timeout
  if (error?.code === 'ECONNABORTED') {
    return {
      success: false,
      message: 'Request timeout. Please try again.',
      error: 'TIMEOUT_ERROR',
      status: 0
    };
  }
  
  return {
    success: false,
    message: error?.message || ERROR_MESSAGES.NETWORK_ERROR,
    error: 'UNKNOWN_ERROR',
    status: error?.response?.status || 0
  };
};

export const formatProductData = (product) => {
  const productId = getId(product);
  return {
    id: productId,
    _id: productId,
    name: product.name || '',
    description: product.description || '',
    price: Number(product.price) || 0,
    originalPrice: Number(product.originalPrice) || 0,
    discount: Number(product.discount) || 0,
    stock: Number(product.stock) || 0,
    category: product.category || 'general',
    images: Array.isArray(product.images) ? product.images : [],
    image: product.image || product.images?.[0] || '',
    inStock: Boolean(product.inStock),
    featured: Boolean(product.featured),
    trending: Boolean(product.trending),
    rating: Number(product.rating) || 0,
    reviews: Number(product.reviews) || 0,
    createdAt: product.createdAt || new Date(),
    updatedAt: product.updatedAt || new Date()
  };
};

export const validateProductData = (product) => {
  const errors = [];
  
  if (!product.name?.trim()) {
    errors.push('Product name is required');
  }
  
  if (!product.price || product.price <= 0) {
    errors.push('Valid price is required');
  }
  
  if (!product.description?.trim()) {
    errors.push('Product description is required');
  }
  
  if (!product.category?.trim()) {
    errors.push('Product category is required');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Format user data with consistent ID handling
export const formatUserData = (user) => {
  const userId = getId(user);
  return {
    id: userId,
    _id: userId,
    name: user.name || '',
    email: user.email || '',
    role: user.role || 'customer',
    createdAt: user.createdAt || new Date(),
    updatedAt: user.updatedAt || new Date()
  };
};

// Format order data with consistent ID handling
export const formatOrderData = (order) => {
  const orderId = getId(order);
  return {
    ...order,
    id: orderId,
    _id: orderId,
    orderId: order.orderId || orderId,
    status: order.status || 'pending',
    summary: order.summary || { subtotal: 0, shipping: 0, discount: 0, total: 0 },
    items: Array.isArray(order.items) ? order.items : [],
    shipping: order.shipping || {},
    payment: order.payment || {},
    createdAt: order.createdAt || new Date(),
    updatedAt: order.updatedAt || new Date()
  };
};

export default {
  handleApiResponse,
  handleApiError,
  formatProductData,
  formatUserData,
  formatOrderData,
  validateProductData
};
