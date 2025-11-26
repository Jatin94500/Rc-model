import React, { createContext, useContext, useState, useEffect } from 'react';
import { notificationsAPI } from '../../utils/api';
import { useAuth } from './AuthContext';
import { toast } from '../../utils/toast';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(false);
  const { user, token, isAuthenticated } = useAuth();

  useEffect(() => {
    if (user && token && isAuthenticated) {
      fetchNotifications();
      fetchSettings();
    } else if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      setSettings({});
    }
  }, [user, token, isAuthenticated]);

  const fetchNotifications = async (params = {}) => {
    if (!token) return;
    
    try {
      setLoading(true);
      const response = await notificationsAPI.getAll(params, token);
      const notificationsList = response.data?.notifications || response.data?.data || [];
      setNotifications(Array.isArray(notificationsList) ? notificationsList : []);
      setUnreadCount((Array.isArray(notificationsList) ? notificationsList : []).filter(n => !n.read).length);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    if (!token) return;
    
    try {
      const response = await notificationsAPI.getSettings(token);
      setSettings(response.data?.data || response.data || {});
    } catch (error) {
      console.error('Failed to fetch notification settings:', error);
    }
  };

  const markAsRead = async (notificationId) => {
    if (!token) return;
    
    try {
      await notificationsAPI.markAsRead(notificationId, token);
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, status: 'read' }
            : notification
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      toast.error('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    if (!token) return;
    
    try {
      await notificationsAPI.markAllAsRead(token);
      setNotifications(prev => 
        prev.map(notification => ({ ...notification, status: 'read' }))
      );
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
      toast.error('Failed to mark all notifications as read');
    }
  };

  const deleteNotification = async (notificationId) => {
    if (!token) return;
    
    try {
      await notificationsAPI.delete(notificationId, token);
      setNotifications(prev => 
        prev.filter(notification => notification.id !== notificationId)
      );
      // Update unread count if the deleted notification was unread
      const deletedNotification = notifications.find(n => n.id === notificationId);
      if (deletedNotification && deletedNotification.status === 'unread') {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      toast.success('Notification deleted');
    } catch (error) {
      console.error('Failed to delete notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  const updateSettings = async (newSettings) => {
    if (!token) return;
    
    try {
      const response = await notificationsAPI.updateSettings(newSettings, token);
      setSettings(response.data || newSettings);
      toast.success('Notification settings updated');
    } catch (error) {
      console.error('Failed to update notification settings:', error);
      toast.error('Failed to update notification settings');
    }
  };

  const addNotification = (notification) => {
    setNotifications(prev => [notification, ...prev]);
    if (!notification.read) {
      setUnreadCount(prev => prev + 1);
    }
  };

  const getNotificationsByType = (type) => {
    return notifications.filter(notification => notification.type === type);
  };

  const getUnreadNotifications = () => {
    return notifications.filter(notification => notification.status === 'unread');
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      settings,
      loading,
      fetchNotifications,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      updateSettings,
      addNotification,
      getNotificationsByType,
      getUnreadNotifications
    }}>
      {children}
    </NotificationContext.Provider>
  );
};