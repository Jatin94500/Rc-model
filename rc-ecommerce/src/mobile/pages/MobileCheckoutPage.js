import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../../user/context/CartContext';
import { useAuth } from '../../user/context/AuthContext';
import OffersSection from '../../user/components/OffersSection';
import MobileHeader from '../components/MobileHeader';
import api from '../../utils/api';
import toast from '../../utils/toast';

const MobileCheckoutPage = () => {
  const { cartItems, getCartTotal, clearCart, addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'cod'
  });
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [addingToCart, setAddingToCart] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const subtotal = getCartTotal();
  const shipping = subtotal > 999 ? 0 : 99;
  const discount = appliedCoupon?.discount || 0;
  const total = subtotal + shipping - discount;

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const res = await api.get('/products?limit=6');
        if (res.data.success) {
          const cartProductIds = cartItems.map(item => item.productId);
          const filtered = res.data.data.filter(p => !cartProductIds.includes(p.id));
          setSuggestions(filtered.slice(0, 4));
        }
      } catch (err) {
        console.error('Error fetching suggestions:', err);
      }
    };
    fetchSuggestions();
  }, [cartItems]);

  useEffect(() => {
    if (location.state?.couponCode) {
      setCouponCode(location.state.couponCode);
      setTimeout(() => handleApplyCoupon(location.state.couponCode), 500);
    }
  }, [location]);

  const handleApplyCoupon = async (code) => {
    const codeToApply = code || couponCode;
    if (!codeToApply || typeof codeToApply !== 'string' || !codeToApply.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }
    setCouponLoading(true);
    try {
      const res = await api.post('/coupons/validate', { code: codeToApply, cartTotal: subtotal });
      if (res.data.success) {
        setAppliedCoupon(res.data.data);
        toast.success(`Coupon applied! You saved ₹${res.data.data.discount}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    toast.success('Coupon removed');
  };

  const handleAddToCart = async (product) => {
    setAddingToCart(prev => ({ ...prev, [product.id]: true }));
    try {
      await addToCart(product);
      toast.success('Added to cart!');
      setSuggestions(prev => prev.filter(p => p.id !== product.id));
    } catch (err) {
      toast.error('Failed to add to cart');
    } finally {
      setAddingToCart(prev => ({ ...prev, [product.id]: false }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const shippingData = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode
    };
    navigate('/payment', { 
      state: { 
        shippingData, 
        coupon: appliedCoupon 
      } 
    });
  };

  return (
    <div>
      <MobileHeader title="Checkout" onMenuClick={() => setSidebarOpen(true)} isHomePage />
      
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
      
      <form onSubmit={handleSubmit} className="p-3">
        <h6 className="fw-bold mb-3">
          <i className="fas fa-shipping-fast text-warning me-2"></i>
          Delivery Address
        </h6>
        <input type="text" className="form-control mb-2" placeholder="Full Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
        <input type="email" className="form-control mb-2" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
        <input type="tel" className="form-control mb-2" placeholder="Phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} required />
        <textarea className="form-control mb-2" placeholder="Address" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} required rows="2"></textarea>
        <div className="row g-2 mb-2">
          <div className="col-6"><input type="text" className="form-control" placeholder="City" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} required /></div>
          <div className="col-6"><input type="text" className="form-control" placeholder="State" value={formData.state} onChange={(e) => setFormData({...formData, state: e.target.value})} required /></div>
        </div>
        <input type="text" className="form-control mb-3" placeholder="Pincode" value={formData.pincode} onChange={(e) => setFormData({...formData, pincode: e.target.value})} required />

        <div className="card mb-3">
          <div className="card-body">
            <OffersSection position="checkout" onApplyCoupon={(code) => { setCouponCode(code); handleApplyCoupon(code); }} isMobile />
            
            <h6 className="fw-bold mb-3"><i className="fas fa-tag me-2 text-warning"></i>Apply Coupon</h6>
            {!appliedCoupon ? (
              <div className="input-group mb-3">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Enter coupon code" 
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                />
                <button 
                  className="btn btn-warning" 
                  onClick={handleApplyCoupon}
                  disabled={couponLoading}
                >
                  {couponLoading ? <i className="fas fa-spinner fa-spin"></i> : 'Apply'}
                </button>
              </div>
            ) : (
              <div className="alert alert-success d-flex justify-content-between align-items-center mb-3">
                <span><i className="fas fa-check-circle me-2"></i>{appliedCoupon.code} applied</span>
                <button className="btn btn-sm btn-outline-danger" onClick={handleRemoveCoupon}>
                  <i className="fas fa-times"></i>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="card mb-3">
          <div className="card-body">
            <h6 className="fw-bold mb-3">Order Summary</h6>
            <div className="d-flex justify-content-between mb-2"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
            <div className="d-flex justify-content-between mb-2"><span>Shipping</span><span>{shipping === 0 ? <span className="text-success">FREE</span> : `₹${shipping}`}</span></div>
            {discount > 0 && <div className="d-flex justify-content-between mb-2 text-success"><span>Discount</span><span>-₹{discount.toLocaleString()}</span></div>}
            <hr />
            <div className="d-flex justify-content-between"><h6 className="fw-bold mb-0">Total</h6><h6 className="fw-bold text-warning mb-0">₹{total.toLocaleString()}</h6></div>
          </div>
        </div>

        {suggestions.length > 0 && (
          <div className="card mb-3">
            <div className="card-body">
              <h6 className="fw-bold mb-3"><i className="fas fa-lightbulb me-2 text-warning"></i>You May Also Like</h6>
              <div style={{overflowX: 'auto', scrollSnapType: 'x mandatory'}}>
                <div className="d-flex gap-2" style={{width: 'max-content'}}>
                  {suggestions.map(product => (
                    <div key={product.id} className="card" style={{width: '150px', scrollSnapAlign: 'start'}}>
                      <img src={product.image} alt={product.name} className="card-img-top" style={{height: '120px', objectFit: 'cover'}} />
                      <div className="card-body p-2">
                        <p className="mb-1" style={{fontSize: '0.75rem', lineHeight: '1.2'}}>{product.name.substring(0, 40)}...</p>
                        <p className="text-warning fw-bold mb-2" style={{fontSize: '0.85rem'}}>₹{product.price.toLocaleString()}</p>
                        <button 
                          className="btn btn-sm btn-warning w-100" 
                          onClick={() => handleAddToCart(product)}
                          disabled={addingToCart[product.id]}
                        >
                          {addingToCart[product.id] ? <i className="fas fa-spinner fa-spin"></i> : <><i className="fas fa-cart-plus"></i></>}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <button type="submit" className="btn w-100 fw-bold py-3 text-dark" style={{backgroundColor: '#ffc107'}}>
          <i className="fas fa-arrow-right me-2"></i>Continue to Payment
        </button>
      </form>
    </div>
  );
};

export default MobileCheckoutPage;
