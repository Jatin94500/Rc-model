import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../utils/api';

const OrderSuccessPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await api.get(`/orders/${orderId}`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.data.success) {
          setOrder(res.data.data);
          fetchSuggestions(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching order:', err);
      } finally {
        setLoading(false);
      }
    };
    if (orderId) fetchOrder();
  }, [orderId]);

  const fetchSuggestions = async (orderData) => {
    try {
      const { getDatabase, ref, onValue } = await import('firebase/database');
      const db = getDatabase();
      onValue(ref(db, 'products'), (snapshot) => {
        const data = snapshot.val() || {};
        const allProducts = Object.keys(data).map(id => ({ id, _id: id, ...data[id] }));
        const orderCategories = orderData.items?.map(item => item.category || 'general') || [];
        const relatedProducts = allProducts.filter(p => orderCategories.includes(p.category) && p.stock > 0).slice(0, 4);
        if (relatedProducts.length < 4) {
          const randomProducts = allProducts.filter(p => p.stock > 0 && !relatedProducts.find(r => r.id === p.id)).sort(() => 0.5 - Math.random()).slice(0, 4 - relatedProducts.length);
          setSuggestions([...relatedProducts, ...randomProducts]);
        } else {
          setSuggestions(relatedProducts);
        }
      }, { onlyOnce: true });
    } catch (err) {
      console.error('Error fetching suggestions:', err);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status"></div>
      </div>
    );
  }

  return (
    <div style={{background: '#f8f9fa', minHeight: '100vh', paddingTop: '40px', paddingBottom: '60px'}}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            {/* Success Header */}
            <div className="text-center mb-4">
              <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{width: '80px', height: '80px', background: '#d4edda', animation: 'scaleIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)'}}>
                <i className="fas fa-check" style={{fontSize: '40px', color: '#28a745'}}></i>
              </div>
              <h2 className="fw-bold mb-2" style={{color: '#001f3f'}}>Order Placed Successfully!</h2>
              <p className="text-muted mb-0">Thank you for shopping with WingHobbies. Your RC parts are being processed.</p>
            </div>

            {order && (
              <>
                {/* Order Summary Card */}
                <div className="card border-0 shadow-sm mb-3" style={{borderRadius: '12px'}}>
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <small className="text-muted d-block">Order ID</small>
                        <span className="fw-bold" style={{color: '#001f3f'}}>{order.orderId || order.id}</span>
                      </div>
                      <div className="text-end">
                        <small className="text-muted d-block">Order Date</small>
                        <span className="fw-bold" style={{color: '#001f3f'}}>{new Date(order.createdAt).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'})}</span>
                      </div>
                    </div>
                    <div className="d-flex align-items-center justify-content-between p-3 rounded" style={{background: '#e8f5e9'}}>
                      <span className="fw-bold" style={{color: '#28a745'}}><i className="fas fa-check-circle me-2"></i>Payment Status</span>
                      <span className="badge" style={{background: '#28a745', fontSize: '14px', padding: '6px 12px'}}>{order.payment?.method === 'cod' ? 'COD' : 'PAID'}</span>
                    </div>
                  </div>
                </div>

                {/* Products List */}
                <div className="card border-0 shadow-sm mb-3" style={{borderRadius: '12px'}}>
                  <div className="card-body p-4">
                    <h6 className="fw-bold mb-3" style={{color: '#001f3f'}}>Order Items ({order.items?.length || 0})</h6>
                    {order.items?.map((item, idx) => (
                      <div key={idx}>
                        <div className="d-flex gap-3 py-3">
                          <img src={item.image} alt={item.name} style={{width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #e0e0e0'}} />
                          <div className="flex-grow-1">
                            <p className="mb-1 fw-bold" style={{fontSize: '14px', color: '#001f3f'}}>{item.name}</p>
                            <p className="mb-1 text-muted" style={{fontSize: '12px'}}>Qty: {item.quantity}</p>
                          </div>
                          <div className="text-end">
                            <p className="mb-0 fw-bold" style={{color: '#1e90ff'}}>₹{(item.price * item.quantity).toLocaleString()}</p>
                          </div>
                        </div>
                        {idx < order.items.length - 1 && <hr className="my-0" style={{borderColor: '#e0e0e0'}} />}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tracking Progress */}
                <div className="card border-0 shadow-sm mb-3" style={{borderRadius: '12px'}}>
                  <div className="card-body p-4">
                    <h6 className="fw-bold mb-4" style={{color: '#001f3f'}}>Order Status</h6>
                    <div className="d-flex align-items-center justify-content-between position-relative" style={{paddingBottom: '10px'}}>
                      <div style={{position: 'absolute', top: '15px', left: '0', right: '0', height: '2px', background: '#e0e0e0', zIndex: 0}}></div>
                      {['Order Placed', 'Packed', 'Shipped', 'Delivered'].map((step, idx) => (
                        <div key={idx} className="text-center position-relative" style={{flex: 1, zIndex: 1}}>
                          <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2" style={{width: '32px', height: '32px', background: idx === 0 ? '#28a745' : '#e0e0e0'}}>
                            <i className={`fas fa-${idx === 0 ? 'check' : 'circle'}`} style={{fontSize: '12px', color: idx === 0 ? '#fff' : '#999'}}></i>
                          </div>
                          <p className="mb-0" style={{fontSize: '11px', color: idx === 0 ? '#28a745' : '#999', fontWeight: idx === 0 ? 'bold' : 'normal'}}>{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Shipping Info */}
                <div className="card border-0 shadow-sm mb-3" style={{borderRadius: '12px'}}>
                  <div className="card-body p-4">
                    <h6 className="fw-bold mb-3" style={{color: '#001f3f'}}><i className="fas fa-truck me-2" style={{color: '#1e90ff'}}></i>Delivery Information</h6>
                    <p className="mb-1 fw-bold" style={{color: '#001f3f'}}>{order.shipping?.name}</p>
                    <p className="mb-1 text-muted" style={{fontSize: '14px'}}>{order.shipping?.address}</p>
                    <p className="mb-2 text-muted" style={{fontSize: '14px'}}>{order.shipping?.city}, {order.shipping?.state} - {order.shipping?.pincode}</p>
                    <p className="mb-0 text-muted" style={{fontSize: '14px'}}><i className="fas fa-phone me-2"></i>{order.shipping?.phone}</p>
                    {order.estimatedDelivery && (
                      <div className="mt-3 p-3 rounded" style={{background: '#fff3cd', border: '1px solid #ffc107'}}>
                        <small style={{color: '#856404'}}><i className="fas fa-calendar-alt me-2"></i>Estimated Delivery: <strong>{new Date(order.estimatedDelivery).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'})}</strong></small>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment Details */}
                <div className="card border-0 shadow-sm mb-3" style={{borderRadius: '12px'}}>
                  <div className="card-body p-4">
                    <h6 className="fw-bold mb-3" style={{color: '#001f3f'}}>Payment Summary</h6>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-muted">Subtotal</span>
                      <span style={{color: '#001f3f'}}>₹{order.summary?.subtotal?.toLocaleString()}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-muted">Shipping</span>
                      <span style={{color: order.summary?.shipping === 0 ? '#28a745' : '#001f3f'}}>{order.summary?.shipping === 0 ? 'FREE' : `₹${order.summary?.shipping}`}</span>
                    </div>
                    {order.summary?.discount > 0 && (
                      <div className="d-flex justify-content-between mb-2">
                        <span className="text-muted">Discount</span>
                        <span style={{color: '#28a745'}}>-₹{order.summary?.discount?.toLocaleString()}</span>
                      </div>
                    )}
                    <hr />
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="fw-bold" style={{fontSize: '18px', color: '#001f3f'}}>Total Paid</span>
                      <span className="fw-bold" style={{fontSize: '20px', color: '#1e90ff'}}>₹{order.summary?.total?.toLocaleString()}</span>
                    </div>
                    <div className="mt-3 p-2 rounded" style={{background: '#f8f9fa'}}>
                      <small className="text-muted"><i className="fas fa-credit-card me-2"></i>Payment Method: <strong>{order.payment?.method === 'cod' ? 'Cash on Delivery' : 'Razorpay'}</strong></small>
                      {order.payment?.razorpayPaymentId && (
                        <small className="d-block text-muted mt-1">Payment ID: <strong>{order.payment.razorpayPaymentId}</strong></small>
                      )}
                    </div>
                  </div>
                </div>

                {/* Email Confirmation */}
                <div className="alert border-0 mb-4" style={{background: '#d1ecf1', borderRadius: '12px'}}>
                  <div className="d-flex align-items-center">
                    <i className="fas fa-envelope" style={{fontSize: '20px', color: '#0c5460', marginRight: '12px'}}></i>
                    <small style={{color: '#0c5460'}}>Order confirmation sent to <strong>{order.shipping?.email}</strong></small>
                  </div>
                </div>
              </>
            )}

            {/* Action Buttons */}
            <div className="d-grid gap-2">
              <Link to={`/order/${orderId}`} className="btn btn-lg fw-bold shadow-sm" style={{background: '#1e90ff', color: '#fff', borderRadius: '10px', border: 'none'}}>
                <i className="fas fa-receipt me-2"></i>View Order Details
              </Link>
              <div className="row g-2">
                <div className="col-6">
                  <Link to="/orders" className="btn btn-outline-dark w-100" style={{borderRadius: '10px'}}>
                    <i className="fas fa-box me-2"></i>My Orders
                  </Link>
                </div>
                <div className="col-6">
                  <Link to="/" className="btn w-100" style={{background: '#ffc107', color: '#000', borderRadius: '10px', border: 'none', fontWeight: '600'}}>
                    <i className="fas fa-shopping-cart me-2"></i>Browse More
                  </Link>
                </div>
              </div>
            </div>

            {/* Product Suggestions */}
            {suggestions.length > 0 && (
              <div className="card shadow-sm mt-4">
                <div className="card-body p-4">
                  <h5 className="fw-bold mb-3">
                    <i className="fas fa-lightbulb text-warning me-2"></i>You May Also Like
                  </h5>
                  <div className="row g-3">
                    {suggestions.map(product => (
                      <div key={product.id} className="col-md-3 col-6">
                        <Link to={`/product/${product.id}`} className="text-decoration-none">
                          <div className="card h-100 border hover-lift" style={{transition: 'all 0.3s'}}>
                            <img src={product.image} alt={product.name} className="card-img-top" style={{height: '150px', objectFit: 'cover'}} />
                            <div className="card-body p-2">
                              <p className="mb-1 small" style={{fontSize: '13px', lineHeight: '1.3'}}>{product.name.substring(0, 40)}...</p>
                              <p className="text-warning fw-bold mb-0">₹{product.price?.toLocaleString()}</p>
                            </div>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Footer Links */}
            <div className="text-center mt-4">
              <small className="text-muted">
                <a href="#" className="text-decoration-none text-muted me-3">Help Center</a>
                <a href="#" className="text-decoration-none text-muted me-3">Returns</a>
                <a href="#" className="text-decoration-none text-muted me-3">Warranty</a>
                <a href="#" className="text-decoration-none text-muted">Contact Support</a>
              </small>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes scaleIn {
          from { transform: scale(0) rotate(-180deg); opacity: 0; }
          to { transform: scale(1) rotate(0deg); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default OrderSuccessPage;
