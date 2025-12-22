import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { database } from '../../utils/firebase';
import { ref, get } from 'firebase/database';
import api from '../../utils/api';
import toast from '../../utils/toast';

const SetupAdminPage = () => {
  const [hasAdmins, setHasAdmins] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'super_admin'
  });
  const navigate = useNavigate();

  useEffect(() => {
    checkAdmins();
  }, []);

  const checkAdmins = async () => {
    try {
      const snapshot = await get(ref(database, 'admins'));
      if (snapshot.exists()) {
        setHasAdmins(true);
        // Don't redirect, just show message
      }
    } catch (err) {
      console.error('Error checking admins:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);

    try {
      const res = await api.post('/init/create-first-admin', formData);
      
      if (res.data.success) {
        toast.success('Admin account created! Please login.');
        navigate('/admin/login');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to create admin');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{background: '#000'}}>
        <div className="spinner-border text-warning" style={{width: '3rem', height: '3rem'}}></div>
      </div>
    );
  }

  if (hasAdmins) {
    return (
      <div className="min-vh-100 d-flex align-items-center" style={{background: '#000'}}>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-5">
              <div className="card border-0 shadow-lg" style={{background: '#1a1a1a', borderRadius: '20px'}}>
                <div className="card-body p-5 text-center">
                  <i className="fas fa-check-circle" style={{fontSize: '4rem', color: '#ffc107'}}></i>
                  <h2 className="fw-bold text-white mt-4">Setup Complete</h2>
                  <p className="text-warning">Admin accounts already exist</p>
                  <button 
                    className="btn btn-warning btn-lg fw-bold text-dark mt-3"
                    style={{borderRadius: '10px', padding: '15px 40px'}}
                    onClick={() => navigate('/admin/login')}
                  >
                    <i className="fas fa-sign-in-alt me-2"></i>Go to Login
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{background: '#000'}}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-5">
            <div className="card border-0 shadow-lg" style={{background: '#1a1a1a', borderRadius: '20px'}}>
              <div className="card-body p-5">
                <div className="text-center mb-4">
                  <div className="mb-4">
                    <i className="fas fa-shield-alt" style={{fontSize: '4rem', color: '#ffc107'}}></i>
                  </div>
                  <h2 className="fw-bold text-white mb-2">Setup Admin Portal</h2>
                  <p className="text-warning">Wing Hobbies Management System</p>
                  <div className="border-bottom border-warning mx-auto" style={{width: '60px', height: '3px'}}></div>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label text-white fw-bold">
                      <i className="fas fa-user me-2 text-warning"></i>Full Name
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      style={{background: '#2a2a2a', border: '1px solid #ffc107', color: '#fff', borderRadius: '10px'}}
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label text-white fw-bold">
                      <i className="fas fa-envelope me-2 text-warning"></i>Email Address
                    </label>
                    <input
                      type="email"
                      className="form-control form-control-lg"
                      style={{background: '#2a2a2a', border: '1px solid #ffc107', color: '#fff', borderRadius: '10px'}}
                      placeholder="admin@winghobbies.com"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label text-white fw-bold">
                      <i className="fas fa-lock me-2 text-warning"></i>Password
                    </label>
                    <input
                      type="password"
                      className="form-control form-control-lg"
                      style={{background: '#2a2a2a', border: '1px solid #ffc107', color: '#fff', borderRadius: '10px'}}
                      placeholder="Strong password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      required
                      minLength="8"
                    />
                    <small className="text-warning">Minimum 8 characters</small>
                  </div>

                  <div className="mb-4">
                    <label className="form-label text-white fw-bold">
                      <i className="fas fa-crown me-2 text-warning"></i>Role
                    </label>
                    <select
                      className="form-select form-select-lg"
                      style={{background: '#2a2a2a', border: '1px solid #ffc107', color: '#fff', borderRadius: '10px'}}
                      value={formData.role}
                      onChange={(e) => setFormData({...formData, role: e.target.value})}
                    >
                      <option value="super_admin">Super Admin (Full Access)</option>
                      <option value="admin">Admin (Management)</option>
                    </select>
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-warning btn-lg w-100 fw-bold text-dark"
                    style={{borderRadius: '10px', padding: '15px'}}
                    disabled={creating}
                  >
                    {creating ? (
                      <><i className="fas fa-spinner fa-spin me-2"></i>Creating Account...</>
                    ) : (
                      <><i className="fas fa-rocket me-2"></i>Create Admin Account</>
                    )}
                  </button>
                </form>

                <div className="alert alert-dark border border-warning mt-4 mb-0" style={{background: '#2a2a2a'}}>
                  <i className="fas fa-info-circle text-warning me-2"></i>
                  <strong className="text-warning">One-Time Setup</strong>
                  <p className="mb-0 small text-white mt-2">
                    After creating the first admin, you can manage additional admins from the admin panel.
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center mt-4">
              <p className="text-white">
                <i className="fas fa-lock text-warning me-2"></i>
                Secure Admin Portal • Wing Hobbies
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SetupAdminPage;
