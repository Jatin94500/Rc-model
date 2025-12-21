import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { orderAPI } from '../../utils/api';
import { getDatabase, ref, onValue } from 'firebase/database';
import MobileHeader from '../components/MobileHeader';

const MobileTrackOrderPage = () => {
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
        setError('Order not found');
        setOrder(null);
      }
    } catch (error) {
      setError('Order not found');
      setOrder(null);
    } finally {
      setLoading(false);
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

  return (
    <div className="min-vh-100" style={{background: '#f8f9fa'}}>
      <MobileHeader title="Track Order" showBack />
      
      <div className="p-3">
        {/* Search Card */}
        <div className="card border-0 shadow-sm mb-3">
          <div className="card-body p-3">
            <div className="text-center mb-3">
              <i className="fas fa-box-open text-warning" style={{fontSize: '48px'}}></i>
              <h6 className="fw-bold mt-2 mb-1">Track Your Order</h6>
              <small className="text-muted">Enter Order ID to track</small>
            </div>
            <form onSubmit={trackOrder}>
              <div className="input-group mb-2">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Order ID"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  required
                />
                <button className="btn btn-warning fw-bold" type="submit" disabled={loading}>
                  {loading ? <span className="spinner-border spinner-border-sm"></span> : 'Track'}
                </button>
              </div>
            </form>
            {error && (
              <div className="alert alert-danger py-2 mb-0">
                <i className="fas fa-exclamation-circle me-1"></i>{error}
              </div>
            )}
          </div>
        </div>

        {/* Order Details */}
        {order && (
          <>
            {/* Order Summary */}
            <div className="card border-0 shadow-sm mb-3">
              <div className="card-body p-3">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h6 className="fw-bold mb-0">#{order.orderId || order.id}</h6>
                    <small className="text-muted">{new Date(order.createdAt).toLocaleDateString()}</small>
                  </div>
                  <span className={`badge bg-${getStatusColor(order.status)}`}>
                    {order.status?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <div className="row g-2 mt-2">
                  <div className="col-6">
                    <small className="text-muted d-block">Payment</small>
                    <strong style={{fontSize: '0.9rem'}}>{order.payment?.method || 'COD'}</strong>
                  </div>
                  <div className="col-6">
                    <small className="text-muted d-block">Total</small>
                    <strong className="text-success" style={{fontSize: '0.9rem'}}>₹{order.summary?.total?.toLocaleString()}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Status Timeline */}
            <div className="card border-0 shadow-sm mb-3">
              <div className="card-body p-3">
                <h6 className="fw-bold mb-3"><i className="fas fa-truck me-2"></i>Order Status</h6>
                {order.statusHistory && order.statusHistory.length > 0 ? (
                  order.statusHistory.map((event, index) => (
                    <div key={index} className="d-flex mb-3 position-relative">
                      <div className={`rounded-circle bg-${getStatusColor(event.status)} d-flex align-items-center justify-content-center`} style={{ width: '40px', height: '40px', minWidth: '40px' }}>
                        <i className="fas fa-check text-white"></i>
                      </div>
                      {index < order.statusHistory.length - 1 && (
                        <div className="position-absolute bg-secondary" style={{ left: '19px', top: '40px', width: '2px', height: 'calc(100% + 12px)' }}></div>
                      )}
                      <div className="ms-3 flex-grow-1">
                        <h6 className="mb-0 fw-bold text-capitalize" style={{fontSize: '0.9rem'}}>{event.status.replace('_', ' ')}</h6>
                        <p className="mb-0 text-muted" style={{fontSize: '0.8rem'}}>{event.note}</p>
                        <small className="text-muted" style={{fontSize: '0.75rem'}}>{new Date(event.timestamp).toLocaleString()}</small>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-muted py-3">
                    <i className="fas fa-clock mb-2" style={{fontSize: '32px'}}></i>
                    <p className="mb-0 small">Updates will appear here</p>
                  </div>
                )}
              </div>
            </div>

            {/* Shipment Info */}
            {order.fulfillment?.trackingNumber && (
              <div className="card border-0 shadow-sm mb-3">
                <div className="card-body p-3">
                  <h6 className="fw-bold mb-2"><i className="fas fa-shipping-fast me-2"></i>Shipment</h6>
                  <p className="mb-1"><strong>Courier:</strong> {order.fulfillment.courier || 'Standard'}</p>
                  <p className="mb-1"><strong>Tracking:</strong> <span className="text-primary">{order.fulfillment.trackingNumber}</span></p>
                  {order.estimatedDelivery && (
                    <p className="mb-0 text-success"><strong>Expected:</strong> {new Date(order.estimatedDelivery).toLocaleDateString()}</p>
                  )}
                </div>
              </div>
            )}

            {/* Items */}
            <div className="card border-0 shadow-sm mb-3">
              <div className="card-body p-3">
                <h6 className="fw-bold mb-3"><i className="fas fa-box me-2"></i>Items ({order.items?.length || 0})</h6>
                {order.items?.map((item, idx) => (
                  <div key={idx} className="d-flex align-items-center mb-2 pb-2 border-bottom">
                    <img src={item.image} alt={item.name} className="rounded" style={{ width: '50px', height: '50px', objectFit: 'cover' }} />
                    <div className="ms-2 flex-grow-1">
                      <h6 className="mb-0" style={{fontSize: '0.85rem'}}>{item.name}</h6>
                      <small className="text-muted">Qty: {item.quantity}</small>
                    </div>
                    <strong style={{fontSize: '0.9rem'}}>₹{(item.price * item.quantity).toLocaleString()}</strong>
                  </div>
                ))}
              </div>
            </div>

            {/* Address */}
            <div className="card border-0 shadow-sm mb-3">
              <div className="card-body p-3">
                <h6 className="fw-bold mb-2"><i className="fas fa-map-marker-alt me-2"></i>Delivery Address</h6>
                <p className="mb-1"><strong>{order.shipping?.name}</strong></p>
                <p className="mb-1 text-muted small">{order.shipping?.address}</p>
                <p className="mb-1 text-muted small">{order.shipping?.city}, {order.shipping?.state} - {order.shipping?.pincode}</p>
                {order.shipping?.phone && <p className="mb-0 small"><i className="fas fa-phone me-1"></i>{order.shipping.phone}</p>}
              </div>
            </div>

            {/* Actions */}
            <div className="card border-0 shadow-sm mb-5">
              <div className="card-body p-3">
                <h6 className="fw-bold mb-3">Need Help?</h6>
                <button className="btn btn-warning w-100 mb-2 fw-bold"><i className="fas fa-download me-2"></i>Download Invoice</button>
                <button className="btn btn-outline-secondary w-100"><i className="fas fa-headset me-2"></i>Contact Support</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MobileTrackOrderPage;
