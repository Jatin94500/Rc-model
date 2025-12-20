import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../user/context/AuthContext';
import MobileHeader from '../components/MobileHeader';
import { getDatabase, ref, onValue, update } from 'firebase/database';

const MobileNotificationsPage = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!user) return;
    const db = getDatabase();
    const unsubscribe = onValue(ref(db, `notifications/${user.uid}`), (snapshot) => {
      const data = snapshot.val() || {};
      const notifArray = Object.keys(data).map(id => ({ id, ...data[id] })).sort((a, b) => b.timestamp - a.timestamp);
      setNotifications(notifArray);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const markAsRead = async (notifId) => {
    const db = getDatabase();
    await update(ref(db, `notifications/${user.uid}/${notifId}`), { read: true });
  };

  const filteredNotifs = filter === 'all' ? notifications : filter === 'unread' ? notifications.filter(n => !n.read) : notifications.filter(n => n.read);

  const getIcon = (type) => {
    switch(type) {
      case 'order': return 'fa-box';
      case 'delivery': return 'fa-truck';
      case 'offer': return 'fa-tag';
      case 'payment': return 'fa-credit-card';
      default: return 'fa-bell';
    }
  };

  if (loading) {
    return (
      <div style={{paddingTop: '60px', minHeight: '100vh', background: '#f8f9fa'}}>
        <MobileHeader title="Notifications" showBack />
        <div className="text-center py-5">
          <div className="spinner-border text-warning"></div>
        </div>
      </div>
    );
  }

  return (
    <div style={{paddingTop: '60px', minHeight: '100vh', background: '#f8f9fa', paddingBottom: '20px'}}>
      <MobileHeader title="Notifications" showBack />
      
      <div className="px-2 py-2">
        <div className="d-flex gap-2 mb-3">
          {['all', 'unread', 'read'].map(f => (
            <button key={f} className={`btn btn-sm ${filter === f ? 'btn-warning' : 'btn-outline-secondary'}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {filteredNotifs.length === 0 ? (
          <div className="text-center py-5">
            <i className="fas fa-bell-slash fs-1 text-muted mb-3"></i>
            <p className="text-muted">No notifications</p>
          </div>
        ) : (
          filteredNotifs.map((notif, idx) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => !notif.read && markAsRead(notif.id)}
            >
              <div className={`card mb-2 shadow-sm ${!notif.read ? 'border-warning' : ''}`}>
                <div className="card-body p-3">
                  <div className="d-flex gap-2">
                    <div className={`rounded-circle d-flex align-items-center justify-content-center ${!notif.read ? 'bg-warning' : 'bg-secondary'}`} style={{width: '40px', height: '40px', minWidth: '40px'}}>
                      <i className={`fas ${getIcon(notif.type)} text-white`}></i>
                    </div>
                    <div className="flex-grow-1">
                      <h6 className="fw-bold mb-1" style={{fontSize: '0.85rem'}}>{notif.title}</h6>
                      <p className="mb-1 text-muted" style={{fontSize: '0.75rem'}}>{notif.message}</p>
                      <small className="text-muted" style={{fontSize: '0.7rem'}}>
                        {new Date(notif.timestamp).toLocaleString('en-IN', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})}
                      </small>
                    </div>
                    {!notif.read && <span className="badge bg-warning text-dark" style={{height: '20px'}}>New</span>}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default MobileNotificationsPage;
