import { database } from './firebase';
import { ref, onValue, off, set, push, update, remove } from 'firebase/database';
import { STORAGE_KEYS, ERROR_MESSAGES } from './constants';
import { handleApiError } from './apiHelper';
import { getId, generateTempId, isValidId } from './idHelper';

// Realtime database collections
export const REALTIME_COLLECTIONS = {
  METRICS: 'metrics',
  STOCK: 'stock',
  NOTIFICATIONS: 'notifications',
  QNA: 'qna',
  REVIEWS: 'reviews',
  CART_SYNC: 'cart_sync',
  ORDER_UPDATES: 'order_updates',
  USER_ACTIVITY: 'user_activity',
  CHAT: 'chat',
  PRESENCE: 'presence'
};

// Subscription types
export const SUBSCRIPTION_TYPES = {
  METRICS: 'metrics',
  STOCK: 'stock',
  NOTIFICATIONS: 'notifications',
  QNA: 'qna',
  REVIEWS: 'reviews',
  CART: 'cart',
  ORDERS: 'orders',
  CHAT: 'chat'
};

class RealtimeService {
  constructor() {
    this.db = database;
    this.listeners = new Map();
    this.connectionStatus = false;
    this.userId = null;
    
    // Monitor connection status
    this.monitorConnection();
  }
  
  // Monitor database connection
  monitorConnection() {
    const connectedRef = ref(this.db, '.info/connected');
    onValue(connectedRef, (snapshot) => {
      this.connectionStatus = snapshot.val() === true;
    });
  }
  
  // Set current user ID
  setUserId(userId) {
    this.userId = userId;
  }

  // Subscribe to real-time metrics
  subscribeToMetrics(callback) {
    try {
      const metricsRef = ref(this.db, REALTIME_COLLECTIONS.METRICS);
      const unsubscribe = onValue(metricsRef, (snapshot) => {
        const data = snapshot.val() || {};
        callback({ success: true, data, error: null });
      }, (error) => {
        const apiError = handleApiError(error);
        callback({ success: false, data: null, error: apiError });
      });
      
      this.listeners.set(SUBSCRIPTION_TYPES.METRICS, unsubscribe);
      return unsubscribe;
    } catch (error) {
      const apiError = handleApiError(error);
      callback({ success: false, data: null, error: apiError });
    }
  }

  // Subscribe to product stock updates
  subscribeToStock(productId, callback) {
    try {
      if (!isValidId(productId)) {
        callback({ success: false, data: null, error: { message: 'Invalid product ID' } });
        return;
      }
      
      const stockRef = ref(this.db, `${REALTIME_COLLECTIONS.STOCK}/${productId}`);
      const unsubscribe = onValue(stockRef, (snapshot) => {
        const data = snapshot.val() || { stock: 0, available: false };
        callback({ success: true, data, error: null });
      }, (error) => {
        const apiError = handleApiError(error);
        callback({ success: false, data: null, error: apiError });
      });
      
      this.listeners.set(`${SUBSCRIPTION_TYPES.STOCK}_${productId}`, unsubscribe);
      return unsubscribe;
    } catch (error) {
      const apiError = handleApiError(error);
      callback({ success: false, data: null, error: apiError });
    }
  }

  // Subscribe to user notifications
  subscribeToNotifications(userId, callback) {
    try {
      if (!isValidId(userId)) {
        callback({ success: false, data: [], error: { message: 'Invalid user ID' } });
        return;
      }
      
      const notificationsRef = ref(this.db, `${REALTIME_COLLECTIONS.NOTIFICATIONS}/${userId}`);
      const unsubscribe = onValue(notificationsRef, (snapshot) => {
        const data = snapshot.val();
        const notifications = data 
          ? Object.entries(data)
              .map(([id, notif]) => ({ id, ...notif }))
              .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
          : [];
        callback({ success: true, data: notifications, error: null });
      }, (error) => {
        const apiError = handleApiError(error);
        callback({ success: false, data: [], error: apiError });
      });
      
      this.listeners.set(`${SUBSCRIPTION_TYPES.NOTIFICATIONS}_${userId}`, unsubscribe);
      return unsubscribe;
    } catch (error) {
      const apiError = handleApiError(error);
      callback({ success: false, data: [], error: apiError });
    }
  }

