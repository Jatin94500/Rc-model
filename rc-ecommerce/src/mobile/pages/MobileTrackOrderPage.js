import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../user/context/AuthContext';
import MobileHeader from '../components/MobileHeader';
import OrderQRCode from '../../components/OrderQRCode';
import { getDatabase, ref, onValue } from 'firebase/database';

const MobileTrackOrderPage = () => {
  const { orderId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [trackingId, setTrackingId] = useState(orderId || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (orderId) {
      fetchOrder(orderId);
    }
  }, [orderId]);

  const fetchOrder = async (id) => {
    setLoading(true);
    setError('');
    try {
      const db = getDatabase();
      const { get } = await import('firebase/database');
      const snapshot = await get(ref(db, `orders/${id}`));
      if (snapshot.exists()) {
        const orderData = snapshot.val();
        if (!user || orderData.userId === user.uid) {
          setOrder({ id, ...orderData });
        } else {
          setError('Order not found or access denied');
        }
      } else {
        setError('Order not found');
      }
    } catch (err) {
      setError('Failed to fetch order');
    } finally {
      setLoading(false);
    }
  };

  const handleTrack = () => {
    if (trackingId.trim()) {
      navigate(`/track/${trackingId.trim()}`);
      fetchOrder(trackingId.trim());
    }
  };

  const getStatusStep = (status) => {
    const steps = ['pending', 'processing', 'shipped', 'delivered'];
    return steps.indexOf(status?.toLowerCase()) + 1;
  };

  return (
    <div style={{paddingTop: '60px', minHeight: '100vh', background: '#f8f9fa', paddingBottom: '20px'}}>
      <MobileHeader title="Track Order" showBack />
      
      <div className="px-3 py-3">
        <div className="card shadow-sm mb-3">
          <div className="card-body p-3">
            <h6 className="fw-bold mb-3">Enter Order ID</h6>
            <div className="input-group mb-2">
              <input
                type="text"
                className="form-control"
                placeholder="Order ID or Tracking Number"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
              />
              <button className="btn btn-warning" onClick={handleTrack} disabled={loading}>
                {loading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-search"></i>}
              </button>
            </div>
            {error && <small className="text-danger">{error}</small>}
          </div>
        </div>

        {order && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="card shadow-sm mb-3">
              <div className="card-body p-3">
                <div className="d-flex justify-content-between mb-3">
                  <div>
                    <small className="text-muted d-block">Order ID</small>
                    <span className="fw-bold">{order.orderId || order.id}</span>
                  </div>
                  <div className="text-end">
                    <small className="text-muted d-block">Date</small>
                    <span className="fw-bold">{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>
                <div className={`badge bg-${order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'danger' : 'warning'} mb-3`}>
                  {order.status?.toUpperCase()}
                </div>
              </div>
            </div>

            <div className="card shadow-sm mb-3">
              <div className="card-body p-3">
                <h6 className="fw-bold mb-3">Order Status</h6>
                <div className="position-relative">
                  <div className="d-flex justify-content-between mb-4">
                    {['Placed', 'Processing', 'Shipped', 'Delivered'].map((step, idx) => {
                      const currentStep = getStatusStep(order.status);
                      const isActive = idx < currentStep;
                      const isCurrent = idx === currentStep - 1;
                      return (
                        <div key={idx} className="text-center" style={{flex: 1, position: 'relative'}}>
                          <div className={`rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center ${isActive ? 'bg-success' : 'bg-secondary'}`} style={{width: '40px', height: '40px', zIndex: 2, position: 'relative'}}>
                            <i className={`fas fa-${isActive ? 'check' : 'circle'} text-white`}></i>
                          </div>
                          <small className={`d-block ${isCurrent ? 'fw-bold text-success' : 'text-muted'}`} style={{fontSize: '0.7rem'}}>{step}</small>
                          {idx < 3 && (
                            <div className={`position-absolute ${isActive ? 'bg-success' : 'bg-secondary'}`} style={{top: '20px', left: '50%', width: '100%', height: '2px', zIndex: 1}}></div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="card shadow-sm mb-3">
              <div className="card-body p-3">
                <h6 className="fw-bold mb-2"><i className="fas fa-truck me-2 text-warning"></i>Delivery Address</h6>
                <p className="mb-1 fw-bold">{order.shipping?.name}</p>
                <p className="mb-1 text-muted" style={{fontSize: '0.85rem'}}>{order.shipping?.address}</p>
                <p className="mb-1 text-muted" style={{fontSize: '0.85rem'}}>{order.shipping?.city}, {order.shipping?.state} - {order.shipping?.pincode}</p>
                <p className="mb-0 text-muted" style={{fontSize: '0.85rem'}}><i className="fas fa-phone me-1"></i>{order.shipping?.phone}</p>
              </div>
            </div>

            <div className="card shadow-sm mb-3">
              <div className="card-body p-3">
                <h6 className="fw-bold mb-3">Items ({order.items?.length || 0})</h6>
                {order.items?.map((item, idx) => (
                  <div key={idx} className="d-flex gap-2 mb-2 pb-2 border-bottom">
                    <img src={item.image} alt={item.name} style={{width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px'}} />
                    <div className="flex-grow-1">
                      <p className="mb-0 fw-bold" style={{fontSize: '0.8rem'}}>{item.name}</p>
                      <small className="text-muted">Qty: {item.quantity}</small>
                    </div>
                    <span className="fw-bold text-success">₹{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center">
              <OrderQRCode orderId={order.orderId || order.id} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MobileTrackOrderPage;
