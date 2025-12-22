import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { signInWithCustomToken } from 'firebase/auth';
import { auth } from '../../utils/firebase';
import toast from '../../utils/toast';

const AdminLoginPage = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const DEMO_ACCOUNTS = [
    { role: 'Super Admin', email: 'superadmin@winghobbies.com', password: 'Super@2025', color: 'danger', icon: 'crown' },
    { role: 'Admin', email: 'admin@winghobbies.com', password: 'Admin@2025', color: 'warning', icon: 'user-shield' },
    { role: 'Support', email: 'support@winghobbies.com', password: 'Support@2025', color: 'info', icon: 'headset' },
    { role: 'Operations', email: 'ops@winghobbies.com', password: 'Ops@2025', color: 'primary', icon: 'truck' },
    { role: 'Finance', email: 'finance@winghobbies.com', password: 'Finance@2025', color: 'success', icon: 'dollar-sign' },
    { role: 'Risk Analyst', email: 'risk@winghobbies.com', password: 'Risk@2025', color: 'dark', icon: 'shield-alt' }
  ];

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post('/admin-auth/login', credentials);
      console.log('Login response:', res);

      if (res.success && res.data) {
        // Server returns a Firebase custom token. Sign in with it to obtain an ID token.
        const customToken = res.data.customToken || res.data.token;
        if (!customToken) {
          toast.error('Login failed');
          setLoading(false);
          return;
        }

        const userCred = await signInWithCustomToken(auth, customToken);
        const idToken = await userCred.user.getIdToken(true);

        // Store Firebase ID token and admin meta
        localStorage.setItem('token', idToken);
        localStorage.setItem('adminUser', JSON.stringify(res.data.admin));
        localStorage.setItem('adminRole', res.data.admin.role);

        toast.success(`Welcome ${res.data.admin.name}!`);
        window.location.href = '/admin/dashboard';
      } else {
        toast.error('Login failed');
      }
    } catch (err) {
      console.error('Login error:', err);
      toast.error(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (email, password) => {
    setCredentials({ email, password });
  };

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ffeb3b 100%)'}}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <div className="card border-0 shadow-lg" style={{background: '#fff', borderRadius: '20px'}}>
              <div className="row g-0">
                {/* Left Side - Login Form */}
                <div className="col-md-6 p-5">
                  <div className="text-center mb-4">
                    <i className="fas fa-shield-alt" style={{fontSize: '3rem', color: '#000'}} className="mb-3"></i>
                    <h2 className="fw-bold text-dark">Admin Portal</h2>
                    <p className="text-dark">Wing Hobbies Management</p>
                    <div className="border-bottom border-dark mx-auto" style={{width: '60px', height: '3px'}}></div>
                  </div>

                  <form onSubmit={handleLogin}>
                    <div className="mb-3">
                      <label className="form-label fw-bold text-dark">
                        <i className="fas fa-envelope me-2 text-dark"></i>Email Address
                      </label>
                      <input
                        type="email"
                        className="form-control form-control-lg"
                        style={{background: '#fff', border: '2px solid #000', color: '#000', borderRadius: '10px'}}
                        placeholder="admin@winghobbies.com"
                        value={credentials.email}
                        onChange={(e) => setCredentials({...credentials, email: e.target.value})}
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-bold text-dark">
                        <i className="fas fa-lock me-2 text-dark"></i>Password
                      </label>
                      <input
                        type="password"
                        className="form-control form-control-lg"
                        style={{background: '#fff', border: '2px solid #000', color: '#000', borderRadius: '10px'}}
                        placeholder="Enter password"
                        value={credentials.password}
                        onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                        required
                      />
                    </div>

                    <button 
                      type="submit" 
                      className="btn btn-dark btn-lg w-100 fw-bold"
                      style={{borderRadius: '10px', padding: '15px'}}
                      disabled={loading}
                    >
                      {loading ? (
                        <><i className="fas fa-spinner fa-spin me-2"></i>Logging in...</>
                      ) : (
                        <><i className="fas fa-sign-in-alt me-2"></i>Login to Dashboard</>
                      )}
                    </button>
                  </form>

                  <div className="text-center mt-4">
                    <small className="text-dark">
                      <i className="fas fa-lock me-1"></i>
                      Secure Admin Access Only
                    </small>
                  </div>
                </div>

                {/* Right Side - Quick Access */}
                <div className="col-md-6 p-5" style={{background: '#ffc107', borderRadius: '0 20px 20px 0'}}>
                  <h5 className="fw-bold mb-4 text-dark">
                    <i className="fas fa-bolt text-dark me-2"></i>
                    Quick Access
                  </h5>
                  <p className="text-dark small mb-4">Click to auto-fill credentials</p>

                  <div className="d-grid gap-2">
                    {DEMO_ACCOUNTS.map((account, index) => (
                      <button
                        key={index}
                        className="btn text-start"
                        style={{background: '#fff', border: '2px solid #000', borderRadius: '10px', padding: '15px'}}
                        onClick={() => quickLogin(account.email, account.password)}
                      >
                        <div className="d-flex align-items-center">
                          <i className={`fas fa-${account.icon} fa-lg text-dark me-3`}></i>
                          <div className="flex-grow-1">
                            <div className="fw-bold text-dark">{account.role}</div>
                            <small className="text-dark">{account.email}</small>
                          </div>
                          <i className="fas fa-arrow-right text-dark"></i>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="alert alert-light border border-dark mt-4 mb-0" style={{background: '#fff'}}>
                    <i className="fas fa-exclamation-triangle text-dark me-2"></i>
                    <strong className="text-dark">Demo Credentials</strong>
                    <p className="mb-0 small text-dark mt-2">
                      Test accounts for different roles. Change passwords after first login.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Credentials Table */}
            <div className="card shadow-sm mt-4" style={{background: '#fff', borderRadius: '15px'}}>
              <div className="card-body">
                <h6 className="fw-bold mb-3 text-dark">
                  <i className="fas fa-key text-dark me-2"></i>
                  Admin Credentials Reference
                </h6>
                <div className="table-responsive">
                  <table className="table table-bordered mb-0">
                    <thead style={{borderBottom: '2px solid #000', background: '#ffc107'}}>
                      <tr>
                        <th className="text-dark">Role</th>
                        <th className="text-dark">Email</th>
                        <th className="text-dark">Password</th>
                        <th className="text-dark">Access Level</th>
                      </tr>
                    </thead>
                    <tbody>
                      {DEMO_ACCOUNTS.map((account, index) => (
                        <tr key={index}>
                          <td>
                            <span className={`badge bg-${account.color}`}>
                              <i className={`fas fa-${account.icon} me-1`}></i>
                              {account.role}
                            </span>
                          </td>
                          <td><code className="text-dark" style={{background: '#f8f9fa'}}>{account.email}</code></td>
                          <td><code className="text-dark" style={{background: '#f8f9fa'}}>{account.password}</code></td>
                          <td>
                            <small className="text-dark">
                              {index === 0 ? 'Full Access' : 
                               index === 1 ? 'Manage All' :
                               index === 2 ? 'View & Support' :
                               index === 3 ? 'Orders & Delivery' :
                               index === 4 ? 'Finance Only' :
                               'Risk Management'}
                            </small>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