  // Subscribe to Q&A updates for a product
  subscribeToQnA(productId, callback) {
    try {
      if (!isValidId(productId)) {
        callback({ success: false, data: [], error: { message: 'Invalid product ID' } });
        return;
      }
      
      const qnaRef = ref(this.db, `${REALTIME_COLLECTIONS.QNA}/${productId}`);
      const unsubscribe = onValue(qnaRef, (snapshot) => {
        const data = snapshot.val();
        const qnas = data 
          ? Object.entries(data)
              .map(([id, qna]) => ({ id, ...qna }))
              .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
          : [];
        callback({ success: true, data: qnas, error: null });
      }, (error) => {
        const apiError = handleApiError(error);
        callback({ success: false, data: [], error: apiError });
      });
      
      this.listeners.set(`${SUBSCRIPTION_TYPES.QNA}_${productId}`, unsubscribe);
      return unsubscribe;
    } catch (error) {
      const apiError = handleApiError(error);
      callback({ success: false, data: [], error: apiError });
    }
  }

  // Subscribe to product reviews
  subscribeToReviews(productId, callback) {
    try {
      if (!isValidId(productId)) {
        callback({ success: false, data: [], error: { message: 'Invalid product ID' } });
        return;
      }
      
      const reviewsRef = ref(this.db, `${REALTIME_COLLECTIONS.REVIEWS}/${productId}`);
      const unsubscribe = onValue(reviewsRef, (snapshot) => {
        const data = snapshot.val();
        const reviews = data 
          ? Object.entries(data)
              .map(([id, review]) => ({ id, ...review }))
              .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
          : [];
        callback({ success: true, data: reviews, error: null });
      }, (error) => {
        const apiError = handleApiError(error);
        callback({ success: false, data: [], error: apiError });
      });
      
      this.listeners.set(`${SUBSCRIPTION_TYPES.REVIEWS}_${productId}`, unsubscribe);
      return unsubscribe;
    } catch (error) {
      const apiError = handleApiError(error);
      callback({ success: false, data: [], error: apiError });
    }
  }
  
  // Subscribe to cart synchronization
  subscribeToCartSync(userId, callback) {
    try {
      if (!isValidId(userId)) {
        callback({ success: false, data: null, error: { message: 'Invalid user ID' } });
        return;
      }
      
      const cartRef = ref(this.db, `${REALTIME_COLLECTIONS.CART_SYNC}/${userId}`);
      const unsubscribe = onValue(cartRef, (snapshot) => {
        const data = snapshot.val() || { items: [], total: 0 };
        callback({ success: true, data, error: null });
      }, (error) => {
        const apiError = handleApiError(error);
        callback({ success: false, data: null, error: apiError });
      });
      
      this.listeners.set(`${SUBSCRIPTION_TYPES.CART}_${userId}`, unsubscribe);
      return unsubscribe;
    } catch (error) {
      const apiError = handleApiError(error);
      callback({ success: false, data: null, error: apiError });
    }
  }
  
  // Write data to realtime database
  async writeData(path, data) {
    try {
      const dataRef = ref(this.db, path);
      await set(dataRef, {
        ...data,
        timestamp: Date.now(),
        updatedAt: new Date().toISOString()
      });
      return { success: true, error: null };
    } catch (error) {
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  }
  
  // Push data to realtime database
  async pushData(path, data) {
    try {
      const dataRef = ref(this.db, path);
      const result = await push(dataRef, {
        ...data,
        id: generateTempId(),
        timestamp: Date.now(),
        createdAt: new Date().toISOString()
      });
      return { success: true, key: result.key, error: null };
    } catch (error) {
      const apiError = handleApiError(error);
      return { success: false, key: null, error: apiError };
    }
  }
  
  // Update data in realtime database
  async updateData(path, updates) {
    try {
      const dataRef = ref(this.db, path);
      await update(dataRef, {
        ...updates,
        updatedAt: new Date().toISOString()
      });
      return { success: true, error: null };
    } catch (error) {
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  }
  
  // Delete data from realtime database
  async deleteData(path) {
    try {
      const dataRef = ref(this.db, path);
      await remove(dataRef);
      return { success: true, error: null };
    } catch (error) {
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  }
  
  // Get connection status
  getConnectionStatus() {
    return {
      connected: this.connectionStatus,
      userId: this.userId,
      activeListeners: this.listeners.size,
      listenerKeys: Array.from(this.listeners.keys())
    };
  }

  // Unsubscribe from a specific listener
  unsubscribe(key) {
    try {
      const unsubscribe = this.listeners.get(key);
      if (unsubscribe) {
        unsubscribe();
        this.listeners.delete(key);
        return { success: true, error: null };
      }
      return { success: false, error: { message: 'Listener not found' } };
    } catch (error) {
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  }

  // Unsubscribe from all listeners
  unsubscribeAll() {
    try {
      this.listeners.forEach((unsubscribe) => {
        unsubscribe();
      });
      this.listeners.clear();
      return { success: true, error: null };
    } catch (error) {
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  }
}

export default new RealtimeService();