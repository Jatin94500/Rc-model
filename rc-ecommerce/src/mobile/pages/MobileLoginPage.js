import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../user/context/AuthContext';
import MobileHeader from '../components/MobileHeader';
import toast from '../../utils/toast';

const MobileLoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ email: '', password: '', name: '' });
  const [loading, setLoading] = useState(false);
  const { login, register, googleLogin, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user) {
      const redirect = new URLSearchParams(location.search).get('redirect') || '/';
      window.location.replace(redirect);
    }
  }, [user, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register(formData.email, formData.password, formData.name);
      }
    } catch (err) {
      console.error('Auth error:', err);
      toast.error(err.message || 'Authentication failed');
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await googleLogin();
    } catch (err) {
      console.error('Google login error:', err);
      toast.error(err.message || 'Google login failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
      <MobileHeader title={isLogin ? 'Login' : 'Register'} showBack />
      
      <div className="p-3">
        <div className="card shadow-lg border-0 mt-4">
          <div className="card-body p-4">
            <div className="text-center mb-4">
              <div className="bg-warning rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{width: '80px', height: '80px'}}>
                <i className="fas fa-user fs-1 text-dark"></i>
              </div>
              <h4 className="fw-bold">{isLogin ? 'Welcome Back!' : 'Create Account'}</h4>
              <p className="text-muted mb-0">{isLogin ? 'Login to continue' : 'Sign up to get started'}</p>
            </div>

            <form onSubmit={handleSubmit}>
              {!isLogin && (
                <div className="mb-3">
                  <label className="form-label fw-semibold">Full Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required={!isLogin}
                  />
                </div>
              )}
              
              <div className="mb-3">
                <label className="form-label fw-semibold">Email</label>
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  required
                />
              </div>

              {isLogin && (
                <div className="text-end mb-3">
                  <a href="/forgot-password" className="text-warning text-decoration-none small">Forgot Password?</a>
                </div>
              )}

              <button type="submit" className="btn btn-warning w-100 fw-bold py-2 mb-3" disabled={loading}>
                {loading ? <i className="fas fa-spinner fa-spin"></i> : isLogin ? 'Login' : 'Register'}
              </button>
            </form>

            <div className="text-center mb-3">
              <span className="text-muted">or continue with</span>
            </div>

            <button className="btn btn-outline-dark w-100 mb-3" onClick={handleGoogleLogin}>
              <i className="fab fa-google me-2 text-danger"></i>Google
            </button>

            <button className="btn btn-outline-warning w-100 mb-3" onClick={() => navigate('/otp-login')}>
              <i className="fas fa-mobile-alt me-2"></i>Login with OTP
            </button>

            <div className="text-center">
              <span className="text-muted">{isLogin ? "Don't have an account?" : 'Already have an account?'}</span>
              <button className="btn btn-link text-warning fw-bold" onClick={() => setIsLogin(!isLogin)}>
                {isLogin ? 'Register' : 'Login'}
              </button>
            </div>
          </div>
        </div>

        <div className="text-center mt-4">
          <p className="text-white small mb-0">
            <i className="fas fa-shield-alt me-1"></i>
            Your data is safe and secure
          </p>
        </div>
      </div>
    </div>
  );
};

export default MobileLoginPage;
