import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { useCart } from '../../user/context/CartContext';
import OffersSection from '../../user/components/OffersSection';
import MobileHeader from '../components/MobileHeader';
import LazyImage from '../../components/LazyImage';
import { showSuccess } from '../../utils/toastNotification';

const CartItem = ({ item, updateQuantity, removeFromCart }) => {
  const x = useMotionValue(0);
  const opacity = useTransform(x, [-100, 0], [0, 1]);
  
  const handleDragEnd = (event, info) => {
    if (info.offset.x < -100) {
      removeFromCart(item.productId);
      showSuccess('Removed from cart');
    }
  };

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: -150, right: 0 }}
      dragElastic={0.2}
      onDragEnd={handleDragEnd}
      style={{ x, opacity }}
      className="card mb-2 shadow-sm mobile-card"
    >
      <div className="card-body p-2">
        <div className="row g-2">
          <div className="col-4">
            <LazyImage src={item.image} alt={item.name} className="img-fluid rounded" style={{height: '100px', objectFit: 'cover'}} />
          </div>
          <div className="col-8">
            <h6 className="fw-bold mb-1" style={{fontSize: '0.85rem', lineHeight: '1.2'}}>{item.name}</h6>
            <p className="text-warning fw-bold mb-2" style={{fontSize: '0.95rem'}}>₹{(item.price || 0).toLocaleString()}</p>
            
            <div className="d-flex align-items-center justify-content-between">
              <div className="btn-group btn-group-sm">
                <button className="btn btn-outline-dark" onClick={() => updateQuantity(item.productId, item.quantity - 1)}>
                  <i className="fas fa-minus"></i>
                </button>
                <button className="btn btn-outline-dark" disabled>{item.quantity}</button>
                <button className="btn btn-outline-dark" onClick={() => updateQuantity(item.productId, item.quantity + 1)}>
                  <i className="fas fa-plus"></i>
                </button>
              </div>
              <button className="btn btn-sm btn-outline-danger" onClick={() => { removeFromCart(item.productId); showSuccess('Removed from cart'); }}>
                <i className="fas fa-trash"></i>
              </button>
            </div>
            
            <p className="mb-0 mt-2 fw-bold" style={{fontSize: '0.85rem'}}>
              Total: ₹{((item.price || 0) * (item.quantity || 1)).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const MobileCartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal } = useCart();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleApplyCoupon = (couponCode) => {
    navigate('/checkout', { state: { couponCode } });
  };

  if (cartItems.length === 0) {
    return (
      <div>
        <MobileHeader title="Shopping Cart" />
        <div className="text-center py-5 px-3">
          <i className="fas fa-shopping-cart display-1 text-warning mb-4"></i>
          <h5 className="fw-bold mb-3">Your Cart is Empty</h5>
          <p className="text-muted mb-4">Add some RC models to get started!</p>
          <Link to="/" className="btn btn-warning fw-bold">
            <i className="fas fa-arrow-left me-2"></i>Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = getCartTotal();
  const shipping = subtotal > 999 ? 0 : 99;
  const total = subtotal + shipping;

  return (
    <div style={{paddingTop: '60px'}}>
      <MobileHeader title={`Cart (${cartItems.length})`} onMenuClick={() => setSidebarOpen(true)} isHomePage />
      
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

      {/* Offers Section */}
      <div className="px-2 py-3">
        <OffersSection position="cart" onApplyCoupon={handleApplyCoupon} isMobile />
      </div>

      {/* Cart Items */}
      <div className="px-2 py-3">
        <small className="text-muted d-block mb-2"><i className="fas fa-hand-point-left me-1"></i>Swipe left to remove</small>
        {cartItems.map((item) => (
          <CartItem key={item.productId} item={item} updateQuantity={updateQuantity} removeFromCart={removeFromCart} />
        ))}
      </div>

      {/* Price Summary - Fixed Bottom */}
      <div className="position-fixed bottom-0 start-0 end-0 bg-white shadow-lg" style={{zIndex: 1025}}>
        <div className="p-3">
          <div className="d-flex justify-content-between mb-2">
            <span style={{fontSize: '0.9rem'}}>Subtotal</span>
            <span className="fw-bold">₹{subtotal.toLocaleString()}</span>
          </div>
          <div className="d-flex justify-content-between mb-2">
            <span style={{fontSize: '0.9rem'}}>Shipping</span>
            {shipping === 0 ? (
              <span className="text-success fw-bold">FREE</span>
            ) : (
              <span className="fw-bold">₹{shipping}</span>
            )}
          </div>
          {subtotal < 999 && (
            <div className="alert alert-warning py-2 px-2 mb-2" style={{fontSize: '0.75rem'}}>
              <i className="fas fa-info-circle me-1"></i>
              Add ₹{(999 - subtotal).toLocaleString()} more for FREE shipping!
            </div>
          )}
          <hr className="my-2" />
          <div className="d-flex justify-content-between mb-3">
            <h6 className="fw-bold mb-0">Total</h6>
            <h6 className="fw-bold text-warning mb-0">₹{total.toLocaleString()}</h6>
          </div>
          <Link to="/checkout" className="btn w-100 fw-bold py-2 shadow-sm text-dark" style={{backgroundColor: '#ffc107'}}>
            <i className="fas fa-lock me-2"></i>Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default MobileCartPage;
