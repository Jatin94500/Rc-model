import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../user/context/AuthContext';
import MobileHeader from '../components/MobileHeader';
import toast from '../../utils/toast';

const MobileRegisterPage = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register, googleLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await register(formData.email, formData.password, formData.name);
      
      // Save additional user data to Firebase Realtime Database
      const { getDatabase, ref, set } = await import('firebase/database');
      const db = getDatabase();
      const { auth } = await import('../../utils/firebase');
      const userId = auth.currentUser.uid;
      
      await set(ref(db, `users/${userId}`), {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        createdAt: new Date().toISOString(),
        role: 'user'
      });

      toast.success('Registration successful!');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    try {
      await googleLogin();
      toast.success('Registration successful!');
      navigate('/');
    } catch (err) {
      toast.error('Google registration failed');
    }
  };

  return (
    <div className="min-vh-100" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
      <MobileHeader title="Create Account" showBack />
      
      <div className="p-3">
        <div className="card shadow-lg border-0 mt-4">
          <div className="card-body p-4">
            <div className="text-center mb-4">
              <div className="bg-warning rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{width: '80px', height: '80px'}}>
                <i className="fas fa-user-plus fs-1 text-dark"></i>
              </div>
              <h4 className="fw-bold">Join Wing Hobbies</h4>
              <p className="text-muted mb-0">Create your account to get started</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Full Name *</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="fas fa-user"></i></span>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>
              </div>
              
              <div className="mb-3">
                <label className="form-label fw-semibold">Email Address *</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="fas fa-envelope"></i></span>
                  <input 
                    type="email" 
                    className="form-control" 
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Phone Number</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="fas fa-phone"></i></span>
                  <input 
                    type="tel" 
                    className="form-control" 
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Password *</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="fas fa-lock"></i></span>
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    className="form-control" 
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    required
                  />
                  <button 
                    type="button" 
                    className="btn btn-outline-secondary"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
                  </button>
                </div>
                <small className="text-muted">Minimum 6 characters</small>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Confirm Password *</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="fas fa-lock"></i></span>
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    className="form-control" 
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="form-check mb-3">
                <input className="form-check-input" type="checkbox" id="terms" required />
                <label className="form-check-label small" htmlFor="terms">
                  I agree to the <a href="/terms" className="text-warning">Terms & Conditions</a> and <a href="/privacy" className="text-warning">Privacy Policy</a>
                </label>
              </div>

              <button type="submit" className="btn btn-warning w-100 fw-bold py-2 mb-3" disabled={loading}>
                {loading ? <i className="fas fa-spinner fa-spin"></i> : 'Create Account'}
              </button>
            </form>

            <div className="text-center mb-3">
              <span className="text-muted">or sign up with</span>
            </div>

            <button className="btn btn-outline-dark w-100 mb-3" onClick={handleGoogleRegister}>
              <i className="fab fa-google me-2 text-danger"></i>Continue with Google
            </button>

            <div className="text-center">
              <span className="text-muted">Already have an account?</span>
              <Link to="/login" className="text-warning fw-bold ms-1">Login</Link>
            </div>
          </div>
        </div>

        <div className="text-center mt-4">
          <p className="text-white small mb-0">
            <i className="fas fa-shield-alt me-1"></i>
            Your data is safe and secure with us
          </p>
        </div>
      </div>
    </div>
  );
};

export default MobileRegisterPage;
