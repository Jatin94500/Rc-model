import React, { useState, useEffect } from 'react';
import { usersAPI } from '../../utils/api';
import toast from '../../utils/toast';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({ segment: '', status: '', riskLevel: '', search: '' });
  const [stats, setStats] = useState({ total: 0, vip: 0, regular: 0, new: 0, highRisk: 0 });

  useEffect(() => {
    fetchUsers();
  }, [filters]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await usersAPI.getAll(filters, token);
      setUsers(response.data?.users || []);
      setStats(response.data?.stats || {});
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    const reason = prompt('Reason for status change:');
    if (!reason) return;
    
    try {
      const token = localStorage.getItem('token');
      await usersAPI.updateStatus(userId, { status: newStatus, reason }, token);
      toast.success('User status updated successfully');
      fetchUsers();
    } catch (error) {
      console.error('Error updating user status:', error);
      toast.error(error.message || 'Failed to update user status');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const token = localStorage.getItem('token');
      await usersAPI.updateRole(userId, { role: newRole }, token);
      toast.success('User role updated successfully');
      fetchUsers();
    } catch (error) {
      console.error('Error updating user role:', error);
      toast.error(error.message || 'Failed to update user role');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active': return 'bg-success';
      case 'inactive': return 'bg-secondary';
      case 'suspended': return 'bg-danger';
      case 'blocked': return 'bg-dark';
      default: return 'bg-secondary';
    }
  };

  const getRiskBadgeClass = (level) => {
    switch (level) {
      case 'high': return 'bg-danger';
      case 'medium': return 'bg-warning';
      case 'low': return 'bg-success';
      default: return 'bg-secondary';
    }
  };

  const getSegmentBadgeClass = (segment) => {
    switch (segment) {
      case 'vip': return 'bg-warning text-dark';
      case 'regular': return 'bg-primary';
      case 'new': return 'bg-info';
      default: return 'bg-secondary';
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Customer Management</h2>
        <div className="d-flex gap-2">
          <input 
            type="text"
            className="form-control"
            placeholder="Search users..."
            value={filters.search}
            onChange={(e) => setFilters({...filters, search: e.target.value})}
            style={{width: '200px'}}
          />
          <select 
            className="form-select" 
            value={filters.segment} 
            onChange={(e) => setFilters({...filters, segment: e.target.value})}
            style={{width: 'auto'}}
          >
            <option value="">All Segments</option>
            <option value="vip">VIP</option>
            <option value="regular">Regular</option>
            <option value="new">New</option>
          </select>
          <select 
            className="form-select" 
            value={filters.status} 
            onChange={(e) => setFilters({...filters, status: e.target.value})}
            style={{width: 'auto'}}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
            <option value="blocked">Blocked</option>
          </select>
          <select 
            className="form-select" 
            value={filters.riskLevel} 
            onChange={(e) => setFilters({...filters, riskLevel: e.target.value})}
            style={{width: 'auto'}}
          >
            <option value="">All Risk</option>
            <option value="low">Low Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="high">High Risk</option>
          </select>
          <button className="btn btn-outline-secondary" onClick={fetchUsers}>
            <i className="fas fa-sync-alt"></i>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-2">
          <div className="card text-center">
            <div className="card-body">
              <h3 className="fw-bold text-primary">{stats.total}</h3>
              <small className="text-muted">Total Users</small>
            </div>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card text-center">
            <div className="card-body">
              <h3 className="fw-bold text-warning">{stats.vip}</h3>
              <small className="text-muted">VIP</small>
            </div>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card text-center">
            <div className="card-body">
              <h3 className="fw-bold text-primary">{stats.regular}</h3>
              <small className="text-muted">Regular</small>
            </div>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card text-center">
            <div className="card-body">
              <h3 className="fw-bold text-info">{stats.new}</h3>
              <small className="text-muted">New</small>
            </div>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card text-center">
            <div className="card-body">
              <h3 className="fw-bold text-danger">{stats.highRisk}</h3>
              <small className="text-muted">High Risk</small>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>User</th>
                  <th>Segment</th>
                  <th>Status</th>
                  <th>Risk</th>
                  <th>Orders</th>
                  <th>Spent</th>
                  <th>Return %</th>
                  <th>Last Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="9" className="text-center py-4">Loading users...</td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan="9" className="text-center py-4">No users found</td></tr>
                ) : users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        {user.avatar && (
                          <img src={user.avatar} alt="" className="rounded-circle me-2" width="32" height="32" />
                        )}
                        <div>
                          <div className="fw-bold">{user.name}</div>
                          <small className="text-muted">{user.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getSegmentBadgeClass(user.segment)}`}>
                        {user.segment?.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <select 
                        className={`form-select form-select-sm badge ${getStatusBadgeClass(user.status)}`}
                        value={user.status || 'active'}
                        onChange={(e) => handleStatusChange(user.id, e.target.value)}
                        style={{border: 'none', color: 'white', width: '120px'}}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                        <option value="blocked">Blocked</option>
                      </select>
                    </td>
                    <td>
                      <span className={`badge ${getRiskBadgeClass(user.riskLevel)}`}>
                        {user.riskScore} - {user.riskLevel?.toUpperCase()}
                      </span>
                    </td>
                    <td className="text-center fw-bold">{user.totalOrders || 0}</td>
                    <td className="text-success fw-bold">₹{(user.totalSpent || 0).toLocaleString()}</td>
                    <td className="text-center">
                      <span className={user.returnRate > 30 ? 'text-danger fw-bold' : ''}>
                        {user.returnRate}%
                      </span>
                    </td>
                    <td>
                      {user.lastOrder ? new Date(user.lastOrder).toLocaleDateString() : 'Never'}
                    </td>
                    <td>
                      <div className="btn-group" role="group">
                        <button 
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => {setSelectedUser(user); setShowModal(true);}}
                          title="View Details"
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-warning"
                          onClick={() => {setSelectedUser(user); setShowModal(true);}}
                          title="Edit User"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Pagination */}
        {pagination.total > pagination.limit && (
          <div className="card-footer">
            <div className="d-flex justify-content-between align-items-center">
              <small className="text-muted">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} users
              </small>
              <div className="btn-group">
                <button 
                  className="btn btn-outline-secondary btn-sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setFilters({...filters, page: pagination.page - 1})}
                >
                  Previous
                </button>
                <button 
                  className="btn btn-outline-secondary btn-sm"
                  disabled={pagination.page * pagination.limit >= pagination.total}
                  onClick={() => setFilters({...filters, page: pagination.page + 1})}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {showModal && selectedUser && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">User Details</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6>Basic Information</h6>
                    <p><strong>Name:</strong> {selectedUser.name}</p>
                    <p><strong>Email:</strong> {selectedUser.email}</p>
                    <p><strong>Phone:</strong> {selectedUser.phone || 'Not provided'}</p>
                    <p><strong>Role:</strong> <span className={`badge ${getRoleBadgeClass(selectedUser.role)}`}>{selectedUser.role}</span></p>
                    <p><strong>Status:</strong> <span className={`badge ${getStatusBadgeClass(selectedUser.status)}`}>{selectedUser.status}</span></p>
                  </div>
                  <div className="col-md-6">
                    <h6>Statistics</h6>
                    <p><strong>Total Orders:</strong> {selectedUser.totalOrders || 0}</p>
                    <p><strong>Total Spent:</strong> ₹{(selectedUser.totalSpent || 0).toLocaleString()}</p>
                    <p><strong>Loyalty Points:</strong> {selectedUser.loyaltyPoints || 0}</p>
                    <p><strong>Joined:</strong> {new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                    <p><strong>Last Login:</strong> {selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleDateString() : 'Never'}</p>
                  </div>
                </div>
                {selectedUser.addresses && selectedUser.addresses.length > 0 && (
                  <div className="mt-3">
                    <h6>Addresses</h6>
                    {selectedUser.addresses.map((address, index) => (
                      <div key={index} className="border rounded p-2 mb-2">
                        <strong>{address.name}</strong> - {address.address}, {address.city}
                        {address.isDefault && <span className="badge bg-primary ms-2">Default</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;