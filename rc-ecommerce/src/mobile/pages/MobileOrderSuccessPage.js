import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import MobileHeader from '../components/MobileHeader';
import OrderConfetti from '../../components/OrderConfetti';
import OrderQRCode from '../../components/OrderQRCode';
import { trackPurchase } from '../../utils/analytics';
import api from '../../utils/api';

const MobileOrderSuccessPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await api.get(`/orders/${orderId}`, { headers: { Authorization: `Bearer ${token}` } });
        if (res.data.success) {
          setOrder(res.data.data);
          trackPurchase(res.data.data.orderId, res.data.data.summary?.total, res.data.data.items);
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
      <div>
        <MobileHeader title="Order Success" />
        <div className="text-center py-5">
          <div className="spinner-border text-warning" role="status"></div>
        </div>
      </div>
    );
  }

  return (
    <div style={{paddingTop: '60px', minHeight: '100vh', background: '#f8f9fa', paddingBottom: '20px'}}>
      <OrderConfetti show={true} />
      <MobileHeader title="Order Success" onMenuClick={() => setSidebarOpen(true)} isHomePage />
      
      {sidebarOpen && (
        <>
          <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark" style={{opacity: 0.5, zIndex: 1040}} onClick={() => setSidebarOpen(false)}></div>
          <div className="position-fixed top-0 start-0 h-100 bg-white shadow-lg" style={{width: '280px', zIndex: 1050, overflowY: 'auto'}}>
            <div className="p-3 d-flex justify-content-between align-items-center" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
              <h6 className="fw-bold mb-0 text-dark"><i className="fas fa-bars me-2"></i>Menu</h6>
              <button className="btn btn-sm btn-dark rounded-circle" onClick={() => setSidebarOpen(false)} style={{width: '36px', height: '36px'}}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-2">
              <Link to="/" className="d-block text-decoration-none text-dark p-2 rounded" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-home text-warning me-3"></i>Home
              </Link>
              <Link to="/products" className="d-block text-decoration-none text-dark p-2 rounded" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-shopping-bag text-warning me-3"></i>Products
              </Link>
              <Link to="/cart" className="d-block text-decoration-none text-dark p-2 rounded" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-shopping-cart text-warning me-3"></i>Cart
              </Link>
              <Link to="/profile" className="d-block text-decoration-none text-dark p-2 rounded" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-user text-warning me-3"></i>Account
              </Link>
            </div>
          </div>
        </>
      )}
      
      {/* Success Header */}
      <div className="text-center" style={{padding: '30px 20px', background: '#fff'}}>
        <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3" style={{width: '70px', height: '70px', background: '#d4edda', animation: 'scaleIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)'}}>
          <i className="fas fa-check" style={{fontSize: '35px', color: '#28a745'}}></i>
        </div>
        <h5 className="fw-bold mb-2" style={{color: '#001f3f'}}>Order Placed Successfully!</h5>
        <p className="text-muted mb-0" style={{fontSize: '13px'}}>Your RC parts are being processed</p>
      </div>
      
      <div className="p-3">
        {order && (
          <>
            {/* Order Summary */}
            <div className="card border-0 shadow-sm mb-3" style={{borderRadius: '12px'}}>
              <div className="card-body p-3">
                <div className="d-flex justify-content-between mb-3">
                  <div>
                    <small className="text-muted d-block" style={{fontSize: '11px'}}>Order ID</small>
                    <span className="fw-bold" style={{fontSize: '14px', color: '#001f3f'}}>{order.orderId || order.id}</span>
                  </div>
                  <div className="text-end">
                    <small className="text-muted d-block" style={{fontSize: '11px'}}>Date</small>
                    <span className="fw-bold" style={{fontSize: '14px', color: '#001f3f'}}>{new Date(order.createdAt).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}</span>
                  </div>
                </div>
                <div className="d-flex align-items-center justify-content-between p-2 rounded" style={{background: '#e8f5e9'}}>
                  <span className="fw-bold" style={{fontSize: '13px', color: '#28a745'}}><i className="fas fa-check-circle me-1"></i>Payment</span>
                  <span className="badge" style={{background: '#28a745', fontSize: '12px'}}>{order.payment?.method === 'cod' ? 'COD' : 'PAID'}</span>
                </div>
              </div>
            </div>

            {/* Products */}
            <div className="card border-0 shadow-sm mb-3" style={{borderRadius: '12px'}}>
              <div className="card-body p-3">
                <h6 className="fw-bold mb-3" style={{fontSize: '14px', color: '#001f3f'}}>Items ({order.items?.length || 0})</h6>
                {order.items?.slice(0, 3).map((item, idx) => (
                  <div key={idx}>
                    <div className="d-flex gap-2 py-2">
                      <img src={item.image} alt={item.name} style={{width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #e0e0e0'}} />
                      <div className="flex-grow-1">
                        <p className="mb-0 fw-bold" style={{fontSize: '13px', color: '#001f3f', lineHeight: '1.3'}}>{item.name.substring(0, 40)}...</p>
                        <small className="text-muted">Qty: {item.quantity}</small>
                      </div>
                      <div className="text-end">
                        <p className="mb-0 fw-bold" style={{fontSize: '13px', color: '#1e90ff'}}>₹{(item.price * item.quantity).toLocaleString()}</p>
                      </div>
                    </div>
                    {idx < Math.min(order.items.length, 3) - 1 && <hr className="my-1" style={{borderColor: '#e0e0e0'}} />}
                  </div>
                ))}
                {order.items?.length > 3 && <small className="text-muted">+{order.items.length - 3} more items</small>}
              </div>
            </div>

            {/* Status */}
            <div className="card border-0 shadow-sm mb-3" style={{borderRadius: '12px'}}>
              <div className="card-body p-3">
                <h6 className="fw-bold mb-3" style={{fontSize: '14px', color: '#001f3f'}}>Order Status</h6>
                <div className="d-flex align-items-center justify-content-between position-relative">
                  <div style={{position: 'absolute', top: '12px', left: '0', right: '0', height: '2px', background: '#e0e0e0', zIndex: 0}}></div>
                  {['Placed', 'Packed', 'Shipped', 'Delivered'].map((step, idx) => (
                    <div key={idx} className="text-center position-relative" style={{flex: 1, zIndex: 1}}>
                      <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-1" style={{width: '24px', height: '24px', background: idx === 0 ? '#28a745' : '#e0e0e0'}}>
                        <i className={`fas fa-${idx === 0 ? 'check' : 'circle'}`} style={{fontSize: '10px', color: idx === 0 ? '#fff' : '#999'}}></i>
                      </div>
                      <p className="mb-0" style={{fontSize: '10px', color: idx === 0 ? '#28a745' : '#999', fontWeight: idx === 0 ? 'bold' : 'normal'}}>{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Delivery */}
            <div className="card border-0 shadow-sm mb-3" style={{borderRadius: '12px'}}>
              <div className="card-body p-3">
                <h6 className="fw-bold mb-2" style={{fontSize: '14px', color: '#001f3f'}}><i className="fas fa-truck me-2" style={{color: '#1e90ff'}}></i>Delivery To</h6>
                <p className="mb-1 fw-bold" style={{fontSize: '13px', color: '#001f3f'}}>{order.shipping?.name}</p>
                <p className="mb-1 text-muted" style={{fontSize: '12px'}}>{order.shipping?.address}</p>
                <p className="mb-1 text-muted" style={{fontSize: '12px'}}>{order.shipping?.city}, {order.shipping?.state} - {order.shipping?.pincode}</p>
                <p className="mb-0 text-muted" style={{fontSize: '12px'}}><i className="fas fa-phone me-1"></i>{order.shipping?.phone}</p>
                {order.estimatedDelivery && (
                  <div className="mt-2 p-2 rounded" style={{background: '#fff3cd', border: '1px solid #ffc107'}}>
                    <small style={{fontSize: '11px', color: '#856404'}}><i className="fas fa-calendar-alt me-1"></i>Est: <strong>{new Date(order.estimatedDelivery).toLocaleDateString('en-IN', {day: 'numeric', month: 'short'})}</strong></small>
                  </div>
                )}
              </div>
            </div>

            {/* Payment */}
            <div className="card border-0 shadow-sm mb-3" style={{borderRadius: '12px'}}>
              <div className="card-body p-3">
                <h6 className="fw-bold mb-2" style={{fontSize: '14px', color: '#001f3f'}}>Payment Summary</h6>
                <div className="d-flex justify-content-between mb-1" style={{fontSize: '13px'}}>
                  <span className="text-muted">Subtotal</span>
                  <span>₹{order.summary?.subtotal?.toLocaleString()}</span>
                </div>
                <div className="d-flex justify-content-between mb-1" style={{fontSize: '13px'}}>
                  <span className="text-muted">Shipping</span>
                  <span style={{color: order.summary?.shipping === 0 ? '#28a745' : '#000'}}>{order.summary?.shipping === 0 ? 'FREE' : `₹${order.summary?.shipping}`}</span>
                </div>
                {order.summary?.discount > 0 && (
                  <div className="d-flex justify-content-between mb-1" style={{fontSize: '13px'}}>
                    <span className="text-muted">Discount</span>
                    <span style={{color: '#28a745'}}>-₹{order.summary?.discount?.toLocaleString()}</span>
                  </div>
                )}
                <hr className="my-2" />
                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-bold" style={{fontSize: '15px'}}>Total</span>
                  <span className="fw-bold" style={{fontSize: '17px', color: '#1e90ff'}}>₹{order.summary?.total?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Email Alert */}
            <div className="alert border-0 mb-3" style={{background: '#d1ecf1', borderRadius: '12px', padding: '12px'}}>
              <small style={{color: '#0c5460', fontSize: '12px'}}><i className="fas fa-envelope me-1"></i>Confirmation sent to <strong>{order.shipping?.email}</strong></small>
            </div>

            {/* QR Code */}
            <div className="mb-3">
              <OrderQRCode orderId={order.orderId || order.id} />
            </div>
          </>
        )}

        {/* Buttons */}
        <div className="d-grid gap-2">
          <Link to={`/order/${orderId}`} className="btn btn-lg fw-bold shadow-sm" style={{background: '#1e90ff', color: '#fff', borderRadius: '10px', border: 'none', fontSize: '15px'}}>
            <i className="fas fa-receipt me-2"></i>View Order Details
          </Link>
          <div className="row g-2">
            <div className="col-6">
              <Link to="/orders" className="btn btn-outline-dark w-100" style={{borderRadius: '10px', fontSize: '14px'}}>
                <i className="fas fa-box me-1"></i>Orders
              </Link>
            </div>
            <div className="col-6">
              <Link to="/" className="btn w-100" style={{background: '#ffc107', color: '#000', borderRadius: '10px', border: 'none', fontWeight: '600', fontSize: '14px'}}>
                <i className="fas fa-shopping-cart me-1"></i>Browse
              </Link>
            </div>
          </div>
        </div>

        {/* Product Suggestions */}
        {suggestions.length > 0 && (
          <div className="card mb-3">
            <div className="card-body p-3">
              <h6 className="fw-bold mb-3">
                <i className="fas fa-lightbulb text-warning me-2"></i>You May Also Like
              </h6>
              <div className="row g-2">
                {suggestions.map(product => (
                  <div key={product.id} className="col-6">
                    <Link to={`/product/${product.id}`} className="text-decoration-none">
                      <div className="card h-100 border">
                        <img src={product.image} alt={product.name} className="card-img-top" style={{height: '120px', objectFit: 'cover'}} />
                        <div className="card-body p-2">
                          <p className="mb-1" style={{fontSize: '12px', lineHeight: '1.2'}}>{product.name.substring(0, 35)}...</p>
                          <p className="text-warning fw-bold mb-0" style={{fontSize: '13px'}}>₹{product.price?.toLocaleString()}</p>
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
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

export default MobileOrderSuccessPage;
