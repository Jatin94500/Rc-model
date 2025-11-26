import React, { useState, useEffect } from 'react';
import { getDatabase, ref, onValue, update } from 'firebase/database';
import { useAuth } from '../context/AuthContext';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const db = getDatabase();
    const notifRef = ref(db, `notifications/${user.id}`);
    
    const unsubscribe = onValue(notifRef, (snapshot) => {
      const data = snapshot.val() || {};
      const notifArray = Object.keys(data).map(id => ({ id, ...data[id] }))
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 10);
      
      setNotifications(notifArray);
      setUnreadCount(notifArray.filter(n => !n.read).length);
    });

    return () => unsubscribe();
  }, [user]);

  const markAsRead = async (notifId) => {
    if (!user) return;
    const db = getDatabase();
    await update(ref(db, `notifications/${user.id}/${notifId}`), { read: true });
  };

  const markAllAsRead = async () => {
    if (!user) return;
    const db = getDatabase();
    const updates = {};
    notifications.forEach(n => {
      if (!n.read) updates[`notifications/${user.id}/${n.id}/read`] = true;
    });
    await update(ref(db), updates);
  };

  if (!user) return null;

  return (
    <div className="position-relative">
      <button 
        className="btn btn-link position-relative p-2"
        onClick={() => setShowDropdown(!showDropdown)}
      >
        <i className="fas fa-bell fs-5 text-dark"></i>
        {unreadCount > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <>
          <div 
            className="position-fixed top-0 start-0 w-100 h-100" 
            style={{ zIndex: 1040 }}
            onClick={() => setShowDropdown(false)}
          />
          <div 
            className="position-absolute end-0 mt-2 bg-white rounded shadow-lg border"
            style={{ width: '350px', maxHeight: '400px', zIndex: 1050 }}
          >
            <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
              <h6 className="mb-0 fw-bold">Notifications</h6>
              {unreadCount > 0 && (
                <button 
                  className="btn btn-sm btn-link text-primary"
                  onClick={markAllAsRead}
                >
                  Mark all read
                </button>
              )}
            </div>
            
            <div className="overflow-auto" style={{ maxHeight: '340px' }}>
              {notifications.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="fas fa-bell-slash fs-1 mb-3"></i>
                  <p>No notifications</p>
                </div>
              ) : (
                notifications.map(notif => (
                  <div 
                    key={notif.id}
                    className={`p-3 border-bottom ${!notif.read ? 'bg-light' : ''}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => markAsRead(notif.id)}
                  >
                    <div className="d-flex gap-2">
                      <div className="flex-shrink-0">
                        <i className={`fas ${notif.icon || 'fa-info-circle'} text-${notif.type || 'primary'}`}></i>
                      </div>
                      <div className="flex-grow-1">
                        <p className="mb-1 fw-semibold small">{notif.title}</p>
                        <p className="mb-1 small text-muted">{notif.message}</p>
                        <small className="text-muted">
                          {new Date(notif.createdAt).toLocaleString()}
                        </small>
                      </div>
                      {!notif.read && (
                        <div className="flex-shrink-0">
                          <span className="badge bg-primary rounded-circle" style={{ width: '8px', height: '8px' }}></span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationBell;
