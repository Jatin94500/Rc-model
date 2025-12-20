import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../user/context/AuthContext';
import { useRecentlyViewed } from '../../user/context/RecentlyViewedContext';
import MobileHeader from '../components/MobileHeader';
import LazyImage from '../../components/LazyImage';
import { getDatabase, ref, onValue } from 'firebase/database';

const MobileProfilePage = () => {
  const { user, logout } = useAuth();
  const { recentlyViewed } = useRecentlyViewed();
  const navigate = useNavigate();
  const [recentProducts, setRecentProducts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({ orders: 0, wishlist: 0, reviews: 0 });

  useEffect(() => {
    const db = getDatabase();
    
    const fetchRecentProducts = async () => {
      if (recentlyViewed.length > 0) {
        try {
          const { get } = await import('firebase/database');
          const products = [];
          for (const item of recentlyViewed.slice(0, 4)) {
            const productId = typeof item === 'string' ? item : item.id;
            if (productId) {
              const snapshot = await get(ref(db, `products/${productId}`));
              if (snapshot.exists()) {
                products.push({ id: productId, ...snapshot.val() });
              }
            }
          }
          setRecentProducts(products);
        } catch (error) {
          console.error('Error fetching recent products:', error);
        }
      }
    };
    
    onValue(ref(db, 'categories'), (snapshot) => {
      const data = snapshot.val() || {};
      setCategories(Object.keys(data).map(id => ({ id, ...data[id] })).filter(c => c.enabled).sort((a, b) => (a.order || 0) - (b.order || 0)));
    });
    
    if (user) {
      onValue(ref(db, `orders`), (snapshot) => {
        const data = snapshot.val() || {};
        const userOrders = Object.values(data).filter(o => o.userId === user.uid);
        setStats(prev => ({ ...prev, orders: userOrders.length }));
      });
      
      onValue(ref(db, `wishlist/${user.uid}`), (snapshot) => {
        const data = snapshot.val() || {};
        setStats(prev => ({ ...prev, wishlist: Object.keys(data).length }));
      });
      
      onValue(ref(db, `reviews`), (snapshot) => {
        const data = snapshot.val() || {};
        const userReviews = Object.values(data).filter(r => r.userId === user.uid);
        setStats(prev => ({ ...prev, reviews: userReviews.length }));
      });
    }
    
    fetchRecentProducts();
  }, [recentlyViewed, user]);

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
    <div style={{minHeight: '100vh', background: '#f8f9fa', paddingTop: '60px', paddingBottom: '20px'}}>
      <MobileHeader title="My Account" onMenuClick={() => setSidebarOpen(true)} isHomePage />
      
      {/* Sidebar Drawer */}
      {sidebarOpen && (
        <>
          <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark" style={{opacity: 0.5, zIndex: 1040}} onClick={() => setSidebarOpen(false)}></div>
          <div className="position-fixed top-0 start-0 h-100 bg-white shadow-lg" style={{width: '280px', zIndex: 1050, overflowY: 'auto'}}>
            <div className="p-3 d-flex justify-content-between align-items-center" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
              <h6 className="fw-bold mb-0 text-dark"><i className="fas fa-bars me-2"></i>Menu</h6>
              <button className="btn btn-sm btn-dark rounded-circle" onClick={() => setSidebarOpen(false)} style={{width: '36px', height: '36px'}}>
                <i className="fas fa-arrow-left"></i>
              </button>
            </div>
            
            {user && (
              <div className="p-3 border-bottom">
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-warning rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '50px', height: '50px'}}>
                    <i className="fas fa-user text-dark fs-5"></i>
                  </div>
                  <div>
                    <p className="fw-bold mb-0" style={{fontSize: '0.9rem'}}>{user.displayName || 'User'}</p>
                    <p className="text-muted mb-0" style={{fontSize: '0.75rem'}}>{user.email}</p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="p-2">
              <Link to="/" className="d-block text-decoration-none text-dark p-2 rounded hover-bg-light" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-home text-warning me-3"></i>Home
              </Link>
              <Link to="/products" className="d-block text-decoration-none text-dark p-2 rounded hover-bg-light" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-shopping-bag text-warning me-3"></i>Products
              </Link>
              <Link to="/cart" className="d-block text-decoration-none text-dark p-2 rounded hover-bg-light" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-shopping-cart text-warning me-3"></i>Cart
              </Link>
              <Link to="/account" className="d-block text-decoration-none text-dark p-2 rounded hover-bg-light" onClick={() => setSidebarOpen(false)}>
                <i className="fas fa-user text-warning me-3"></i>Account
              </Link>
            </div>
            
            <div className="px-3 py-2">
              <p className="text-muted small fw-bold mb-2">CATEGORIES</p>
            </div>
            <div className="px-2 pb-3">
              {categories.map(cat => (
                <Link key={cat.id} to={`/products?category=${cat.slug}`} className="d-block text-decoration-none text-dark p-2 rounded hover-bg-light" onClick={() => setSidebarOpen(false)}>
                  <i className={`${cat.icon} text-warning me-3`}></i>{cat.name}
                </Link>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Profile Header Card */}
      <div className="px-3 pt-3 pb-2">
        <div className="card border-0 shadow-sm" style={{borderRadius: '16px', overflow: 'hidden'}}>
          <div style={{background: 'linear-gradient(135deg, #ffc107 0%, #ffb300 100%)', padding: '24px 20px'}}>
            <div className="d-flex align-items-center mb-3">
              <div className="position-relative">
                <div className="bg-white rounded-circle d-flex align-items-center justify-content-center" style={{width: '70px', height: '70px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)'}}>
                  <i className="fas fa-user" style={{fontSize: '32px', color: '#ffc107'}}></i>
                </div>
                <div className="position-absolute bottom-0 end-0 bg-success rounded-circle" style={{width: '18px', height: '18px', border: '3px solid white'}}></div>
              </div>
              <div className="ms-3 flex-grow-1">
                <h6 className="fw-bold mb-1 text-dark" style={{fontSize: '16px'}}>{user.displayName || 'RC Enthusiast'}</h6>
                <p className="mb-0 text-dark" style={{fontSize: '12px', opacity: 0.8}}>{user.email}</p>

              </div>
            </div>
            
            {/* Stats Row */}
            <div className="row g-2">
              <div className="col-4">
                <div className="bg-white rounded text-center p-2" style={{boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
                  <h5 className="fw-bold mb-0" style={{color: '#ffc107'}}>{stats.orders}</h5>
                  <small className="text-muted" style={{fontSize: '11px'}}>Orders</small>
                </div>
              </div>
              <div className="col-4">
                <div className="bg-white rounded text-center p-2" style={{boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
                  <h5 className="fw-bold mb-0" style={{color: '#ffc107'}}>{stats.wishlist}</h5>
                  <small className="text-muted" style={{fontSize: '11px'}}>Wishlist</small>
                </div>
              </div>
              <div className="col-4">
                <div className="bg-white rounded text-center p-2" style={{boxShadow: '0 2px 8px rgba(0,0,0,0.1)'}}>
                  <h5 className="fw-bold mb-0" style={{color: '#ffc107'}}>{stats.reviews}</h5>
                  <small className="text-muted" style={{fontSize: '11px'}}>Reviews</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="px-3 py-3">
        <div className="row g-2">
          <div className="col-3">
            <Link to="/orders" className="text-decoration-none">
              <div className="card border-0 shadow-sm text-center" style={{borderRadius: '12px', padding: '16px 8px', background: 'linear-gradient(135deg, #fff5e6 0%, #fff 100%)'}}>
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2 mx-auto" style={{width: '48px', height: '48px', background: '#ffc107'}}>
                  <i className="fas fa-box text-white fs-5"></i>
                </div>
                <small className="text-dark fw-bold" style={{fontSize: '11px'}}>My Orders</small>
              </div>
            </Link>
          </div>
          <div className="col-3">
            <Link to="/wishlist" className="text-decoration-none">
              <div className="card border-0 shadow-sm text-center" style={{borderRadius: '12px', padding: '16px 8px', background: 'linear-gradient(135deg, #ffe6e6 0%, #fff 100%)'}}>
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2 mx-auto" style={{width: '48px', height: '48px', background: '#dc3545'}}>
                  <i className="fas fa-heart text-white fs-5"></i>
                </div>
                <small className="text-dark fw-bold" style={{fontSize: '11px'}}>Wishlist</small>
              </div>
            </Link>
          </div>
          <div className="col-3">
            <Link to="/track-order" className="text-decoration-none">
              <div className="card border-0 shadow-sm text-center" style={{borderRadius: '12px', padding: '16px 8px', background: 'linear-gradient(135deg, #e6f3ff 0%, #fff 100%)'}}>
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2 mx-auto" style={{width: '48px', height: '48px', background: '#0dcaf0'}}>
                  <i className="fas fa-truck text-white fs-5"></i>
                </div>
                <small className="text-dark fw-bold" style={{fontSize: '11px'}}>Track</small>
              </div>
            </Link>
          </div>
          <div className="col-3">
            <Link to="/reviews" className="text-decoration-none">
              <div className="card border-0 shadow-sm text-center" style={{borderRadius: '12px', padding: '16px 8px', background: 'linear-gradient(135deg, #fff5e6 0%, #fff 100%)'}}>
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2 mx-auto" style={{width: '48px', height: '48px', background: '#ffc107'}}>
                  <i className="fas fa-star text-white fs-5"></i>
                </div>
                <small className="text-dark fw-bold" style={{fontSize: '11px'}}>Reviews</small>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <div className="px-3 pb-3">
          <div className="card border-0 shadow-sm" style={{borderRadius: '12px', padding: '16px'}}>
            <h6 className="fw-bold mb-3" style={{fontSize: '14px'}}>
              <i className="fas fa-history me-2" style={{color: '#ffc107'}}></i>Recently Viewed
            </h6>
            <div className="mobile-scroll d-flex gap-2 pb-2" style={{marginLeft: '-16px', marginRight: '-16px', paddingLeft: '16px', paddingRight: '16px'}}>
              {recentProducts.map((product, idx) => (
                <Link key={product.id} to={`/product/${product.id}`} className="text-decoration-none">
                  <motion.div 
                    className="card border shadow-sm" 
                    style={{width: '130px', borderRadius: '10px', overflow: 'hidden'}}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <LazyImage src={product.image} alt={product.name} className="card-img-top" style={{height: '100px', objectFit: 'cover'}} />
                    <div className="card-body p-2">
                      <p className="mb-1 text-dark" style={{fontSize: '11px', lineHeight: '1.3', height: '2.6rem', overflow: 'hidden'}}>{product.name}</p>
                      <p className="fw-bold mb-0" style={{fontSize: '13px', color: '#ffc107'}}>₹{product.price?.toLocaleString()}</p>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Account Settings */}
      <div className="px-3 pb-3">
        <div className="card border-0 shadow-sm" style={{borderRadius: '12px', overflow: 'hidden'}}>
          <div className="card-body p-0">
            <div className="px-3 py-2" style={{background: '#f8f9fa', borderBottom: '1px solid #e9ecef'}}>
              <h6 className="fw-bold mb-0" style={{fontSize: '13px', color: '#6c757d'}}>ACCOUNT SETTINGS</h6>
            </div>
            {menuItems.map((item, idx) => (
              <Link key={idx} to={item.link} className="text-decoration-none">
                <div className="d-flex align-items-center justify-content-between p-3" style={{borderBottom: idx < menuItems.length - 1 ? '1px solid #f0f0f0' : 'none'}}>
                  <div className="d-flex align-items-center">
                    <div className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px', background: 'linear-gradient(135deg, #fff5e6 0%, #ffe8b3 100%)'}}>
                      <i className={`fas ${item.icon}`} style={{fontSize: '16px', color: '#ffc107'}}></i>
                    </div>
                    <span className="fw-semibold text-dark" style={{fontSize: '14px'}}>{item.label}</span>
                  </div>
                  <i className="fas fa-chevron-right" style={{fontSize: '12px', color: '#adb5bd'}}></i>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Policies & Support */}
      <div className="px-3 pb-3">
        <div className="card border-0 shadow-sm" style={{borderRadius: '12px', overflow: 'hidden'}}>
          <div className="card-body p-0">
            <div className="px-3 py-2" style={{background: '#f8f9fa', borderBottom: '1px solid #e9ecef'}}>
              <h6 className="fw-bold mb-0" style={{fontSize: '13px', color: '#6c757d'}}>POLICIES & SUPPORT</h6>
            </div>
            {policyItems.map((item, idx) => (
              <a key={idx} href={item.link} target="_blank" rel="noopener noreferrer" className="text-decoration-none">
                <div className="d-flex align-items-center justify-content-between p-3" style={{borderBottom: idx < policyItems.length - 1 ? '1px solid #f0f0f0' : 'none'}}>
                  <div className="d-flex align-items-center">
                    <div className="rounded-circle d-flex align-items-center justify-content-center me-3" style={{width: '40px', height: '40px', background: 'linear-gradient(135deg, #e6f7ff 0%, #b3e0ff 100%)'}}>
                      <i className={`fas ${item.icon}`} style={{fontSize: '16px', color: '#0dcaf0'}}></i>
                    </div>
                    <span className="fw-semibold text-dark" style={{fontSize: '14px'}}>{item.label}</span>
                  </div>
                  <i className="fas fa-external-link-alt" style={{fontSize: '12px', color: '#adb5bd'}}></i>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Logout Button */}
      <div className="px-3 pb-3">
        <button onClick={handleLogout} className="btn w-100 py-3 fw-bold shadow-sm" style={{background: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)', color: 'white', borderRadius: '12px', border: 'none', fontSize: '15px'}}>
          <i className="fas fa-sign-out-alt me-2"></i>Logout
        </button>
      </div>
    </div>
  );
};

export default MobileProfilePage;
