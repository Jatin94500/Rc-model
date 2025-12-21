import React, { useState, useEffect } from 'react';
import { orderAPI } from '../../utils/api';
import { useAuth } from '../../user/context/AuthContext';
import AlertModal from '../../user/components/AlertModal';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [viewOrder, setViewOrder] = useState(null);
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
      setOrders(response.data || []);
    } catch (error) {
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

  const handleBulkStatusUpdate = async (newStatus) => {
    if (selectedOrders.length === 0) return;
    try {
      const adminToken = localStorage.getItem('adminToken');
      await Promise.all(selectedOrders.map(orderId => 
        orderAPI.updateStatus(orderId, { status: newStatus }, adminToken)
      ));
      setAlert({ show: true, type: 'success', message: `${selectedOrders.length} orders updated!` });
      setSelectedOrders([]);
      fetchOrders();
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Failed to update orders' });
    }
  };

  const exportOrders = () => {
    const csv = [
      ['Order ID', 'Customer', 'Email', 'Phone', 'Items', 'Total', 'Payment', 'Status', 'Date'],
      ...filteredOrders.map(o => [
        o.orderId || o.id?.slice(-6),
        o.shipping?.name || o.userName,
        o.shipping?.email || o.userEmail,
        o.shipping?.phone || '',
        o.items?.length || 0,
        o.summary?.total || o.total,
        o.payment?.method,
        o.status,
        new Date(o.createdAt).toLocaleDateString()
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const printInvoice = (order) => {
    const printWindow = window.open('', '', 'width=800,height=600');
    printWindow.document.write(`
      <html><head><title>Invoice #${order.orderId}</title>
      <style>body{font-family:Arial;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px;text-align:left}</style>
      </head><body>
      <h2>Invoice #${order.orderId}</h2>
      <p><strong>Customer:</strong> ${order.shipping?.name}</p>
      <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
      <table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
      ${order.items?.map(item => `<tr><td>${item.name}</td><td>${item.quantity}</td><td>₹${item.price}</td><td>₹${item.price * item.quantity}</td></tr>`).join('')}
      </table>
      <h3>Total: ₹${order.summary?.total || order.total}</h3>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const getStatusBadge = (status) => {
    const colors = { 
      'pending': 'warning', 'confirmed': 'success', 'processing': 'info', 
      'shipped': 'primary', 'out_for_delivery': 'primary', 'delivered': 'success', 'cancelled': 'danger' 
    };
    return colors[status] || 'secondary';
  };

  const getOrderStats = () => {
    const total = orders.length;
    const pending = orders.filter(o => o.status === 'pending').length;
    const processing = orders.filter(o => ['confirmed', 'processing', 'shipped', 'out_for_delivery'].includes(o.status)).length;
    const delivered = orders.filter(o => o.status === 'delivered').length;
    const cancelled = orders.filter(o => o.status === 'cancelled').length;
    const revenue = orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + (o.summary?.total || o.total || 0), 0);
    return { total, pending, processing, delivered, cancelled, revenue };
  };

  const filterByDate = (order) => {
    if (dateFilter === 'all') return true;
    const orderDate = new Date(order.createdAt);
    const today = new Date();
    if (dateFilter === 'today') return orderDate.toDateString() === today.toDateString();
    if (dateFilter === 'week') return (today - orderDate) / (1000 * 60 * 60 * 24) <= 7;
    if (dateFilter === 'month') return orderDate.getMonth() === today.getMonth() && orderDate.getFullYear() === today.getFullYear();
    return true;
  };

  const filteredOrders = orders.filter(order => {
    const matchStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchSearch = !searchQuery || 
      order.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.userEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.shipping?.phone?.includes(searchQuery);
    const matchDate = filterByDate(order);
    return matchStatus && matchSearch && matchDate;
  });

  const stats = getOrderStats();

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">Order Management</h2>
        <div>
          <button className="btn btn-success me-2" onClick={exportOrders}>
            <i className="fas fa-download me-2"></i>Export CSV
          </button>
          {selectedOrders.length > 0 && (
            <div className="btn-group">
              <button className="btn btn-primary dropdown-toggle" data-bs-toggle="dropdown">
                Bulk Actions ({selectedOrders.length})
              </button>
              <ul className="dropdown-menu">
                <li><a className="dropdown-item" onClick={() => handleBulkStatusUpdate('confirmed')}>Mark Confirmed</a></li>
                <li><a className="dropdown-item" onClick={() => handleBulkStatusUpdate('shipped')}>Mark Shipped</a></li>
                <li><a className="dropdown-item" onClick={() => handleBulkStatusUpdate('delivered')}>Mark Delivered</a></li>
                <li><hr className="dropdown-divider" /></li>
                <li><a className="dropdown-item text-danger" onClick={() => handleBulkStatusUpdate('cancelled')}>Cancel Orders</a></li>
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-2">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h3 className="fw-bold text-primary">{stats.total}</h3>
              <small className="text-muted">Total Orders</small>
            </div>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h3 className="fw-bold text-warning">{stats.pending}</h3>
              <small className="text-muted">Pending</small>
            </div>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h3 className="fw-bold text-info">{stats.processing}</h3>
              <small className="text-muted">Processing</small>
            </div>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h3 className="fw-bold text-success">{stats.delivered}</h3>
              <small className="text-muted">Delivered</small>
            </div>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h3 className="fw-bold text-danger">{stats.cancelled}</h3>
              <small className="text-muted">Cancelled</small>
            </div>
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm text-center">
            <div className="card-body">
              <h3 className="fw-bold text-success">₹{(stats.revenue/1000).toFixed(0)}K</h3>
              <small className="text-muted">Revenue</small>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <input 
                type="text" 
                className="form-control" 
                placeholder="🔍 Search Order ID, Name, Email, Phone..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="col-md-3">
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
            <div className="col-md-3">
              <select className="form-select" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">This Month</option>
              </select>
            </div>
            <div className="col-md-2">
              <button className="btn btn-outline-secondary w-100" onClick={() => {setStatusFilter('all'); setSearchQuery(''); setDateFilter('all');}}>
                <i className="fas fa-redo"></i> Reset
              </button>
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
                  <th>
                    <input type="checkbox" onChange={(e) => setSelectedOrders(e.target.checked ? filteredOrders.map(o => o.id || o._id) : [])} />
                  </th>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Contact</th>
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
                  <tr><td colSpan="10" className="text-center py-4"><div className="spinner-border text-warning"></div></td></tr>
                ) : filteredOrders.length === 0 ? (
                  <tr><td colSpan="10" className="text-center py-4">No orders found</td></tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id || order._id}>
                      <td>
                        <input 
                          type="checkbox" 
                          checked={selectedOrders.includes(order.id || order._id)}
                          onChange={(e) => setSelectedOrders(e.target.checked ? [...selectedOrders, order.id || order._id] : selectedOrders.filter(id => id !== (order.id || order._id)))}
                        />
                      </td>
                      <td className="fw-bold text-primary">#{order.orderId || order.id?.slice(-6) || order._id?.slice(-6)}</td>
                      <td>
                        <div className="fw-semibold">{order.shipping?.name || order.userName || 'Unknown'}</div>
                        <small className="text-muted">{order.shipping?.email || order.userEmail || 'No email'}</small>
                      </td>
                      <td><small>{order.shipping?.phone || 'N/A'}</small></td>
                      <td><span className="badge bg-secondary">{order.items?.length || 0}</span></td>
                      <td className="fw-bold text-success">₹{(order.summary?.total || order.total || 0).toLocaleString()}</td>
                      <td>
                        <span className={`badge bg-${order.payment?.razorpayPaymentId ? 'success' : (order.payment?.method === 'cod' ? 'warning' : 'secondary')}`}>
                          {order.payment?.method === 'cod' ? 'COD' : (order.payment?.razorpayPaymentId ? 'PAID' : 'PENDING')}
                        </span>
                      </td>
                      <td><small>{new Date(order.createdAt).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'})}</small></td>
                      <td>
                        <select 
                          className={`form-select form-select-sm bg-${getStatusBadge(order.status)} text-white`}
                          value={order.status || 'pending'}
                          onChange={(e) => handleStatusUpdate(order, e.target.value)}
                          style={{ width: '140px', border: 'none', fontSize: '11px' }}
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
                        <div className="btn-group btn-group-sm">
                          <button className="btn btn-outline-primary" onClick={() => setViewOrder(order)} title="View Details">
                            <i className="fas fa-eye"></i>
                          </button>
                          <button className="btn btn-outline-success" onClick={() => printInvoice(order)} title="Print Invoice">
                            <i className="fas fa-print"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {viewOrder && (
        <div className="modal show d-block" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Order Details #{viewOrder.orderId}</h5>
                <button className="btn-close" onClick={() => setViewOrder(null)}></button>
              </div>
              <div className="modal-body">
                <div className="row mb-3">
                  <div className="col-md-6">
                    <h6 className="fw-bold">Customer Info</h6>
                    <p className="mb-1"><strong>Name:</strong> {viewOrder.shipping?.name}</p>
                    <p className="mb-1"><strong>Email:</strong> {viewOrder.shipping?.email}</p>
                    <p className="mb-1"><strong>Phone:</strong> {viewOrder.shipping?.phone}</p>
                  </div>
                  <div className="col-md-6">
                    <h6 className="fw-bold">Shipping Address</h6>
                    <p className="mb-0">{viewOrder.shipping?.address}, {viewOrder.shipping?.city}, {viewOrder.shipping?.state} - {viewOrder.shipping?.pincode}</p>
                  </div>
                </div>
                <h6 className="fw-bold">Order Items</h6>
                <table className="table table-sm">
                  <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
                  <tbody>
                    {viewOrder.items?.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>₹{item.price}</td>
                        <td>₹{item.price * item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="text-end">
                  <h5 className="fw-bold">Total: ₹{viewOrder.summary?.total || viewOrder.total}</h5>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <AlertModal show={alert.show} type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, show: false })} />
    </div>
  );
};

export default OrderManagement;
