// Global constants for the application

export const API_ENDPOINTS = {
  PRODUCTS: '/products',
  CATEGORIES: '/categories',
  BANNERS: '/banners',
  ORDERS: '/orders',
  USERS: '/users',
  CART: '/cart',
  COUPONS: '/coupons',
  REVIEWS: '/reviews',
  QNA: '/qna',
  WISHLIST: '/wishlist',
  SEARCH: '/search',
  COMPARE: '/compare',
  UPLOAD: '/upload',
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    GOOGLE: '/auth/google',
    USER: '/auth/user',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password'
  },
  ANALYTICS: {
    DASHBOARD: '/analytics/dashboard',
    SALES: '/analytics/sales'
  },
  RAZORPAY: {
    CREATE_ORDER: '/razorpay/create-order',
    VERIFY_PAYMENT: '/razorpay/verify-payment'
  }
};

export const ORDER_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled'
};

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed'
};

export const PRODUCT_CATEGORIES = {
  PLANES: 'planes',
  CONTROLLERS: 'controllers',
  BATTERIES: 'batteries',
  PARTS: 'parts'
};

export const USER_ROLES = {
  CUSTOMER: 'customer',
  ADMIN: 'admin'
};

export const CURRENCY = {
  SYMBOL: '₹',
  CODE: 'INR'
};

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 12,
  MAX_PAGE_SIZE: 50
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500
};

export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  CART: 'cart',
  THEME: 'theme',
  FCM_TOKEN: 'fcm_token',
  NOTIFICATIONS: 'notifications'
};

export const FIREBASE_STORAGE = {
  IMAGES_FOLDER: 'images',
  PLACEHOLDER_FILE: '.placeholder'
};

export const REQUEST_TIMEOUT = {
  DEFAULT: 60000,
  UPLOAD: 120000
};

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection failed',
  TIMEOUT: 'Request timeout',
  AUTH_FAILED: 'Authentication failed',
  ACCESS_FORBIDDEN: 'Access forbidden',
  NOT_FOUND: 'Resource not found',
  SERVER_ERROR: 'Server error',
  UPLOAD_FAILED: 'Upload failed',
  NO_TOKEN: 'No authentication token found'
};