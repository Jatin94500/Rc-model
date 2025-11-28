import React, { useState, useEffect } from 'react';
import { orderAPI } from '../../utils/api';
import AlertModal from '../components/AlertModal';
import { getDatabase, ref, onValue } from 'firebase/database';

const OrderTracking = () => {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: 'success', message: '' });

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
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await orderAPI.getById(orderId, token);
      if (response.success) {
        setOrder(response.data);
      } else {
        setAlert({ show: true, type: 'error', message: 'Order not found' });
        setOrder(null);
      }
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Order not found or access denied' });
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
  const currentStep = order ? statusSteps.indexOf(order.status) : -1;

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4 text-center">Track Your Order</h2>
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <form onSubmit={trackOrder}>
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Order ID"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    required
                  />
                  <button className="btn btn-warning" type="submit" disabled={loading}>
                    {loading ? 'Tracking...' : 'Track'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {order && (
        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5 className="fw-bold mb-0">Order #{order.orderId || order.id}</h5>
                  {order.priority && order.priority !== 'normal' && (
                    <span className={`badge bg-${order.priority === 'high' ? 'danger' : 'warning'}`}>
                      {order.priority.toUpperCase()} PRIORITY
                    </span>
                  )}
                </div>
                
                {order.fulfillment?.trackingNumber && (
                  <div className="alert alert-info mb-4">
                    <i className="fas fa-shipping-fast me-2"></i>
                    <strong>Tracking Number:</strong> {order.fulfillment.trackingNumber}
                  </div>
                )}
                
                <div className="mb-4">
                  {order.statusHistory && order.statusHistory.length > 0 ? (
                    order.statusHistory.map((event, index) => (
                      <div key={index} className="d-flex align-items-center mb-3">
                        <div className={`rounded-circle bg-${
                          event.status === 'delivered' ? 'success' :
                          event.status === 'shipped' || event.status === 'out_for_delivery' ? 'primary' :
                          event.status === 'processing' ? 'info' :
                          event.status === 'confirmed' ? 'success' :
                          event.status === 'cancelled' ? 'danger' : 'warning'
                        }`} style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <i className="fas fa-check text-white"></i>
                        </div>
                        <div className="ms-3 flex-grow-1">
                          <h6 className="mb-0 text-capitalize">{event.status.replace('_', ' ')}</h6>
                          <p className="mb-1 small">{event.note}</p>
                          <small className="text-muted">
                            {new Date(event.timestamp).toLocaleString()}
                          </small>
                        </div>
                      </div>
                    ))
                  ) : (
                    statusSteps.map((status, index) => (
                      <div key={status} className="d-flex align-items-center mb-3">
                        <div className={`rounded-circle ${index <= currentStep ? 'bg-warning' : 'bg-secondary'}`} style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <i className={`fas ${index <= currentStep ? 'fa-check' : 'fa-circle'} ${index <= currentStep ? 'text-dark' : 'text-white'}`}></i>
                        </div>
                        <div className="ms-3 flex-grow-1">
                          <h6 className="mb-0 text-capitalize">{status.replace('_', ' ')}</h6>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="border-top pt-3">
                  <div className="row">
                    <div className="col-md-6">
                      <p><strong>Shipping Address:</strong></p>
                      <p className="text-muted">{order.shipping?.name}<br/>
                      {order.shipping?.address}<br/>
                      {order.shipping?.city}, {order.shipping?.state} - {order.shipping?.pincode}</p>
                    </div>
                    <div className="col-md-6">
                      <p><strong>Order Summary:</strong></p>
                      <p className="text-muted">Items: {order.items?.length || 0}</p>
                      <p><strong>Total: ₹{order.summary?.total?.toLocaleString()}</strong></p>
                      {order.estimatedDelivery && (
                        <p className="text-success"><strong>Expected: {new Date(order.estimatedDelivery).toLocaleDateString()}</strong></p>
                      )}
                      {order.trackingNumber && (
                        <p className="text-muted"><strong>Tracking: {order.trackingNumber}</strong></p>
                      )}
                    </div>
                  </div>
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

export default OrderTracking;
