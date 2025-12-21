import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../user/context/CartContext';
import { useAuth } from '../../user/context/AuthContext';
import MobileHeader from '../components/MobileHeader';
import MobileProductCard from '../components/MobileProductCard';
import AuthSheet from '../components/AuthSheet';
import toast from '../../utils/toast';

const MobileHomePage = () => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [config, setConfig] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [offerBanners, setOfferBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAuthSheet, setShowAuthSheet] = useState(false);
  const [authRedirect, setAuthRedirect] = useState('/');

  useEffect(() => {
    const setupListeners = async () => {
      try {
        const { getDatabase, ref, onValue } = await import('firebase/database');
        const db = getDatabase();
        
        onValue(ref(db, 'homepage'), (snapshot) => {
          const data = snapshot.val() || {};
          console.log('Homepage data:', data);
          console.log('Offer banners raw:', data.offerBanners);
          
          // Convert to array if it's an object
          let banners = data.offerBanners || [];
          if (!Array.isArray(banners)) {
            banners = Object.values(banners);
          }
          console.log('Offer banners array:', banners);
          
          setConfig(data);
          setOfferBanners(banners);
        });
        
        onValue(ref(db, 'products'), (snapshot) => {
          const data = snapshot.val() || {};
          setProducts(Object.keys(data).map(id => ({ id, _id: id, ...data[id] })));
        });

        onValue(ref(db, 'categories'), (snapshot) => {
          const data = snapshot.val() || {};
          setCategories(Object.keys(data).map(id => ({ id, ...data[id] })).sort((a, b) => (a.order || 0) - (b.order || 0)));
        });
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };
    
    setupListeners();
  }, []);

  const handleAddToCart = async (product) => {
    if (!user) {
      setAuthRedirect(`/product/${product._id}`);
      setShowAuthSheet(true);
      return;
    }
    await addToCart({ ...product, quantity: 1 });
    toast.success('Added to cart!');
  };

  const getSectionEnabled = (sectionId) => {
    if (!config || !config.sections) return true;
    const section = config.sections.find(s => s.id === sectionId);
    return section ? section.enabled : true;
  };

  const getProductsByCategory = (categorySlug, limit = 6) => {
    return products.filter(p => p.category === categorySlug).slice(0, limit);
  };

  const getFeaturedProducts = (limit = 6) => {
    return products.filter(p => p.featured).slice(0, limit);
  };

  const getDeals = (limit = 6) => {
    return products.filter(p => p.discount > 0).sort((a, b) => b.discount - a.discount).slice(0, limit);
  };

  if (loading) {
    return (
      <div style={{paddingTop: '60px', minHeight: '100vh'}} className="d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-warning"></div>
          <p className="mt-2 text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{paddingTop: '60px', background: '#f8f9fa', minHeight: '100vh'}}>
      <MobileHeader title="Wing Hobbies" onMenuClick={() => setSidebarOpen(true)} isHomePage={true} />

      {/* Sidebar Drawer */}
      {sidebarOpen && (
        <>
          <div 
            className="position-fixed top-0 start-0 bottom-0 bg-white shadow-lg" 
            style={{width: '280px', zIndex: 1050, overflowY: 'auto'}}
          >
            <div className="p-3 border-bottom d-flex justify-content-between align-items-center" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
              <h5 className="mb-0 fw-bold text-dark"><i className="fas fa-home me-2"></i>Menu</h5>
              <button className="btn btn-sm btn-dark rounded-circle" onClick={() => setSidebarOpen(false)} style={{width: '36px', height: '36px'}}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-3">
              <div className="d-flex align-items-center gap-2 mb-3 pb-3 border-bottom">
                <i className="fas fa-user-circle fs-1 text-warning"></i>
                <div>
                  <p className="mb-0 fw-bold">{user ? user.name || 'User' : 'Guest'}</p>
                  <small className="text-muted">{user ? user.email : 'Login to continue'}</small>
                </div>
              </div>
              <div className="mb-3">
                <button className="btn btn-warning w-100 mb-2" onClick={() => { navigate('/'); setSidebarOpen(false); }}>
                  <i className="fas fa-home me-2"></i>Home
                </button>
                <button className="btn btn-outline-dark w-100 mb-2" onClick={() => { navigate('/products'); setSidebarOpen(false); }}>
                  <i className="fas fa-box me-2"></i>All Products
                </button>
                <button className="btn btn-outline-dark w-100 mb-2" onClick={() => { navigate('/cart'); setSidebarOpen(false); }}>
                  <i className="fas fa-shopping-cart me-2"></i>My Cart
                </button>
                <button className="btn btn-outline-dark w-100" onClick={() => { navigate('/profile'); setSidebarOpen(false); }}>
                  <i className="fas fa-user me-2"></i>My Account
                </button>
              </div>
              <div className="border-top pt-3">
                <h6 className="fw-bold mb-2">Categories</h6>
                {categories.map(cat => (
                  <button 
                    key={cat.id} 
                    className="btn btn-link text-dark text-decoration-none d-block text-start w-100 py-2"
                    onClick={() => { navigate(`/products?category=${cat.slug}`); setSidebarOpen(false); }}
                  >
                    <i className={`${cat.icon} text-warning me-2`}></i>{cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div 
            className="position-fixed top-0 start-0 end-0 bottom-0 bg-dark" 
            style={{opacity: 0.5, zIndex: 1049}}
            onClick={() => setSidebarOpen(false)}
          />
        </>
      )}

      {/* Announcement Strip */}
      {config?.announcement?.enabled && (
        <div className="text-center py-2 shadow-sm" style={{background: config.announcement.bgColor || '#ffc107', color: config.announcement.textColor || '#000'}}>
          <small className="fw-bold"><i className="fas fa-bolt me-1"></i>{config.announcement.text}</small>
        </div>
      )}

      {/* Hero Banner */}
      {config?.hero?.enabled !== false && (
        <div className="mb-2 shadow-sm">
          <Link to={config?.hero?.slides?.[0]?.link || '/products'}>
            <img src={config?.hero?.slides?.[0]?.image || 'https://images-eu.ssl-images-amazon.com/images/G/31/sudipta/GW/BAU/low_1._CB777991903_.jpg'} className="w-100" alt="Hero" style={{height: '200px', objectFit: 'cover', borderRadius: '0 0 12px 12px'}} />
          </Link>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white mx-2 mb-2 rounded-3 shadow-sm p-3">
        <div className="row g-2 text-center">
          <div className="col-3">
            <Link to="/products" className="text-decoration-none">
              <div className="p-2 rounded-3" style={{background: '#fff3cd'}}>
                <i className="fas fa-box text-warning fs-4 mb-1"></i>
                <p className="mb-0 small fw-bold text-dark" style={{fontSize: '0.7rem'}}>All Products</p>
              </div>
            </Link>
          </div>
          <div className="col-3">
            <Link to="/products?filter=featured" className="text-decoration-none">
              <div className="p-2 rounded-3" style={{background: '#d1ecf1'}}>
                <i className="fas fa-star text-info fs-4 mb-1"></i>
                <p className="mb-0 small fw-bold text-dark" style={{fontSize: '0.7rem'}}>Featured</p>
              </div>
            </Link>
          </div>
          <div className="col-3">
            <Link to="/products?sort=deals" className="text-decoration-none">
              <div className="p-2 rounded-3" style={{background: '#f8d7da'}}>
                <i className="fas fa-fire text-danger fs-4 mb-1"></i>
                <p className="mb-0 small fw-bold text-dark" style={{fontSize: '0.7rem'}}>Hot Deals</p>
              </div>
            </Link>
          </div>
          <div className="col-3">
            <Link to="/products?sort=new" className="text-decoration-none">
              <div className="p-2 rounded-3" style={{background: '#d4edda'}}>
                <i className="fas fa-sparkles text-success fs-4 mb-1"></i>
                <p className="mb-0 small fw-bold text-dark" style={{fontSize: '0.7rem'}}>New</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="bg-white mx-2 mb-2 rounded-3 shadow-sm p-3">
        <h6 className="fw-bold mb-3">Shop by Category</h6>
        <div className="d-flex gap-3 pb-2" style={{overflowX: 'auto', scrollbarWidth: 'none'}}>
          {categories.map(cat => (
            <Link key={cat.id} to={`/products?category=${cat.slug}`} className="text-decoration-none text-center" style={{minWidth: '75px'}}>
              <div className="rounded-3 d-flex align-items-center justify-content-center mx-auto mb-2 shadow-sm" style={{width: '65px', height: '65px', background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
                <i className={`${cat.icon || 'fas fa-tag'} text-white fs-3`}></i>
              </div>
              <small className="text-dark d-block fw-semibold" style={{fontSize: '0.7rem', lineHeight: '1.1'}}>{cat.name}</small>
            </Link>
          ))}
        </div>
      </div>

      {/* Promotional Banners */}
      <div className="mx-2 mb-2">
        <div className="row g-2">
          <div className="col-6">
            <Link to="/products">
              <img src="https://images-eu.ssl-images-amazon.com/images/G/31/IMG20/Home/2024/Gateway/BTFGW/PCQC/New/1x/final/186x116_Home_decor_1._SY116_CB555624324_.jpg" className="w-100 rounded-3 shadow-sm" style={{height: '120px', objectFit: 'cover'}} alt="Promo" />
            </Link>
          </div>
          <div className="col-6">
            <Link to="/products">
              <img src="https://images-eu.ssl-images-amazon.com/images/G/31/2023/GateWay/December/CC/PC_379x304_1._SY304_CB572341311_.jpg" className="w-100 rounded-3 shadow-sm" style={{height: '120px', objectFit: 'cover'}} alt="Promo" />
            </Link>
          </div>
        </div>
      </div>

      {/* Offer Banners */}
      {offerBanners.length > 0 && (
        <div className="mx-2 mb-2">
          {offerBanners.map((banner, idx) => {
            const cleanUrl = banner.imageUrl?.replace(/&amp;/g, '&');
            return (
              <Link key={banner.id || idx} to={banner.link || '/products'} className="d-block mb-2">
                <div className="rounded-3 shadow-sm overflow-hidden" style={{background: banner.bgColor || '#ffc107'}}>
                  {cleanUrl ? (
                    <img src={cleanUrl} className="w-100" style={{height: '120px', objectFit: 'cover'}} alt={banner.title} />
                  ) : (
                    <div className="w-100 d-flex align-items-center justify-content-center" style={{height: '120px', background: '#f0f0f0'}}>
                      <i className="fas fa-image fa-2x text-muted"></i>
                    </div>
                  )}
                  <div className="p-3 text-center" style={{color: banner.textColor || '#000'}}>
                    <p className="mb-0 fw-bold">{banner.title || 'Offer'}</p>
                    <small>{banner.description || 'Special deal'}</small>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Hot Deals */}
      {getSectionEnabled('deals') && getDeals().length > 0 && (
        <div className="bg-white mx-2 mb-2 rounded-3 shadow-sm p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="fw-bold mb-0">
              <i className="fas fa-fire text-danger me-2"></i>Hot Deals
            </h6>
            <Link to="/products?sort=deals" className="text-warning fw-bold" style={{fontSize: '0.8rem'}}>View All <i className="fas fa-arrow-right ms-1"></i></Link>
          </div>
          <div className="d-flex gap-2 pb-2" style={{overflowX: 'auto', scrollbarWidth: 'none'}}>
            {getDeals().map((product, idx) => (
              <div key={product.id} style={{minWidth: '160px', flex: '0 0 160px'}}>
                <MobileProductCard product={product} onAddToCart={handleAddToCart} index={idx} />
              </div>
            ))}
          </div>
        </div>
      )}

{/* Featured Products Grid */}
      {getSectionEnabled('featured') && getFeaturedProducts().length > 0 && (
        <div className="bg-white mx-2 mb-2 rounded-3 shadow-sm p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="fw-bold mb-0">
              <i className="fas fa-star text-warning me-2"></i>Featured Products
            </h6>
            <Link to="/products?filter=featured" className="text-warning fw-bold" style={{fontSize: '0.8rem'}}>View All <i className="fas fa-arrow-right ms-1"></i></Link>
          </div>
          <div className="row g-2">
            {getFeaturedProducts().map((product, idx) => (
              <div key={product.id} className="col-6">
                <MobileProductCard product={product} onAddToCart={handleAddToCart} index={idx} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Products - Dynamic */}
      {categories.slice(0, 3).map((category) => {
        const categoryProducts = getProductsByCategory(category.slug);
        if (categoryProducts.length === 0) return null;
        return (
          <div key={category.id} className="bg-white mx-2 mb-2 rounded-3 shadow-sm p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">
                <i className={`${category.icon} text-warning me-2`}></i>{category.name}
              </h6>
              <Link to={`/products?category=${category.slug}`} className="text-warning fw-bold" style={{fontSize: '0.8rem'}}>View All <i className="fas fa-arrow-right ms-1"></i></Link>
            </div>
            <div className="row g-2">
              {categoryProducts.map((product, idx) => (
                <div key={product.id} className="col-6">
                  <MobileProductCard product={product} onAddToCart={handleAddToCart} index={idx} />
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Trust Badges */}
      {config?.features && (
        <div className="bg-white mx-2 mb-2 rounded-3 shadow-sm p-3">
          <div className="row g-3">
            {config.features.freeShipping?.enabled && (
              <div className="col-6">
                <div className="text-center p-2 rounded-3" style={{background: '#f8f9fa'}}>
                  <i className={`fas ${config.features.freeShipping.icon} text-warning fs-3 mb-2`}></i>
                  <p className="mb-0 fw-semibold" style={{fontSize: '0.7rem', lineHeight: '1.2'}}>{config.features.freeShipping.text}</p>
                </div>
              </div>
            )}
            {config.features.returns?.enabled && (
              <div className="col-6">
                <div className="text-center p-2 rounded-3" style={{background: '#f8f9fa'}}>
                  <i className={`fas ${config.features.returns.icon} text-warning fs-3 mb-2`}></i>
                  <p className="mb-0 fw-semibold" style={{fontSize: '0.7rem', lineHeight: '1.2'}}>{config.features.returns.text}</p>
                </div>
              </div>
            )}
            {config.features.secure?.enabled && (
              <div className="col-6">
                <div className="text-center p-2 rounded-3" style={{background: '#f8f9fa'}}>
                  <i className={`fas ${config.features.secure.icon} text-warning fs-3 mb-2`}></i>
                  <p className="mb-0 fw-semibold" style={{fontSize: '0.7rem', lineHeight: '1.2'}}>{config.features.secure.text}</p>
                </div>
              </div>
            )}
            {config.features.support?.enabled && (
              <div className="col-6">
                <div className="text-center p-2 rounded-3" style={{background: '#f8f9fa'}}>
                  <i className={`fas ${config.features.support.icon} text-warning fs-3 mb-2`}></i>
                  <p className="mb-0 fw-semibold" style={{fontSize: '0.7rem', lineHeight: '1.2'}}>{config.features.support.text}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white mt-3 pt-4 pb-5 border-top">
        <div className="px-3">
          <div className="text-center mb-4">
            <h5 className="fw-bold mb-1"><span style={{color: '#ffc107'}}>WING</span> <span style={{color: '#6c757d'}}>HOBBIES</span></h5>
            <p className="text-muted mb-0" style={{fontSize: '0.8rem'}}>Premium RC Parts & Components</p>
          </div>
          <div className="row g-3 mb-4">
            <div className="col-6">
              <Link to="/products" className="d-block text-center p-3 rounded-3 text-decoration-none" style={{background: '#f8f9fa'}}>
                <i className="fas fa-box text-warning fs-4 mb-2"></i>
                <p className="mb-0 small fw-semibold text-dark">Products</p>
              </Link>
            </div>
            <div className="col-6">
              <Link to="/cart" className="d-block text-center p-3 rounded-3 text-decoration-none" style={{background: '#f8f9fa'}}>
                <i className="fas fa-shopping-cart text-warning fs-4 mb-2"></i>
                <p className="mb-0 small fw-semibold text-dark">Cart</p>
              </Link>
            </div>
            <div className="col-6">
              <Link to="/account" className="d-block text-center p-3 rounded-3 text-decoration-none" style={{background: '#f8f9fa'}}>
                <i className="fas fa-user text-warning fs-4 mb-2"></i>
                <p className="mb-0 small fw-semibold text-dark">Profile</p>
              </Link>
            </div>
            <div className="col-6">
              <Link to="/contact" className="d-block text-center p-3 rounded-3 text-decoration-none" style={{background: '#f8f9fa'}}>
                <i className="fas fa-phone text-warning fs-4 mb-2"></i>
                <p className="mb-0 small fw-semibold text-dark">Contact</p>
              </Link>
            </div>
          </div>
          <div className="text-center">
            <p className="mb-2 text-muted" style={{fontSize: '0.75rem'}}>© 2024 Wing Hobbies. All rights reserved.</p>
            <div className="d-flex justify-content-center gap-3">
              <a href="#" className="text-warning"><i className="fab fa-facebook fs-5"></i></a>
              <a href="#" className="text-warning"><i className="fab fa-instagram fs-5"></i></a>
              <a href="#" className="text-warning"><i className="fab fa-twitter fs-5"></i></a>
              <a href="#" className="text-warning"><i className="fab fa-youtube fs-5"></i></a>
            </div>
          </div>
        </div>
      </footer>

      <div style={{height: '70px'}}></div>

      {/* Auth Sheet */}
      <AuthSheet 
        isOpen={showAuthSheet} 
        onClose={() => setShowAuthSheet(false)} 
        redirectTo={authRedirect}
      />

      <style>{`
        *::-webkit-scrollbar { display: none; }
        * { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default MobileHomePage;
