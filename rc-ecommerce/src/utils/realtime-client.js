import { getDatabase, ref, onValue, off, set, push, update } from 'firebase/database';
import { auth } from './firebase';
import { STORAGE_KEYS, ERROR_MESSAGES } from './constants';
import { handleApiError } from './apiHelper';
import { getId, generateTempId, isValidId } from './idHelper';

// Realtime database paths
export const REALTIME_PATHS = {
  METRICS: 'metrics',
  INVENTORY: 'inventory',
  NOTIFICATIONS: 'notifications',
  CARTS: 'carts',
  ORDERS: 'orders',
  ACTIVITIES: 'activities',
  PRODUCTS: 'products',
  ANALYTICS: 'analytics',
  PRESENCE: 'presence',
  PERFORMANCE: 'performance'
};

// Event types for tracking
export const TRACKING_EVENTS = {
  PAGE_VIEW: 'page_view',
  PRODUCT_VIEW: 'product_view',
  SEARCH: 'search',
  CART_UPDATE: 'cart_update',
  ORDER_UPDATE: 'order_update',
  USER_ONLINE: 'user_online'
};

class RealtimeClient {
  constructor() {
    this.db = getDatabase();
    this.listeners = new Map();
    this.userId = null;
    this.isConnected = false;
    
    // Track auth state
    auth.onAuthStateChanged((user) => {
      this.userId = user?.uid;
      // Temporarily disable presence tracking due to permission issues
      // if (user) {
      //   this.trackUserOnline();
      // } else {
      //   this.trackUserOffline();
      // }
    });
    
    // Track connection state
    this.listenToConnection();
  }
  
  // Listen to connection state
  listenToConnection() {
    const connectedRef = ref(this.db, '.info/connected');
    onValue(connectedRef, (snapshot) => {
      this.isConnected = snapshot.val() === true;
      // Temporarily disable presence tracking
      // if (this.isConnected && this.userId) {
      //   this.trackUserOnline();
      // }
    });
  }

  // Listen to real-time metrics
  listenToMetrics(callback) {
    try {
      const metricsRef = ref(this.db, REALTIME_PATHS.METRICS);
      const unsubscribe = onValue(metricsRef, (snapshot) => {
        const data = snapshot.val() || {};
        callback({ success: true, data, error: null });
      }, (error) => {
        const apiError = handleApiError(error);
        callback({ success: false, data: null, error: apiError });
      });
      this.listeners.set('metrics', unsubscribe);
      return unsubscribe;
    } catch (error) {
      const apiError = handleApiError(error);
      callback({ success: false, data: null, error: apiError });
    }
  }

  // Listen to stock changes
  listenToStock(productId, callback) {
    try {
      if (!isValidId(productId)) {
        callback({ success: false, data: null, error: { message: 'Invalid product ID' } });
        return;
      }
      
      const stockRef = ref(this.db, `${REALTIME_PATHS.INVENTORY}/${productId}`);
      const unsubscribe = onValue(stockRef, (snapshot) => {
        const data = snapshot.val() || { stock: 0, available: false };
        callback({ success: true, data, error: null });
      }, (error) => {
        const apiError = handleApiError(error);
        callback({ success: false, data: null, error: apiError });
      });
      this.listeners.set(`stock_${productId}`, unsubscribe);
      return unsubscribe;
    } catch (error) {
      const apiError = handleApiError(error);
      callback({ success: false, data: null, error: apiError });
    }
  }

  // Listen to notifications
  listenToNotifications(userId, callback) {
    try {
      if (!isValidId(userId)) {
        callback({ success: false, data: [], error: { message: 'Invalid user ID' } });
        return;
      }
      
      const notifRef = ref(this.db, `${REALTIME_PATHS.NOTIFICATIONS}/${userId}`);
      const unsubscribe = onValue(notifRef, (snapshot) => {
        const notifications = snapshot.val();
        const notifArray = notifications 
          ? Object.entries(notifications)
              .map(([id, notif]) => ({ id, ...notif }))
              .sort((a, b) => b.timestamp - a.timestamp)
          : [];
        callback({ success: true, data: notifArray, error: null });
      }, (error) => {
        const apiError = handleApiError(error);
        callback({ success: false, data: [], error: apiError });
      });
      this.listeners.set(`notifications_${userId}`, unsubscribe);
      return unsubscribe;
    } catch (error) {
      const apiError = handleApiError(error);
      callback({ success: false, data: [], error: apiError });
    }
  }

  // Listen to cart changes
  listenToCart(userId, callback) {
    const cartRef = ref(this.db, `carts/${userId}`);
    const unsubscribe = onValue(cartRef, (snapshot) => {
      callback(snapshot.val());
    });
    this.listeners.set(`cart_${userId}`, unsubscribe);
    return unsubscribe;
  }

