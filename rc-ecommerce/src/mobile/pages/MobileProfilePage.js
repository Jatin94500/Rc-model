import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../user/context/AuthContext';
import { useRecentlyViewed } from '../../user/context/RecentlyViewedContext';
import MobileHeader from '../components/MobileHeader';

const MobileProfilePage = () => {
  const { user, logout } = useAuth();
  const { recentlyViewed } = useRecentlyViewed();
  const navigate = useNavigate();
  const [recentProducts, setRecentProducts] = useState([]);

  useEffect(() => {
    const fetchRecentProducts = async () => {
      if (recentlyViewed.length > 0) {
        try {
          const { getDatabase, ref, get } = await import('firebase/database');
          const db = getDatabase();
          const products = [];
          
          for (const id of recentlyViewed.slice(0, 4)) {
            const snapshot = await get(ref(db, `products/${id}`));
            if (snapshot.exists()) {
              products.push({ id, ...snapshot.val() });
            }
          }
          setRecentProducts(products);
        } catch (error) {
          console.error('Error fetching recent products:', error);
        }
      }
    };
    
    fetchRecentProducts();
  }, [recentlyViewed]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return (
      <div>
        <MobileHeader title="Profile" />
        <div className="text-center py-5 px-3">
          <i className="fas fa-user-circle display-1 text-warning mb-4"></i>
          <h5 className="fw-bold mb-3">Not Logged In</h5>
          <p className="text-muted mb-4">Login to access your profile</p>
          <Link to="/login" className="btn btn-warning fw-bold">
            <i className="fas fa-sign-in-alt me-2"></i>Login
          </Link>
        </div>
      </div>
    );
  }

  const menuItems = [
    { icon: 'fa-user', label: 'Edit Profile', link: '/profile', external: false },
    { icon: 'fa-box', label: 'My Orders', link: '/orders', external: false },
    { icon: 'fa-heart', label: 'Wishlist', link: '/wishlist', external: false },
    { icon: 'fa-bell', label: 'Notifications', link: '/notifications', external: false },
    { icon: 'fa-truck', label: 'Track Order', link: '/track-order', external: false },
    { icon: 'fa-star', label: 'My Reviews', link: '/reviews', external: false }
  ];

  const policyItems = [
    { icon: 'fa-shipping-fast', label: 'Shipping Policy', link: 'https://merchant.razorpay.com/policy/RVRBWJw6KZ4NgJ/shipping' },
    { icon: 'fa-undo', label: 'Cancellation & Refunds', link: 'https://merchant.razorpay.com/policy/RVRBWJw6KZ4NgJ/refund' },
    { icon: 'fa-file-contract', label: 'Terms & Conditions', link: 'https://merchant.razorpay.com/policy/RVRBWJw6KZ4NgJ/terms' },
    { icon: 'fa-shield-alt', label: 'Privacy Policy', link: 'https://merchant.razorpay.com/policy/RVRBWJw6KZ4NgJ/privacy' },
    { icon: 'fa-envelope', label: 'Contact Us', link: 'https://merchant.razorpay.com/policy/RVRBWJw6KZ4NgJ/contact_us' }
  ];

  return (
    <div style={{paddingTop: '60px'}}>
      <MobileHeader title="Profile" />

      {/* User Info */}
      <div className="bg-gradient text-white p-4" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
        <div className="text-center">
          <div className="bg-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{width: '80px', height: '80px'}}>
            <i className="fas fa-user fs-1 text-warning"></i>
          </div>
          <h5 className="fw-bold mb-1 text-dark">{user.displayName || user.email}</h5>
          <p className="mb-0 text-dark" style={{fontSize: '0.85rem'}}>{user.email}</p>
        </div>
      </div>

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <div className="px-2 py-3">
          <h6 className="fw-bold mb-3"><i className="fas fa-history text-warning me-2"></i>Recently Viewed</h6>
          <div className="mobile-scroll d-flex gap-2 pb-2">
            {recentProducts.map(product => (
              <Link key={product.id} to={`/product/${product.id}`} className="text-decoration-none">
                <div className="card shadow-sm" style={{width: '140px'}}>
                  <img src={product.image} alt={product.name} className="card-img-top" style={{height: '100px', objectFit: 'cover'}} />
                  <div className="card-body p-2">
                    <p className="mb-1 text-dark" style={{fontSize: '0.75rem', lineHeight: '1.2', height: '2.4rem', overflow: 'hidden'}}>{product.name}</p>
                    <p className="text-warning fw-bold mb-0" style={{fontSize: '0.85rem'}}>₹{product.price?.toLocaleString()}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Menu Items */}
      <div className="px-2 py-3">
        {menuItems.map((item, idx) => (
          <Link key={idx} to={item.link} className="text-decoration-none">
            <div className="card mb-2 shadow-sm mobile-card">
              <div className="card-body p-3 d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <div className="bg-warning bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                    <i className={`fas ${item.icon} text-warning`}></i>
                  </div>
                  <span className="fw-semibold text-dark">{item.label}</span>
                </div>
                <i className="fas fa-chevron-right text-muted"></i>
              </div>
            </div>
          </Link>
        ))}

        {/* Policies Section */}
        <h6 className="fw-bold mt-4 mb-3 px-2">Policies & Support</h6>
        {policyItems.map((item, idx) => (
          <a key={idx} href={item.link} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
            <div className="card mb-2 shadow-sm mobile-card">
              <div className="card-body p-3 d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <div className="bg-info bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px'}}>
                    <i className={`fas ${item.icon} text-info`}></i>
                  </div>
                  <span className="fw-semibold text-dark">{item.label}</span>
                </div>
                <i className="fas fa-external-link-alt text-muted"></i>
              </div>
            </div>
          </a>
        ))}

        {/* Logout */}
        <button onClick={handleLogout} className="btn btn-outline-danger w-100 mt-4 py-3 fw-bold mobile-card">
          <i className="fas fa-sign-out-alt me-2"></i>Logout
        </button>
      </div>
    </div>
  );
};

export default MobileProfilePage;
