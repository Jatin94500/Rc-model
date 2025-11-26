import React, { useState } from 'react';
import axios from 'axios';
import api from '../../utils/api';
import AlertModal from '../components/AlertModal';

const OrderTracking = () => {
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: 'success', message: '' });

  const trackOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await orderAPI.getOne(orderId);
      if (data.success) {
        setOrder(data.data);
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

  const statusSteps = ['confirmed', 'processing', 'shipped', 'delivered'];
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
                  {order.timeline && order.timeline.length > 0 ? (
                    order.timeline.map((event, index) => (
                      <div key={index} className="d-flex align-items-center mb-3">
                        <div className={`rounded-circle bg-${
                          event.status === 'confirmed' ? 'success' :
                          event.status === 'processing' ? 'info' :
                          event.status === 'shipped' ? 'primary' :
                          event.status === 'delivered' ? 'success' :
                          event.status === 'cancelled' ? 'danger' : 'secondary'
                        }`} style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <i className="fas fa-check text-white"></i>
                        </div>
                        <div className="ms-3 flex-grow-1">
                          <h6 className="mb-0 text-capitalize">{event.status}</h6>
                          <p className="mb-1 small">{event.message}</p>
                          <small className="text-muted">
                            {new Date(event.timestamp?.toDate ? event.timestamp.toDate() : event.timestamp).toLocaleString()}
                            {event.automated && <span className="badge bg-secondary ms-2">Auto</span>}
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
                          <h6 className="mb-0 text-capitalize">{status}</h6>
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
                      {order.shipping?.estimatedDelivery && (
                        <p className="text-success"><strong>Expected: {new Date(order.shipping.estimatedDelivery).toLocaleDateString()}</strong></p>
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
