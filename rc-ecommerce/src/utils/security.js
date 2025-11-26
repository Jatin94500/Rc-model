// Security utility functions
let DOMPurify = null;
try {
  DOMPurify = require('dompurify');
} catch (e) {
  console.warn('DOMPurify not available, using fallback sanitization');
}

// Sanitize HTML content to prevent XSS
export const sanitizeHTML = (dirty) => {
  if (DOMPurify && typeof window !== 'undefined') {
    return DOMPurify.sanitize(dirty, { 
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
      ALLOWED_ATTR: ['href', 'target']
    });
  }
  // Fallback: escape HTML entities
  return String(dirty)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

// Sanitize text content (no HTML allowed)
export const sanitizeText = (text) => {
  if (!text) return '';
  return String(text)
    .replace(/[<>]/g, '')
    .trim()
    .substring(0, 1000); // Limit length
};

// Validate email format
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone number
export const isValidPhone = (phone) => {
  const phoneRegex = /^[0-9]{10}$/;
  return phoneRegex.test(phone.replace(/[\s-]/g, ''));
};

// Validate URL
export const isValidURL = (url) => {
  try {
    const urlObj = new URL(url);
    return ['http:', 'https:'].includes(urlObj.protocol);
  } catch {
    return false;
  }
};

// Sanitize URL to prevent SSRF
export const sanitizeURL = (url) => {
  try {
    const urlObj = new URL(url);
    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      throw new Error('Invalid protocol');
    }
    // Prevent localhost and private IPs
    const hostname = urlObj.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname.startsWith('127.') ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('10.') ||
      hostname.startsWith('172.')
    ) {
      throw new Error('Private IP not allowed');
    }
    return urlObj.href;
  } catch {
    return null;
  }
};

// Generate CSRF token
export const generateCSRFToken = () => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

// Validate CSRF token
export const validateCSRFToken = (token, storedToken) => {
  return token && storedToken && token === storedToken;
};

// Rate limiting helper (client-side)
export class RateLimiter {
  constructor(maxRequests = 10, windowMs = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = new Map();
  }

  isAllowed(key) {
    const now = Date.now();
    const userRequests = this.requests.get(key) || [];
    
    // Remove old requests outside the window
    const validRequests = userRequests.filter(time => now - time < this.windowMs);
    
    if (validRequests.length >= this.maxRequests) {
      return false;
    }
    
    validRequests.push(now);
    this.requests.set(key, validRequests);
    return true;
  }

  reset(key) {
    this.requests.delete(key);
  }
}

// Content Security Policy helper
export const getCSPHeader = () => {
  return {
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://checkout.razorpay.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https://us-central1-winghobbieslko.cloudfunctions.net https://firebasestorage.googleapis.com",
      "frame-src 'self' https://accounts.google.com https://api.razorpay.com"
    ].join('; ')
  };
};

// Secure storage wrapper
export const secureStorage = {
  set: (key, value) => {
    try {
      const encrypted = btoa(JSON.stringify(value));
      localStorage.setItem(key, encrypted);
      return true;
    } catch {
      return false;
    }
  },
  
  get: (key) => {
    try {
      const encrypted = localStorage.getItem(key);
      if (!encrypted) return null;
      return JSON.parse(atob(encrypted));
    } catch {
      return null;
    }
  },
  
  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }
};

// Password strength validator
export const validatePasswordStrength = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  const strength = {
    isValid: password.length >= minLength,
    score: 0,
    feedback: []
  };
  
  if (password.length < minLength) {
    strength.feedback.push(`Password must be at least ${minLength} characters`);
  } else {
    strength.score += 25;
  }
  
  if (hasUpperCase) strength.score += 25;
  else strength.feedback.push('Add uppercase letters');
  
  if (hasLowerCase) strength.score += 25;
  else strength.feedback.push('Add lowercase letters');
  
  if (hasNumbers) strength.score += 15;
  else strength.feedback.push('Add numbers');
  
  if (hasSpecialChar) strength.score += 10;
  else strength.feedback.push('Add special characters');
  
  strength.isValid = strength.score >= 75;
  
  return strength;
};

// Prevent clickjacking
export const preventClickjacking = () => {
  if (window.self !== window.top) {
    window.top.location = window.self.location;
  }
};

// Input validation helpers
export const validators = {
  name: (value) => /^[a-zA-Z\s]{2,50}$/.test(value),
  username: (value) => /^[a-zA-Z0-9_]{3,20}$/.test(value),
  zipCode: (value) => /^[0-9]{6}$/.test(value),
  amount: (value) => /^\d+(\.\d{1,2})?$/.test(value) && parseFloat(value) > 0,
  alphanumeric: (value) => /^[a-zA-Z0-9]+$/.test(value)
};

export default {
  sanitizeHTML,
  sanitizeText,
  isValidEmail,
  isValidPhone,
  isValidURL,
  sanitizeURL,
  generateCSRFToken,
  validateCSRFToken,
  RateLimiter,
  getCSPHeader,
  secureStorage,
  validatePasswordStrength,
  preventClickjacking,
  validators
};
