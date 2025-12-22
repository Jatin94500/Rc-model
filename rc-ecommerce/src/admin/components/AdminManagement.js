import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from '../../utils/toast';

const AdminManagement = () => {
  const [admins, setAdmins] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('admins');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ email: '', name: '', role: 'support' });

  const ROLES = {
    super_admin: { label: 'Super Admin', color: 'danger', desc: 'Full system access' },
    admin: { label: 'Admin', color: 'warning', desc: 'Manage users, orders, products' },
    support: { label: 'Support', color: 'info', desc: 'View & assist customers' },
    ops_admin: { label: 'Operations', color: 'primary', desc: 'Manage orders & delivery' },
    finance: { label: 'Finance', color: 'success', desc: 'Handle refunds & payouts' },
    risk_analyst: { label: 'Risk Analyst', color: 'dark', desc: 'Fraud detection & blocking' }
  };

  useEffect(() => {
    fetchAdmins();
    fetchAuditLogs();
  }, []);

  const fetchAdmins = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await api.get('/admins', { headers: { Authorization: `Bearer ${token}` } });
      setAdmins(res.data || []);
    } catch (err) {
      toast.error('Failed to fetch admins');
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await api.get('/admins/audit-logs?limit=50', { headers: { Authorization: `Bearer ${token}` } });
      setAuditLogs(res.data || []);
    } catch (err) {
      console.error('Failed to fetch audit logs');
    }
  };

  const handleCreateAdmin = async () => {
    try {
      const token = localStorage.getItem('token');
      await api.post('/admins', newAdmin, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Admin created successfully');
      setShowAddModal(false);
      setNewAdmin({ email: '', name: '', role: 'support' });
      fetchAdmins();
    } catch (err) {
      toast.error(err.message || 'Failed to create admin');
    }
  };

  const handleRoleChange = async (adminId, newRole) => {
    try {
      const token = localStorage.getItem('token');
      await api.put(`/admins/${adminId}/role`, { role: newRole }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Role updated successfully');
      fetchAdmins();
    } catch (err) {
      toast.error(err.message || 'Failed to update role');
    }
  };

  const handleStatusChange = async (adminId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await api.put(`/admins/${adminId}/status`, { status: newStatus }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('Status updated successfully');
      fetchAdmins();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Admin & Access Control</h2>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <i className="fas fa-user-plus me-2"></i>Add Admin
        </button>
      </div>

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'admins' ? 'active' : ''}`} onClick={() => setActiveTab('admins')}>
            <i className="fas fa-users-cog me-2"></i>Admins ({admins.length})
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'audit' ? 'active' : ''}`} onClick={() => setActiveTab('audit')}>
            <i className="fas fa-history me-2"></i>Audit Logs ({auditLogs.length})
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${activeTab === 'roles' ? 'active' : ''}`} onClick={() => setActiveTab('roles')}>
            <i className="fas fa-shield-alt me-2"></i>Roles & Permissions
          </button>
        </li>
      </ul>

      {activeTab === 'admins' && (
        <div className="card shadow-sm">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Admin</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Last Login</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="6" className="text-center py-4">Loading...</td></tr>
                  ) : admins.map((admin) => (
                    <tr key={admin.id}>
                      <td>
                        <div className="fw-bold">{admin.name}</div>
                        <small className="text-muted">{admin.email}</small>
                      </td>
                      <td>
                        <select 
                          className={`form-select form-select-sm badge bg-${ROLES[admin.role]?.color || 'secondary'}`}
                          value={admin.role}
                          onChange={(e) => handleRoleChange(admin.id, e.target.value)}
                          style={{border: 'none', color: 'white', width: '150px'}}
                        >
                          {Object.keys(ROLES).map(role => (
                            <option key={role} value={role}>{ROLES[role].label}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <select 
                          className={`form-select form-select-sm badge ${admin.status === 'active' ? 'bg-success' : 'bg-danger'}`}
                          value={admin.status}
                          onChange={(e) => handleStatusChange(admin.id, e.target.value)}
                          style={{border: 'none', color: 'white', width: '100px'}}
                        >
                          <option value="active">Active</option>
                          <option value="suspended">Suspended</option>
                        </select>
                      </td>
                      <td>{new Date(admin.createdAt).toLocaleDateString()}</td>
                      <td>{admin.lastLogin ? new Date(admin.lastLogin).toLocaleString() : 'Never'}</td>
                      <td>
                        <button className="btn btn-sm btn-outline-primary">
                          <i className="fas fa-eye"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="card shadow-sm">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Timestamp</th>
                    <th>Admin</th>
                    <th>Action</th>
                    <th>Target</th>
                    <th>Details</th>
                    <th>IP</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td><small>{new Date(log.timestamp).toLocaleString()}</small></td>
                      <td><small>{log.adminEmail}</small></td>
                      <td><span className="badge bg-info">{log.action}</span></td>
                      <td><small>{log.targetId || '-'}</small></td>
                      <td><small>{JSON.stringify(log.details)}</small></td>
                      <td><small>{log.ip}</small></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'roles' && (
        <div className="row">
          {Object.entries(ROLES).map(([key, role]) => (
            <div key={key} className="col-md-4 mb-3">
              <div className="card">
                <div className="card-body">
                  <h5 className={`text-${role.color}`}>
                    <i className="fas fa-shield-alt me-2"></i>{role.label}
                  </h5>
                  <p className="text-muted mb-2">{role.desc}</p>
                  <small className="text-muted">
                    Admins: {admins.filter(a => a.role === key).length}
                  </small>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add New Admin</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input 
                    type="email" 
                    className="form-control" 
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({...newAdmin, email: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={newAdmin.name}
                    onChange={(e) => setNewAdmin({...newAdmin, name: e.target.value})}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Role</label>
                  <select 
                    className="form-select"
                    value={newAdmin.role}
                    onChange={(e) => setNewAdmin({...newAdmin, role: e.target.value})}
                  >
                    {Object.entries(ROLES).map(([key, role]) => (
                      <option key={key} value={key}>{role.label} - {role.desc}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="button" className="btn btn-primary" onClick={handleCreateAdmin}>Create Admin</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManagement;
