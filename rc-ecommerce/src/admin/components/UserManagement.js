import React, { useState, useEffect } from 'react';
import { usersAPI } from '../../utils/api';
import toast from '../../utils/toast';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filters, setFilters] = useState({ role: '', status: '', page: 1, limit: 20 });
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 20 });

  useEffect(() => {
    fetchUsers();
  }, [filters]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await usersAPI.getAll(filters, token);
      setUsers(response.data?.users || []);
      setPagination(response.data?.pagination || { total: 0, page: 1, limit: 20 });
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await usersAPI.updateStatus(userId, { status: newStatus }, token);
      toast.success('User status updated successfully');
      fetchUsers();
    } catch (error) {
      console.error('Error updating user status:', error);
      toast.error('Failed to update user status');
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
      toast.error('Failed to update user role');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'active': return 'bg-success';
      case 'inactive': return 'bg-secondary';
      case 'suspended': return 'bg-danger';
      default: return 'bg-secondary';
    }
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'admin': return 'bg-danger';
      case 'moderator': return 'bg-warning';
      case 'user': return 'bg-primary';
      default: return 'bg-primary';
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">User Management</h2>
        <div className="d-flex gap-2">
          <select 
            className="form-select" 
            value={filters.role} 
            onChange={(e) => setFilters({...filters, role: e.target.value, page: 1})}
            style={{width: 'auto'}}
          >
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
            <option value="moderator">Moderator</option>
          </select>
          <select 
            className="form-select" 
            value={filters.status} 
            onChange={(e) => setFilters({...filters, status: e.target.value, page: 1})}
            style={{width: 'auto'}}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
          <button className="btn btn-outline-secondary" onClick={fetchUsers}>
            <i className="fas fa-sync-alt"></i>
          </button>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Orders</th>
                  <th>Spent</th>
                  <th>Joined</th>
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
                    <td className="fw-bold">#{user.id?.slice(-6) || 'N/A'}</td>
                    <td>
                      <div className="d-flex align-items-center">
                        {user.avatar && (
                          <img src={user.avatar} alt="" className="rounded-circle me-2" width="32" height="32" />
                        )}
                        <div>
                          <div className="fw-bold">{user.name || 'N/A'}</div>
                          {user.phone && <small className="text-muted">{user.phone}</small>}
                        </div>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <select 
                        className={`form-select form-select-sm badge ${getRoleBadgeClass(user.role)}`}
                        value={user.role || 'user'}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        style={{border: 'none', color: 'white'}}
                      >
                        <option value="user">User</option>
                        <option value="moderator">Moderator</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>
                      <select 
                        className={`form-select form-select-sm badge ${getStatusBadgeClass(user.status)}`}
                        value={user.status || 'active'}
                        onChange={(e) => handleStatusChange(user.id, e.target.value)}
                        style={{border: 'none', color: 'white'}}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </td>
                    <td className="text-center">{user.totalOrders || 0}</td>
                    <td className="text-success fw-bold">₹{(user.totalSpent || 0).toLocaleString()}</td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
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