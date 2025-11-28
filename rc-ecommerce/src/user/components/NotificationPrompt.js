import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const NotificationPrompt = () => {
  const { user } = useAuth();
  const [show, setShow] = useState(false);
  const [permission, setPermission] = useState(Notification.permission);

  useEffect(() => {
    const dismissed = localStorage.getItem('notificationPromptDismissed');
    const lastShown = localStorage.getItem('notificationPromptLastShown');
    const now = Date.now();
    
    // Show if: not dismissed, permission not granted, and (never shown OR shown >7 days ago)
    if (!dismissed && permission === 'default' && (!lastShown || now - parseInt(lastShown) > 7 * 24 * 60 * 60 * 1000)) {
      setTimeout(() => setShow(true), 3000); // Show after 3 seconds
    }
  }, [permission]);

  const requestPermission = async () => {
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      
      if (result === 'granted') {
        new Notification('🎉 Notifications Enabled!', {
          body: 'You\'ll now receive updates about offers, deals, and order status.',
          icon: '/assets/logo1.svg',
          badge: '/assets/logo1.svg'
        });
        
        // Subscribe to topics (if using FCM)
        if (user) {
          localStorage.setItem('notificationsEnabled', 'true');
        }
      }
      
      setShow(false);
      localStorage.setItem('notificationPromptLastShown', Date.now().toString());
    } catch (error) {
      console.error('Notification permission error:', error);
    }
  };

  const dismiss = () => {
    setShow(false);
    localStorage.setItem('notificationPromptDismissed', 'true');
    localStorage.setItem('notificationPromptLastShown', Date.now().toString());
  };

  const remindLater = () => {
    setShow(false);
    localStorage.setItem('notificationPromptLastShown', Date.now().toString());
  };

  if (!show) return null;

  return (
    <div className="position-fixed bottom-0 end-0 m-3 m-md-4" style={{zIndex: 1050, maxWidth: '400px'}}>
      <div className="card border-0 shadow-lg">
        <div className="card-body p-4">
          <button 
            className="btn-close position-absolute top-0 end-0 m-2" 
            onClick={dismiss}
            aria-label="Close"
          ></button>
          
          <div className="text-center mb-3">
            <div className="bg-warning rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                 style={{width: '60px', height: '60px'}}>
              <i className="fas fa-bell fa-2x text-dark"></i>
            </div>
            <h5 className="fw-bold mb-2">Stay Updated!</h5>
            <p className="text-muted small mb-0">
              Get instant notifications about:
            </p>
          </div>

          <ul className="list-unstyled small mb-3">
            <li className="mb-2">
              <i className="fas fa-tag text-warning me-2"></i>
              <strong>Exclusive Offers</strong> - Flash sales & discounts
            </li>
            <li className="mb-2">
              <i className="fas fa-box text-primary me-2"></i>
              <strong>Order Updates</strong> - Real-time tracking
            </li>
            <li className="mb-2">
              <i className="fas fa-gift text-danger me-2"></i>
              <strong>New Arrivals</strong> - Latest RC models
            </li>
            <li className="mb-2">
              <i className="fas fa-percent text-success me-2"></i>
              <strong>Price Drops</strong> - Wishlist alerts
            </li>
          </ul>

          <div className="d-grid gap-2">
            <button 
              className="btn btn-warning fw-bold"
              onClick={requestPermission}
            >
              <i className="fas fa-bell me-2"></i>Enable Notifications
            </button>
            <button 
              className="btn btn-sm btn-outline-secondary"
              onClick={remindLater}
            >
              Remind Me Later
            </button>
          </div>

          <p className="text-muted text-center small mb-0 mt-2">
            You can change this anytime in settings
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotificationPrompt;
