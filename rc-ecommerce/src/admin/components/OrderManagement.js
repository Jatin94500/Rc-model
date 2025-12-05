import React, { useState, useEffect } from 'react';
import { orderAPI } from '../../utils/api';
import { useAuth } from '../../user/context/AuthContext';
import AlertModal from '../../user/components/AlertModal';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [alert, setAlert] = useState({ show: false, type: 'success', message: '' });
  const { token } = useAuth();

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const fetchOrders = async () => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        setAlert({ show: true, type: 'error', message: 'Please login to view orders' });
        setLoading(false);
        return;
      }
      const response = await orderAPI.getAll({}, adminToken);
      console.log('Orders data:', response.data);
      setOrders(response.data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setAlert({ show: true, type: 'error', message: 'Failed to fetch orders' });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (order, newStatus) => {
    try {
      const adminToken = localStorage.getItem('adminToken');
      const orderId = order.id || order._id;
      const note = `Status updated to ${newStatus.replace('_', ' ')}`;
      await orderAPI.updateStatus(orderId, { status: newStatus, note }, adminToken);
      setAlert({ show: true, type: 'success', message: 'Order status updated!' });
      fetchOrders();
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Failed to update order status' });
    }
  };

  const getStatusBadge = (status) => {
    const colors = { 
      'pending': 'warning', 
      'confirmed': 'success',
      'processing': 'info', 
      'shipped': 'primary', 
      'out_for_delivery': 'primary',
      'delivered': 'success', 
      'cancelled': 'danger' 
    };
    return colors[status] || 'secondary';
  };

  const filteredOrders = orders.filter(order => {
    const matchStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchSearch = !searchQuery || 
      order.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.userEmail?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Order Management</h2>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-6">
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search by Order ID, Name, Email..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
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
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="8" className="text-center py-4">Loading orders...</td></tr>
                ) : filteredOrders.length === 0 ? (
                  <tr><td colSpan="8" className="text-center py-4">No orders found</td></tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id || order._id}>
                      <td className="fw-bold">#{order.orderId || order.id?.slice(-6) || order._id?.slice(-6)}</td>
                      <td>
                        <div>{order.shipping?.name || order.userName || 'Unknown'}</div>
                        <small className="text-muted">{order.shipping?.email || order.userEmail || 'No email'}</small>
                      </td>
                      <td>{order.items?.length || 0} items</td>
                      <td className="fw-bold text-success">₹{(order.summary?.total || order.total || 0).toLocaleString()}</td>
                      <td>
                        <div>
                          <span className={`badge bg-${order.payment?.razorpayPaymentId ? 'success' : (order.payment?.method === 'cod' ? 'warning' : 'secondary')}`}>
                            {order.payment?.method === 'cod' ? 'COD' : (order.payment?.razorpayPaymentId ? 'PAID' : 'PENDING')}
                          </span>
                          {order.payment?.razorpayPaymentId && (
                            <div><small className="text-muted" style={{fontSize: '10px'}}>{order.payment.razorpayPaymentId.slice(-8)}</small></div>
                          )}
                        </div>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}</td>
                      <td>
                        <select 
                          className={`form-select form-select-sm bg-${getStatusBadge(order.status)} text-white`}
                          value={order.status || 'pending'}
                          onChange={(e) => handleStatusUpdate(order, e.target.value)}
                          style={{ width: 'auto', border: 'none', fontSize: '12px' }}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="out_for_delivery">Out for Delivery</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>
                        <button className="btn btn-sm btn-outline-primary">
                          <i className="fas fa-eye"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <AlertModal show={alert.show} type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, show: false })} />
    </div>
  );
};

export default OrderManagement;
