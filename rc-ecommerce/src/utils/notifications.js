import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import app from './firebase';
import { STORAGE_KEYS, ERROR_MESSAGES } from './constants';
import { handleApiError } from './apiHelper';
import { generateTempId } from './idHelper';

const messaging = getMessaging(app);

// Notification types
export const NOTIFICATION_TYPES = {
  ORDER_PLACED: 'order_placed',
  ORDER_SHIPPED: 'order_shipped',
  ORDER_DELIVERED: 'order_delivered',
  PAYMENT_SUCCESS: 'payment_success',
  PAYMENT_FAILED: 'payment_failed',
  PRODUCT_BACK_IN_STOCK: 'product_back_in_stock',
  PROMOTION: 'promotion',
  SYSTEM: 'system'
};

// Notification priorities
export const NOTIFICATION_PRIORITY = {
  LOW: 'low',
  NORMAL: 'normal',
  HIGH: 'high',
  URGENT: 'urgent'
};

export const requestNotificationPermission = async () => {
  try {
    if (!('Notification' in window)) {
      throw new Error('This browser does not support notifications');
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const token = await getToken(messaging, { 
        vapidKey: process.env.REACT_APP_FIREBASE_VAPID_KEY 
      });
      
      // Store token locally
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_KEYS.FCM_TOKEN, token);
      }
      
      return { success: true, token, permission };
    } else {
      return { success: false, token: null, permission };
    }
  } catch (error) {
    const apiError = handleApiError(error);
    return { success: false, token: null, error: apiError };
  }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      resolve(payload);
    });
  });

// Get stored FCM token
export const getStoredFCMToken = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    return localStorage.getItem(STORAGE_KEYS.FCM_TOKEN);
  }
  return null;
};

// Show browser notification
export const showBrowserNotification = (title, options = {}) => {
  try {
    if (!('Notification' in window)) {
      console.warn('Browser notifications not supported');
      return null;
    }

    if (Notification.permission === 'granted') {
      // Sanitize title and body to prevent XSS
      const sanitizedTitle = String(title).substring(0, 100);
      const sanitizedBody = options.body ? String(options.body).substring(0, 200) : '';
      
      const notification = new Notification(sanitizedTitle, {
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        body: sanitizedBody,
        tag: options.tag,
        requireInteraction: options.requireInteraction || false
      });
      
      return notification;
    }
  } catch (error) {
    console.error('Browser notification error:', error);
  }
  return null;
};

// Create notification object for storage/display
export const createNotification = (type, title, message, data = {}) => {
  return {
    id: generateTempId(),
    type,
    title,
    message,
    data,
    read: false,
    priority: data.priority || NOTIFICATION_PRIORITY.NORMAL,
    createdAt: new Date().toISOString(),
    expiresAt: data.expiresAt || null
  };
};

// Store notification locally
export const storeNotification = (notification) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
      stored.unshift(notification);
      
      // Keep only last 50 notifications
      const limited = stored.slice(0, 50);
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(limited));
      
      return true;
    }
  } catch (error) {
    console.error('Failed to store notification:', error);
  }
  return false;
};

// Get stored notifications
export const getStoredNotifications = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) || '[]');
    }
  } catch (error) {
    console.error('Failed to get notifications:', error);
  }
  return [];
};

// Mark notification as read
export const markNotificationAsRead = (notificationId) => {
  try {
    const notifications = getStoredNotifications();
    const updated = notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    );
    
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(updated));
      return true;
    }
  } catch (error) {
    console.error('Failed to mark notification as read:', error);
  }
  return false;
};

// Clear all notifications
export const clearAllNotifications = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
      return true;
    }
  } catch (error) {
    console.error('Failed to clear notifications:', error);
  }
  return false;
};

// Handle incoming FCM message
export const handleFCMMessage = (payload) => {
  const { notification, data } = payload;
  
  if (notification) {
    // Create notification object
    const notificationObj = createNotification(
      data?.type || NOTIFICATION_TYPES.SYSTEM,
      notification.title,
      notification.body,
      data
    );
    
    // Store notification
    storeNotification(notificationObj);
    
    // Show browser notification if permission granted
    showBrowserNotification(notification.title, {
      body: notification.body,
      icon: notification.icon,
      data: data
    });
    
    return notificationObj;
  }
  
  return null;
};

export default {
  NOTIFICATION_TYPES,
  NOTIFICATION_PRIORITY,
  requestNotificationPermission,
  onMessageListener,
  getStoredFCMToken,
  showBrowserNotification,
  createNotification,
  storeNotification,
  getStoredNotifications,
  markNotificationAsRead,
  clearAllNotifications,
  handleFCMMessage
};