  // Listen to order updates
  listenToOrder(orderId, callback) {
    const orderRef = ref(this.db, `orders/${orderId}`);
    const unsubscribe = onValue(orderRef, (snapshot) => {
      callback(snapshot.val());
    });
    this.listeners.set(`order_${orderId}`, unsubscribe);
    return unsubscribe;
  }

  // Listen to activities
  listenToActivities(callback) {
    const activitiesRef = ref(this.db, 'activities');
    const unsubscribe = onValue(activitiesRef, (snapshot) => {
      const activities = snapshot.val();
      if (activities) {
        const activityArray = Object.entries(activities)
          .map(([id, activity]) => ({ id, ...activity }))
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 50);
        callback(activityArray);
      } else {
        callback([]);
      }
    });
    this.listeners.set('activities', unsubscribe);
    return unsubscribe;
  }

  // Listen to products list for realtime updates
  listenToProducts(callback) {
    const productsRef = ref(this.db, 'products');
    const unsubscribe = onValue(productsRef, (snapshot) => {
      const val = snapshot.val();
      if (!val) return callback([]);
      // convert object map to array
      const arr = Object.entries(val).map(([id, prod]) => ({ id, ...prod }));
      callback(arr);
    });
    this.listeners.set('products', unsubscribe);
    return unsubscribe;
  }

  // Sync cart
  async syncCart(cartData) {
    try {
      if (!this.userId) {
        throw new Error(ERROR_MESSAGES.NO_TOKEN);
      }
      
      const cartRef = ref(this.db, `${REALTIME_PATHS.CARTS}/${this.userId}`);
      await set(cartRef, {
        ...cartData,
        lastUpdated: Date.now(),
        userId: this.userId
      });
      
      return { success: true, error: null };
    } catch (error) {
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  }

  // Track page view
  async trackPageView(page) {
    const viewRef = ref(this.db, `analytics/pageViews/${page}`);
    await push(viewRef, {
      userId: this.userId,
      timestamp: Date.now(),
      date: new Date().toISOString().split('T')[0]
    });
  }

  // Track product view
  async trackProductView(productId) {
    const viewRef = ref(this.db, `analytics/productViews/${productId}`);
    await push(viewRef, {
      userId: this.userId,
      timestamp: Date.now()
    });
  }

  // Track search
  async trackSearch(query, results = 0) {
    const searchRef = ref(this.db, 'analytics/searches');
    await push(searchRef, {
      query,
      userId: this.userId,
      results,
      timestamp: Date.now(),
      date: new Date().toISOString().split('T')[0]
    });
  }

  // Track user online
  async trackUserOnline() {
    try {
      // Skip if no user is authenticated
      if (!this.userId) {
        console.log('No authenticated user for presence tracking');
        return { success: false, error: { message: 'No authenticated user' } };
      }
      
      // Check if user is authenticated with Firebase Auth
      const currentUser = auth.currentUser;
      if (!currentUser) {
        console.log('User not authenticated with Firebase Auth');
        return { success: false, error: { message: 'Firebase Auth required' } };
      }
      
      const userRef = ref(this.db, `${REALTIME_PATHS.PRESENCE}/${this.userId}`);
      await set(userRef, {
        online: true,
        lastSeen: Date.now(),
        sessionId: generateTempId()
      });
      
      return { success: true, error: null };
    } catch (error) {
      console.log('Presence tracking error:', error.message);
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  }
  
  // Track user offline
  async trackUserOffline() {
    try {
      if (!this.userId) return;
      
      // Check if user is authenticated with Firebase Auth
      const currentUser = auth.currentUser;
      if (!currentUser) {
        console.log('User not authenticated with Firebase Auth for offline tracking');
        return;
      }
      
      const userRef = ref(this.db, `${REALTIME_PATHS.PRESENCE}/${this.userId}`);
      await set(userRef, {
        online: false,
        lastSeen: Date.now()
      });
      
      return { success: true, error: null };
    } catch (error) {
      console.log('Offline tracking error:', error.message);
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  }

  // Track performance
  async trackPerformance(metric, value, page = null) {
    const perfRef = ref(this.db, `performance/${metric}`);
    await push(perfRef, {
      value,
      page,
      timestamp: Date.now(),
      date: new Date().toISOString().split('T')[0]
    });
  }

  // Remove listener
  removeListener(key) {
    try {
      if (this.listeners.has(key)) {
        const unsubscribe = this.listeners.get(key);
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

  // Remove all listeners
  removeAllListeners() {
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
  
  // Get connection status
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      userId: this.userId,
      activeListeners: this.listeners.size
    };
  }
  
  // Batch update multiple paths
  async batchUpdate(updates) {
    try {
      const dbRef = ref(this.db);
      await update(dbRef, updates);
      return { success: true, error: null };
    } catch (error) {
      const apiError = handleApiError(error);
      return { success: false, error: apiError };
    }
  }
}

export default new RealtimeClient();