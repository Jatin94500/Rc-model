import React, { useState } from 'react';
import { getDatabase, ref, push, set, get } from 'firebase/database';

const NotificationManager = () => {
  const [notification, setNotification] = useState({
    title: '',
    message: '',
    type: 'info',
    icon: 'fa-info-circle',
    target: 'all'
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const sendNotification = async () => {
    if (!notification.title || !notification.message) {
      setMessage('Title and message are required');
      return;
    }

    setLoading(true);
    try {
      const db = getDatabase();
      
      if (notification.target === 'all') {
        const usersSnapshot = await get(ref(db, 'users'));
        const users = usersSnapshot.val() || {};
        
        const updates = {};
        Object.keys(users).forEach(userId => {
          const notifRef = push(ref(db, `notifications/${userId}`));
          updates[`notifications/${userId}/${notifRef.key}`] = {
            ...notification,
            createdAt: Date.now(),
            read: false
          };
        });
        
        await set(ref(db), updates);
        setMessage(`Notification sent to ${Object.keys(users).length} users!`);
      }
      
      setNotification({ title: '', message: '', type: 'info', icon: 'fa-info-circle', target: 'all' });
    } catch (error) {
      setMessage('Error: ' + error.message);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="container-fluid">
      <h2 className="fw-bold mb-4">Send Notifications</h2>

      {message && (
        <div className={`alert ${message.includes('Error') ? 'alert-danger' : 'alert-success'}`}>
          {message}
        </div>
      )}

      <div className="card">
        <div className="card-body">
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              type="text"
              className="form-control"
              value={notification.title}
              onChange={(e) => setNotification({ ...notification, title: e.target.value })}
              placeholder="New Product Launch!"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Message</label>
            <textarea
              className="form-control"
              rows="3"
              value={notification.message}
              onChange={(e) => setNotification({ ...notification, message: e.target.value })}
              placeholder="Check out our latest RC planes..."
            />
          </div>

          <div className="row">
            <div className="col-md-4 mb-3">
              <label className="form-label">Type</label>
              <select
                className="form-select"
                value={notification.type}
                onChange={(e) => setNotification({ ...notification, type: e.target.value })}
              >
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="danger">Danger</option>
              </select>
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label">Icon</label>
              <select
                className="form-select"
                value={notification.icon}
                onChange={(e) => setNotification({ ...notification, icon: e.target.value })}
              >
                <option value="fa-info-circle">Info</option>
                <option value="fa-bell">Bell</option>
                <option value="fa-gift">Gift</option>
                <option value="fa-tag">Tag</option>
                <option value="fa-fire">Fire</option>
                <option value="fa-star">Star</option>
              </select>
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label">Target</label>
              <select
                className="form-select"
                value={notification.target}
                onChange={(e) => setNotification({ ...notification, target: e.target.value })}
              >
                <option value="all">All Users</option>
              </select>
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={sendNotification}
            disabled={loading}
          >
            {loading ? 'Sending...' : 'Send Notification'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationManager;
