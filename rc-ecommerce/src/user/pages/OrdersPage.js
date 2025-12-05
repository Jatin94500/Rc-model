import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api, { orderAPI } from '../../utils/api';
import { getOrderDisplayId } from '../../utils/idHelper';
import { generateInvoice } from '../../utils/invoiceGenerator';
import AlertModal from '../components/AlertModal';

const orderStatuses = {
  confirmed: { label: 'Confirmed', color: 'success', icon: 'fa-check' },
  pending: { label: 'Pending', color: 'warning', icon: 'fa-clock' },
  processing: { label: 'Processing', color: 'info', icon: 'fa-cog' },
  shipped: { label: 'Shipped', color: 'primary', icon: 'fa-shipping-fast' },
  delivered: { label: 'Delivered', color: 'success', icon: 'fa-check-circle' },
  cancelled: { label: 'Cancelled', color: 'danger', icon: 'fa-times-circle' }
};

const OrdersPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [reordering, setReordering] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [user, navigate]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setOrders([]);
        setLoading(false);
        return;
      }
      const response = await orderAPI.getUserOrders(token);
      console.log('Orders API response:', response);
      
      if (response.success) {
        setOrders(response.data || []);
      } else {
        setOrders([]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      console.error('Error response:', error.response?.data);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReorder = async (orderId) => {
    setReordering(orderId);
    try {
      const response = await orderAPI.reorder(orderId);
      if (response.data.success) {
        setAlert({ show: true, type: 'success', message: 'Order placed successfully!' });
      }
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Failed to reorder' });
    } finally {
      setReordering(null);
    }
  };

  if (!user) return null;

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.status === filter);

  return (
    <>
      <div className="bg-dark text-white py-4">
        <div className="container">
          <h1 className="fw-bold mb-0">
            <i className="fas fa-shopping-bag text-warning me-3"></i>
            My Orders
          </h1>
        </div>
      </div>

      <div className="bg-light py-5" style={{minHeight: '80vh'}}>
        <div className="container">
          <div className="row g-4">
            {/* Sidebar */}
            <div className="col-md-3">
              <div className="card border-0 shadow-sm" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
                <div className="card-body text-center p-4">
                  <div className="bg-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{width: '100px', height: '100px'}}>
                    <i className="fas fa-user fs-1 text-warning"></i>
                  </div>
                  <h5 className="fw-bold mb-1 text-dark">{user.displayName || user.email}</h5>
                  <p className="text-dark small mb-0">{user.email}</p>
                </div>
              </div>

              <div className="card border-0 shadow-sm mt-3">
                <div className="list-group list-group-flush">
                  <Link to="/profile" className="list-group-item list-group-item-action">
                    <i className="fas fa-user me-2 text-warning"></i>My Profile
                  </Link>
                  <Link to="/orders" className="list-group-item list-group-item-action active" style={{backgroundColor: '#ffc107', borderColor: '#ffc107'}}>
                    <i className="fas fa-shopping-bag me-2 text-dark"></i><span className="text-dark fw-bold">My Orders</span>
                  </Link>
                  <Link to="/wishlist" className="list-group-item list-group-item-action">
                    <i className="fas fa-heart me-2 text-warning"></i>Wishlist
                  </Link>
                  <Link to="/notifications" className="list-group-item list-group-item-action">
                    <i className="fas fa-bell me-2 text-warning"></i>Notifications
                  </Link>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="col-md-9">
              <div className="card border-0 shadow-lg">
                <div className="card-body p-4">
                  {/* Filter Buttons */}
                  <div className="d-flex gap-2 mb-4 flex-wrap">
                    <button 
                      className={`btn ${filter === 'all' ? 'btn-warning' : 'btn-outline-warning'} fw-bold`}
                      onClick={() => setFilter('all')}
                    >
                      <i className="fas fa-list me-2"></i>All Orders
                    </button>
                    <button 
                      className={`btn ${filter === 'processing' ? 'btn-info text-white' : 'btn-outline-info'} fw-bold`}
                      onClick={() => setFilter('processing')}
                    >
                      <i className="fas fa-cog me-2"></i>Processing
                    </button>
                    <button 
                      className={`btn ${filter === 'shipped' ? 'btn-primary' : 'btn-outline-primary'} fw-bold`}
                      onClick={() => setFilter('shipped')}
                    >
                      <i className="fas fa-shipping-fast me-2"></i>Shipped
                    </button>
                    <button 
                      className={`btn ${filter === 'delivered' ? 'btn-success' : 'btn-outline-success'} fw-bold`}
                      onClick={() => setFilter('delivered')}
                    >
                      <i className="fas fa-check-circle me-2"></i>Delivered
                    </button>
                  </div>

                  {/* Orders List */}
                  {loading ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-warning" role="status" style={{width: '3rem', height: '3rem'}}></div>
                      <p className="mt-3 text-muted">Loading your orders...</p>
                    </div>
                  ) : filteredOrders.length === 0 ? (
                    <div className="text-center py-5">
                      <div className="mb-4">
                        <i className="fas fa-box-open" style={{fontSize: '5rem', color: '#ffc107'}}></i>
                      </div>
                      <h4 className="fw-bold mb-2">No orders found</h4>
                      <p className="text-muted mb-4">Start shopping to see your orders here!</p>
                      <Link to="/products" className="btn btn-warning btn-lg fw-bold shadow-sm">
                        <i className="fas fa-shopping-cart me-2"></i>Start Shopping
                      </Link>
                    </div>
                  ) : (
                  filteredOrders.map((order) => {
                    const orderId = getOrderDisplayId(order);
                    return (
                    <div key={orderId} className="card border-0 shadow-sm mb-3" style={{transition: 'all 0.3s', border: '2px solid transparent'}} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#ffc107'} onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}>
                      <div className="card-body p-4">
                        <div className="row align-items-center mb-3 pb-3 border-bottom">
                          <div className="col-md-6">
                            <h5 className="fw-bold mb-2 text-dark">Order #{order.orderId || order.id}</h5>
                            <p className="mb-0 text-muted">
                              <i className="fas fa-calendar-alt me-2 text-warning"></i>
                              {new Date(order.createdAt?.toDate ? order.createdAt.toDate() : order.createdAt).toLocaleDateString('en-IN', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                              })}
                            </p>
                          </div>
                          <div className="col-md-6 text-md-end">
                            <span className={`badge bg-${orderStatuses[order.status]?.color || 'secondary'} px-4 py-2 fs-6`}>
                              <i className={`fas ${orderStatuses[order.status]?.icon || 'fa-question'} me-2`}></i>
                              {orderStatuses[order.status]?.label || order.status?.toUpperCase() || 'UNKNOWN'}
                            </span>
                          </div>
                        </div>

                        {/* Order Items */}
                        {order.items && order.items.length > 0 ? order.items.map((item, idx) => (
                          <div key={item.id || `${order.id}-${idx}`} className="d-flex align-items-center mb-3 pb-3 border-bottom">
                            <div className="position-relative">
                              <img 
                                src={item.image || 'https://via.placeholder.com/100'} 
                                alt={item.name} 
                                className="rounded shadow-sm"
                                style={{width: '100px', height: '100px', objectFit: 'cover'}}
                              />
                              <span className="position-absolute top-0 end-0 badge bg-warning text-dark" style={{fontSize: '0.7rem'}}>x{item.quantity}</span>
                            </div>
                            <div className="flex-grow-1 ms-3">
                              <h6 className="mb-1 fw-bold">{item.name}</h6>
                              <p className="text-muted mb-1 small">₹{item.price.toLocaleString()} × {item.quantity}</p>
                            </div>
                            <div className="text-end">
                              <h5 className="text-warning fw-bold mb-0">₹{(item.price * item.quantity).toLocaleString()}</h5>
                            </div>
                          </div>
                        )) : (
                          <div className="alert alert-info mb-3">
                            <i className="fas fa-info-circle me-2"></i>
                            No items found in this order
                          </div>
                        )}

                        {/* Order Summary */}
                        <div className="row mt-3 pt-3 border-top">
                          <div className="col-md-6">
                            <div className="mb-2">
                              <i className="fas fa-wallet text-warning me-2"></i>
                              <strong>Payment:</strong> 
                              <span className="badge bg-secondary ms-2">{order.payment?.method?.toUpperCase()}</span>
                            </div>
                            <div className="mb-2">
                              <i className="fas fa-map-marker-alt text-warning me-2"></i>
                              <strong>Shipping:</strong> {order.shipping?.city}, {order.shipping?.state}
                            </div>
                          </div>
                          <div className="col-md-6 text-md-end">
                            <h4 className="fw-bold text-dark mb-3">
                              Total: <span className="text-warning">₹{order.summary?.total?.toLocaleString()}</span>
                            </h4>
                            <Link 
                              to={`/order/${order.orderId || order.id}`} 
                              className="btn btn-warning btn-sm me-2 fw-bold shadow-sm"
                            >
                              <i className="fas fa-eye me-1"></i>View Details
                            </Link>
                            {(order.status === 'shipped' || order.status === 'delivered') && (
                              <Link 
                                to={`/track/${order.orderId || order.id}`} 
                                className="btn btn-info btn-sm me-2 fw-bold shadow-sm"
                              >
                                <i className="fas fa-truck me-1"></i>Track Order
                              </Link>
                            )}
                            <button 
                              className="btn btn-outline-secondary btn-sm me-2 fw-bold"
                              onClick={async (e) => {
                                e.stopPropagation();
                                try {
                                  const token = await user.getIdToken();
                                  const response = await api.get(`/orders/${order.orderId || order.id}/invoice`, {
                                    headers: { Authorization: `Bearer ${token}` },
                                    responseType: 'blob'
                                  });
                                  const url = window.URL.createObjectURL(new Blob([response.data]));
                                  const link = document.createElement('a');
                                  link.href = url;
                                  link.setAttribute('download', `invoice_${order.orderId || order.id}.pdf`);
                                  document.body.appendChild(link);
                                  link.click();
                                  link.remove();
                                  window.URL.revokeObjectURL(url);
                                  setAlert({ show: true, type: 'success', message: 'Invoice downloaded!' });
                                } catch (error) {
                                  console.error('Invoice error:', error);
                                  setAlert({ show: true, type: 'error', message: 'Failed to download invoice' });
                                }
                              }}
                            >
                              <i className="fas fa-file-invoice me-1"></i>Invoice
                            </button>
                            {order.status === 'delivered' && (
                              <button 
                                className="btn btn-success btn-sm fw-bold shadow-sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleReorder(order.orderId || order.id);
                                }}
                                disabled={reordering === (order.orderId || order.id)}
                              >
                                {reordering === (order.orderId || order.id) ? (
                                  <><span className="spinner-border spinner-border-sm me-1"></span>Reordering...</>
                                ) : (
                                  <><i className="fas fa-redo me-1"></i>Buy Again</>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );})
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      
        <AlertModal 
          show={alert.show}
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({ ...alert, show: false })}
        />
      </div>
    </>
  );
};

export default OrdersPage;
