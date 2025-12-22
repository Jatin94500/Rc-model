import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GoogleLogin from '../components/GoogleLogin';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const redirect = searchParams.get('redirect') || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail) {
      setMessage('✗ Email is required');
      return;
    }

    if (!trimmedPassword) {
      setMessage('✗ Password is required');
      return;
    }

    if (!trimmedEmail.includes('@')) {
      setMessage('✗ Invalid email format');
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      await login(trimmedEmail, trimmedPassword);
      navigate(redirect);
    } catch (err) {
      const errorMsg = err?.message || 'Login failed';
      console.error('Login error:', errorMsg);
      
      if (errorMsg.includes('auth/user-not-found')) {
        setMessage('✗ User not found');
      } else if (errorMsg.includes('auth/wrong-password')) {
        setMessage('✗ Wrong password');
      } else if (errorMsg.includes('auth/invalid-email')) {
        setMessage('✗ Invalid email');
      } else {
        setMessage('✗ ' + errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow-lg border-0">
            <div className="card-body p-5">
              <h2 className="fw-bold text-center mb-4">
                <span className="text-warning">Wing</span> Hobbies
              </h2>

              <form onSubmit={handleSubmit}>
                {message && (
                  <div className={`alert ${message.includes('✓') ? 'alert-success' : 'alert-danger'}`}>
                    {message}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="test@example.com"
                    disabled={loading}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="test123456"
                    disabled={loading}
                  />
                </div>

                <button type="submit" className="btn btn-warning w-100 fw-bold" disabled={loading}>
                  {loading ? 'Logging in...' : 'Login'}
                </button>
              </form>

              <div className="my-3">
                <div className="d-flex align-items-center">
                  <hr className="flex-grow-1" />
                  <span className="px-2 text-muted small">OR</span>
                  <hr className="flex-grow-1" />
                </div>
              </div>

              <GoogleLogin />

              <div className="text-center mt-3">
                <p>
                  No account? <Link to="/register" className="text-warning fw-bold">Register</Link>
                </p>
                <p className="mb-0">
                  <Link to="/otp-login" className="text-warning fw-bold">
                    <i className="fas fa-mobile-alt me-2"></i>Login with OTP
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
