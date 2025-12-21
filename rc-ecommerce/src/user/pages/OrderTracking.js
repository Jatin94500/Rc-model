import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { orderAPI } from '../../utils/api';
import { getDatabase, ref, onValue } from 'firebase/database';
import { FiPackage, FiTruck, FiCheckCircle, FiClock, FiMapPin, FiPhone, FiMail, FiDownload, FiAlertCircle } from 'react-icons/fi';

const OrderTracking = () => {
  const { orderId: urlOrderId } = useParams();
  const [orderId, setOrderId] = useState(urlOrderId || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (urlOrderId) {
      trackOrder({ preventDefault: () => {} });
    }
  }, [urlOrderId]);

  useEffect(() => {
    if (!order) return;
    const db = getDatabase();
    const orderRef = ref(db, `orders/${order.id}`);
    const unsubscribe = onValue(orderRef, (snapshot) => {
      if (snapshot.exists()) {
        setOrder({ id: order.id, ...snapshot.val() });
      }
    });
    return () => unsubscribe();
  }, [order?.id]);

  const trackOrder = async (e) => {
    e.preventDefault();
    if (!orderId.trim()) return;
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await orderAPI.getById(orderId, token);
      if (response.success) {
        setOrder(response.data);
      } else {
        setError('Order not found. Please check your Order ID.');
        setOrder(null);
      }
    } catch (error) {
      setError('Order not found or access denied. Please verify your Order ID.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'delivered': return <FiCheckCircle className="text-success" />;
      case 'shipped': case 'out_for_delivery': return <FiTruck className="text-primary" />;
      case 'processing': return <FiPackage className="text-info" />;
      case 'confirmed': return <FiCheckCircle className="text-success" />;
      default: return <FiClock className="text-warning" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'delivered': return 'success';
      case 'shipped': case 'out_for_delivery': return 'primary';
      case 'processing': return 'info';
      case 'confirmed': return 'success';
      case 'cancelled': return 'danger';
      default: return 'warning';
    }
  };

  const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
  const currentStep = order ? statusSteps.indexOf(order.status) : -1;

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container">
        {/* Search Section */}
        <div className="row justify-content-center mb-4">
          <div className="col-lg-6 col-md-8">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4 text-center">
                <FiPackage className="text-warning mb-3" size={48} />
                <h3 className="fw-bold mb-2">Track Your Order</h3>
                <p className="text-muted mb-4">Enter your Order ID to see the latest status of your purchase</p>
                <form onSubmit={trackOrder}>
                  <div className="input-group input-group-lg mb-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter Order ID (e.g. ORD123456)"
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value)}
                      required
                    />
                    <button className="btn btn-warning fw-bold px-4" type="submit" disabled={loading}>
                      {loading ? <><span className="spinner-border spinner-border-sm me-2"></span>Tracking...</> : 'Track Order'}
                    </button>
                  </div>
                </form>
                {error && (
                  <div className="alert alert-danger d-flex align-items-center">
                    <FiAlertCircle className="me-2" />
                    {error}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Order Details */}
        {order && (
          <div className="row">
            <div className="col-lg-8 mb-4">
              {/* Order Summary Card */}
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="fw-bold mb-1">Order #{order.orderId || order.id}</h5>
                      <p className="text-muted mb-0"><FiClock className="me-1" size={14} />{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`badge bg-${getStatusColor(order.status)} fs-6 px-3 py-2`}>
                      {order.status?.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <div className="row g-3">
                    <div className="col-6">
                      <small className="text-muted d-block">Payment Method</small>
                      <strong>{order.payment?.method || 'COD'}</strong>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Total Amount</small>
                      <strong className="text-success">₹{order.summary?.total?.toLocaleString()}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Tracker */}
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                  <h6 className="fw-bold mb-4"><FiTruck className="me-2" />Order Status</h6>
                  <div className="position-relative">
                    {order.statusHistory && order.statusHistory.length > 0 ? (
                      order.statusHistory.map((event, index) => (
                        <div key={index} className="d-flex mb-4 position-relative">
                          <div className={`rounded-circle bg-${getStatusColor(event.status)} d-flex align-items-center justify-content-center`} style={{ width: '48px', height: '48px', minWidth: '48px', zIndex: 1 }}>
                            {getStatusIcon(event.status)}
                          </div>
                          {index < order.statusHistory.length - 1 && (
                            <div className="position-absolute bg-secondary" style={{ left: '23px', top: '48px', width: '2px', height: 'calc(100% + 16px)' }}></div>
                          )}
                          <div className="ms-3 flex-grow-1">
                            <h6 className="mb-1 fw-bold text-capitalize">{event.status.replace('_', ' ')}</h6>
                            <p className="mb-1 text-muted small">{event.note}</p>
                            <small className="text-muted">{new Date(event.timestamp).toLocaleString()}</small>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-muted py-3">
                        <FiClock size={32} className="mb-2" />
                        <p>Status updates will appear here</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Ordered Items */}
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  <h6 className="fw-bold mb-3"><FiPackage className="me-2" />Ordered Items ({order.items?.length || 0})</h6>
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="d-flex align-items-center border-bottom pb-3 mb-3">
                      <img src={item.image} alt={item.name} className="rounded" style={{ width: '60px', height: '60px', objectFit: 'cover' }} />
                      <div className="ms-3 flex-grow-1">
                        <h6 className="mb-1">{item.name}</h6>
                        <small className="text-muted">Qty: {item.quantity}</small>
                      </div>
                      <strong>₹{(item.price * item.quantity).toLocaleString()}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="col-lg-4">
              {/* Delivery Info */}
              {order.fulfillment?.trackingNumber && (
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-body p-4">
                    <h6 className="fw-bold mb-3"><FiTruck className="me-2" />Shipment Details</h6>
                    <p className="mb-2"><strong>Courier:</strong> {order.fulfillment.courier || 'Standard'}</p>
                    <p className="mb-2"><strong>Tracking:</strong> <span className="text-primary">{order.fulfillment.trackingNumber}</span></p>
                    {order.estimatedDelivery && (
                      <p className="mb-0 text-success"><strong>Expected:</strong> {new Date(order.estimatedDelivery).toLocaleDateString()}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Delivery Address */}
              <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">
                  <h6 className="fw-bold mb-3"><FiMapPin className="me-2" />Delivery Address</h6>
                  <p className="mb-1"><strong>{order.shipping?.name}</strong></p>
                  <p className="mb-1 text-muted">{order.shipping?.address}</p>
                  <p className="mb-1 text-muted">{order.shipping?.city}, {order.shipping?.state}</p>
                  <p className="mb-2 text-muted">{order.shipping?.pincode}</p>
                  {order.shipping?.phone && <p className="mb-0"><FiPhone size={14} className="me-1" />{order.shipping.phone}</p>}
                </div>
              </div>

              {/* Actions */}
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  <h6 className="fw-bold mb-3">Need Help?</h6>
                  <button className="btn btn-outline-warning w-100 mb-2"><FiDownload className="me-2" />Download Invoice</button>
                  <button className="btn btn-outline-secondary w-100 mb-2"><FiMail className="me-2" />Contact Support</button>
                  <a href="/faq" className="btn btn-link w-100 text-decoration-none">View FAQs</a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderTracking;
