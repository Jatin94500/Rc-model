import React, { useState, useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from '../../utils/toast';

const NotificationsPage = () => {
  const { user } = useAuth();
  const {
    notifications,
    unreadCount,
    settings,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    updateSettings,
    getNotificationsByType
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState('all');
  const [showSettings, setShowSettings] = useState(false);
  const [localSettings, setLocalSettings] = useState({});

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleMarkAsRead = async (notificationId) => {
    await markAsRead(notificationId);
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const handleDelete = async (notificationId) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      await deleteNotification(notificationId);
    }
  };

  const handleSettingsUpdate = async () => {
    await updateSettings(localSettings);
    setShowSettings(false);
  };

  const getFilteredNotifications = () => {
    if (activeFilter === 'all') return notifications;
    if (activeFilter === 'unread') return notifications.filter(n => !n.read);
    return getNotificationsByType(activeFilter);
  };

  const getNotificationIcon = (type) => {
    const icons = {
      order: 'fa-shopping-bag',
      payment: 'fa-credit-card',
      shipping: 'fa-truck',
      product: 'fa-box',
      system: 'fa-cog',
      promotion: 'fa-tag',
      review: 'fa-star',
      wishlist: 'fa-heart'
    };
    return icons[type] || 'fa-bell';
  };

  const getNotificationColor = (type) => {
    const colors = {
      order: 'primary',
      payment: 'success',
      shipping: 'info',
      product: 'warning',
      system: 'danger',
      promotion: 'purple',
      review: 'warning',
      wishlist: 'danger'
    };
    return colors[type] || 'secondary';
  };

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <h4>Please login to view notifications</h4>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  const filteredNotifications = getFilteredNotifications();

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="fw-bold mb-1">Notifications</h2>
              <p className="text-muted mb-0">
                {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
              </p>
            </div>
            <div>
              <button 
                className="btn btn-outline-secondary me-2"
                onClick={() => setShowSettings(!showSettings)}
              >
                <i className="fas fa-cog me-1"></i>Settings
              </button>
              {unreadCount > 0 && (
                <button 
                  className="btn btn-warning"
                  onClick={handleMarkAllAsRead}
                >
                  <i className="fas fa-check-double me-1"></i>Mark All Read
                </button>
              )}
            </div>
          </div>

          {/* Settings Panel */}
          {showSettings && (
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Notification Settings</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6>Email Notifications</h6>
                    <div className="form-check">
                      <input 
                        className="form-check-input" 
                        type="checkbox" 
                        id="emailOrders"
                        checked={localSettings.email?.orders || false}
                        onChange={(e) => setLocalSettings({
                          ...localSettings,
                          email: { ...localSettings.email, orders: e.target.checked }
                        })}
                      />
                      <label className="form-check-label" htmlFor="emailOrders">
                        Order updates
                      </label>
                    </div>
                    <div className="form-check">
                      <input 
                        className="form-check-input" 
                        type="checkbox" 
                        id="emailPromotions"
                        checked={localSettings.email?.promotions || false}
                        onChange={(e) => setLocalSettings({
                          ...localSettings,
                          email: { ...localSettings.email, promotions: e.target.checked }
                        })}
                      />
                      <label className="form-check-label" htmlFor="emailPromotions">
                        Promotions and offers
                      </label>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <h6>Push Notifications</h6>
                    <div className="form-check">
                      <input 
                        className="form-check-input" 
                        type="checkbox" 
                        id="pushOrders"
                        checked={localSettings.push?.orders || false}
                        onChange={(e) => setLocalSettings({
                          ...localSettings,
                          push: { ...localSettings.push, orders: e.target.checked }
                        })}
                      />
                      <label className="form-check-label" htmlFor="pushOrders">
                        Order updates
                      </label>
                    </div>
                    <div className="form-check">
                      <input 
                        className="form-check-input" 
                        type="checkbox" 
                        id="pushPromotions"
                        checked={localSettings.push?.promotions || false}
                        onChange={(e) => setLocalSettings({
                          ...localSettings,
                          push: { ...localSettings.push, promotions: e.target.checked }
                        })}
                      />
                      <label className="form-check-label" htmlFor="pushPromotions">
                        Promotions and offers
                      </label>
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <button className="btn btn-warning me-2" onClick={handleSettingsUpdate}>
                    Save Settings
                  </button>
                  <button className="btn btn-secondary" onClick={() => setShowSettings(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Filter Tabs */}
          <div className="card">
            <div className="card-header">
              <ul className="nav nav-tabs card-header-tabs">
                <li className="nav-item">
                  <button 
                    className={`nav-link ${activeFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('all')}
                  >
                    All ({notifications.length})
                  </button>
                </li>
                <li className="nav-item">
                  <button 
                    className={`nav-link ${activeFilter === 'unread' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('unread')}
                  >
                    Unread ({unreadCount})
                  </button>
                </li>
                <li className="nav-item">
                  <button 
                    className={`nav-link ${activeFilter === 'order' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('order')}
                  >
                    Orders
                  </button>
                </li>
                <li className="nav-item">
                  <button 
                    className={`nav-link ${activeFilter === 'promotion' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('promotion')}
                  >
                    Promotions
                  </button>
                </li>
              </ul>
            </div>
            <div className="card-body p-0">
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-5">
                  <i className="fas fa-bell-slash display-1 text-muted mb-3"></i>
                  <h5 className="text-muted">No notifications found</h5>
                  <p className="text-muted">
                    {activeFilter === 'unread' 
                      ? "You're all caught up!" 
                      : "No notifications in this category"}
                  </p>
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {filteredNotifications.map((notification) => (
                    <div 
                      key={notification.id} 
                      className={`list-group-item ${!notification.read ? 'bg-light' : ''}`}
                    >
                      <div className="d-flex align-items-start">
                        <div className={`me-3 mt-1`}>
                          <div className={`rounded-circle bg-${getNotificationColor(notification.type)} text-white d-flex align-items-center justify-content-center`} style={{width: '40px', height: '40px'}}>
                            <i className={`fas ${getNotificationIcon(notification.type)}`}></i>
                          </div>
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <h6 className={`mb-1 ${!notification.read ? 'fw-bold' : ''}`}>
                                {notification.title}
                              </h6>
                              <p className="mb-1 text-muted">{notification.message}</p>
                              <small className="text-muted">
                                <i className="fas fa-clock me-1"></i>
                                {new Date(notification.createdAt).toLocaleString()}
                              </small>
                            </div>
                            <div className="dropdown">
                              <button 
                                className="btn btn-sm btn-outline-secondary dropdown-toggle" 
                                type="button" 
                                data-bs-toggle="dropdown"
                              >
                                <i className="fas fa-ellipsis-v"></i>
                              </button>
                              <ul className="dropdown-menu">
                                {!notification.read && (
                                  <li>
                                    <button 
                                      className="dropdown-item"
                                      onClick={() => handleMarkAsRead(notification.id)}
                                    >
                                      <i className="fas fa-check me-2"></i>Mark as read
                                    </button>
                                  </li>
                                )}
                                <li>
                                  <button 
                                    className="dropdown-item text-danger"
                                    onClick={() => handleDelete(notification.id)}
                                  >
                                    <i className="fas fa-trash me-2"></i>Delete
                                  </button>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;