import { useState, useEffect, useCallback } from 'react';
import realtimeClient from '../../utils/realtime-client';
import { useAuth } from '../context/AuthContext';

// Hook for real-time cart synchronization
export const useRealtimeCart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const unsubscribe = realtimeClient.listenToCart(user.uid, (cartData) => {
      setCart(cartData);
      setLoading(false);
    });

    return () => {
      realtimeClient.removeListener(`cart_${user.uid}`);
    };
  }, [user?.uid]);

  const updateCart = useCallback(async (cartData) => {
    if (user?.uid) {
      await realtimeClient.updateCart(user.uid, cartData);
    }
  }, [user?.uid]);

  return { cart, loading, updateCart };
};

// Hook for real-time notifications
export const useRealtimeNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.uid) return;

    const unsubscribe = realtimeClient.listenToNotifications(user.uid, (notificationData) => {
      setNotifications(notificationData);
      setUnreadCount(notificationData.filter(n => !n.read).length);
    });

    return () => {
      realtimeClient.removeListener(`notifications_${user.uid}`);
    };
  }, [user?.uid]);

  const markAsRead = useCallback(async (notificationId) => {
    if (user?.uid) {
      await realtimeClient.markNotificationAsRead(user.uid, notificationId);
    }
  }, [user?.uid]);

  return { notifications, unreadCount, markAsRead };
};

// Hook for real-time order tracking
export const useRealtimeOrders = () => {
  const [orders, setOrders] = useState({});
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const unsubscribe = realtimeClient.listenToUserOrders(user.uid, (orderData) => {
      setOrders(orderData);
      setLoading(false);
    });

    return () => {
      realtimeClient.removeListener(`orders_${user.uid}`);
    };
  }, [user?.uid]);

  return { orders, loading };
};

// Hook for real-time product stock
export const useRealtimeStock = (productId) => {
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!productId) {
      setLoading(false);
      return;
    }

    const unsubscribe = realtimeClient.listenToProductStock(productId, (stockData) => {
      setStock(stockData);
      setLoading(false);
    });

    return () => {
      realtimeClient.removeListener(`stock_${productId}`);
    };
  }, [productId]);

  return { stock, loading };
};

// Hook for real-time wishlist
export const useRealtimeWishlist = () => {
  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const unsubscribe = realtimeClient.listenToWishlist(user.uid, (wishlistData) => {
      setWishlist(wishlistData);
      setLoading(false);
    });

    return () => {
      realtimeClient.removeListener(`wishlist_${user.uid}`);
    };
  }, [user?.uid]);

  const updateWishlist = useCallback(async (wishlistData) => {
    if (user?.uid) {
      await realtimeClient.updateWishlist(user.uid, wishlistData);
    }
  }, [user?.uid]);

  return { wishlist, loading, updateWishlist };
};

// Hook for real-time chat
export const useRealtimeChat = (chatId) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!chatId) {
      setLoading(false);
      return;
    }

    const unsubscribe = realtimeClient.listenToChatMessages(chatId, (messageData) => {
      setMessages(messageData);
      setLoading(false);
    });

    return () => {
      realtimeClient.removeListener(`chat_${chatId}`);
    };
  }, [chatId]);

  const sendMessage = useCallback(async (message, senderType = 'user') => {
    if (chatId) {
      await realtimeClient.sendChatMessage(chatId, message, senderType);
    }
  }, [chatId]);

  return { messages, loading, sendMessage };
};

// Hook for tracking user activity
export const useActivityTracker = () => {
  const trackActivity = useCallback(async (activity) => {
    await realtimeClient.trackActivity(activity);
  }, []);

  const trackProductView = useCallback(async (productId) => {
    await realtimeClient.trackProductView(productId);
  }, []);

  return { trackActivity, trackProductView };
};

// Hook for admin dashboard metrics
export const useRealtimeDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = realtimeClient.listenToDashboardMetrics((metricsData) => {
      setMetrics(metricsData);
      setLoading(false);
    });

    return () => {
      realtimeClient.removeListener('dashboard_metrics');
    };
  }, []);

  return { metrics, loading };
};