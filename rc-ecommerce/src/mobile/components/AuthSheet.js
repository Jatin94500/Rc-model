import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../user/context/AuthContext';
import toast from '../../utils/toast';

const AuthSheet = ({ isOpen, onClose, redirectTo = '/' }) => {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      toast.success('Welcome! Logged in successfully');
      onClose();
      navigate(redirectTo);
    } catch (error) {
      toast.error(error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="position-fixed top-0 start-0 w-100 h-100 bg-dark"
        style={{
          opacity: 0.5,
          zIndex: 9998,
          animation: 'fadeIn 0.3s ease'
        }}
        onClick={onClose}
      />

      {/* Bottom Sheet */}
      <div 
        className="position-fixed start-0 end-0 bg-white"
        style={{
          bottom: 0,
          zIndex: 9999,
          borderTopLeftRadius: '24px',
          borderTopRightRadius: '24px',
          boxShadow: '0 -4px 20px rgba(0,0,0,0.15)',
          animation: 'slideUp 0.3s ease',
          maxHeight: '85vh',
          overflowY: 'auto'
        }}
      >
        {/* Handle Bar */}
        <div className="d-flex justify-content-center pt-3 pb-2">
          <div style={{
            width: '40px',
            height: '4px',
            background: '#ddd',
            borderRadius: '2px'
          }} />
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Header */}
          <div className="text-center mb-4">
            <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
              style={{
                width: '64px',
                height: '64px',
                background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'
              }}>
              <i className="fas fa-shopping-cart text-white fs-3"></i>
            </div>
            <h5 className="fw-bold mb-2">Continue to Wing Hobbies</h5>
            <p className="text-muted mb-0" style={{fontSize: '14px'}}>
              Sign in to access your cart, orders, and wishlist
            </p>
          </div>

          {/* Google Sign In Button */}
          <button
            className="btn w-100 py-3 mb-3 d-flex align-items-center justify-content-center"
            style={{
              background: 'white',
              border: '1px solid #ddd',
              borderRadius: '12px',
              fontSize: '15px',
              fontWeight: '600'
            }}
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            {loading ? (
              <span className="spinner-border spinner-border-sm me-2"></span>
            ) : (
              <svg width="20" height="20" viewBox="0 0 20 20" className="me-3">
                <path fill="#4285F4" d="M19.6 10.23c0-.82-.1-1.42-.25-2.05H10v3.72h5.5c-.15.96-.74 2.31-2.04 3.22v2.45h3.16c1.89-1.73 2.98-4.3 2.98-7.34z"/>
                <path fill="#34A853" d="M13.46 15.13c-.83.59-1.96 1-3.46 1-2.64 0-4.88-1.74-5.68-4.15H1.07v2.52C2.72 17.75 6.09 20 10 20c2.7 0 4.96-.89 6.62-2.42l-3.16-2.45z"/>
                <path fill="#FBBC05" d="M3.99 10c0-.69.12-1.35.32-1.97V5.51H1.07A9.973 9.973 0 000 10c0 1.61.39 3.14 1.07 4.49l3.24-2.52c-.2-.62-.32-1.28-.32-1.97z"/>
                <path fill="#EA4335" d="M10 3.88c1.88 0 3.13.81 3.85 1.48l2.84-2.76C14.96.99 12.7 0 10 0 6.09 0 2.72 2.25 1.07 5.51l3.24 2.52C5.12 5.62 7.36 3.88 10 3.88z"/>
              </svg>
            )}
            Continue with Google
          </button>

          {/* Divider */}
          <div className="d-flex align-items-center my-4">
            <div className="flex-grow-1" style={{height: '1px', background: '#e0e0e0'}}></div>
            <span className="px-3 text-muted" style={{fontSize: '13px'}}>OR</span>
            <div className="flex-grow-1" style={{height: '1px', background: '#e0e0e0'}}></div>
          </div>

          {/* Email/Phone Login */}
          <button
            className="btn btn-warning w-100 py-3 mb-3 fw-bold"
            style={{borderRadius: '12px', fontSize: '15px'}}
            onClick={() => {
              onClose();
              navigate('/login', { state: { redirectTo } });
            }}
          >
            Use Email or Phone
          </button>

          {/* Terms */}
          <p className="text-center text-muted mb-0" style={{fontSize: '11px', lineHeight: '1.5'}}>
            By continuing, you agree to Wing Hobbies'<br/>
            <a href="/terms" className="text-warning">Terms of Service</a> and <a href="/privacy" className="text-warning">Privacy Policy</a>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 0.5; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </>
  );
};

export default AuthSheet;
