import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import SearchBar from '../components/SearchBar';
import { toast } from 'react-toastify';

const MobileHome = () => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const startY = useRef(0);
  const pullDistance = useRef(0);

  useEffect(() => {
    const setupRealtimeListeners = async () => {
      try {
        const { getDatabase, ref, onValue } = await import('firebase/database');
        const db = getDatabase();
        
        onValue(ref(db, 'products'), (snapshot) => {
          const data = snapshot.val() || {};
          const productsArray = Object.keys(data).map(id => ({ id, _id: id, ...data[id] }));
          setProducts(productsArray.slice(0, 12));
          setLoading(false);
          setRefreshing(false);
        });

        onValue(ref(db, 'categories'), (snapshot) => {
          const data = snapshot.val() || {};
          setCategories(Object.keys(data).map(id => ({ id, ...data[id] })));
        });

        onValue(ref(db, 'banners'), (snapshot) => {
          const data = snapshot.val() || {};
          setBanners(Object.keys(data).map(id => ({ id, ...data[id] })));
        });
      } catch (error) {
        console.error('Error:', error);
        setLoading(false);
        setRefreshing(false);
      }
    };
    
    setupRealtimeListeners();

    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleTouchStart = (e) => {
    if (window.scrollY === 0) {
      startY.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e) => {
    if (window.scrollY === 0 && startY.current) {
      pullDistance.current = e.touches[0].clientY - startY.current;
      if (pullDistance.current > 80 && !refreshing) {
        setRefreshing(true);
        window.location.reload();
      }
    }
  };

  const handleTouchEnd = () => {
    startY.current = 0;
    pullDistance.current = 0;
  };

  const handleAddToCart = async (product) => {
    if (!user) {
      navigate(`/login?redirect=/product/${product._id}`);
      return;
    }
    await addToCart({ ...product, quantity: 1 });
    toast.success('Added to cart!');
  };

  const heroBanner = banners.find(b => b.position === 'hero');

  return (
    <div className="bg-light" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
      {/* Pull to Refresh Indicator */}
      {refreshing && (
        <div className="position-fixed top-0 start-0 w-100 bg-warning text-center py-2" style={{zIndex: 9999}}>
          <i className="fas fa-spinner fa-spin me-2"></i>Refreshing...
        </div>
      )}
      {/* Search Bar */}
      <div className="bg-dark py-2 sticky-top" style={{top: '56px', zIndex: 1020}}>
        <div className="container-fluid px-2">
          <SearchBar />
        </div>
      </div>

      {/* Hero Banner */}
      {heroBanner && (
        <div className="position-relative" style={{height: '220px', overflow: 'hidden', borderRadius: '0 0 20px 20px'}}>
          <img src={heroBanner.image} alt={heroBanner.title} className="w-100 h-100" style={{objectFit: 'cover', filter: 'brightness(0.8)'}} />
          <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center" style={{background: 'linear-gradient(135deg, rgba(0,0,0,0.8), rgba(255,193,7,0.3))'}}>
            <div className="container px-3">
              <h3 className="text-white fw-bold mb-2" style={{textShadow: '2px 2px 4px rgba(0,0,0,0.5)'}}>{heroBanner.title}</h3>
              <p className="text-white mb-3" style={{fontSize: '0.9rem', textShadow: '1px 1px 2px rgba(0,0,0,0.5)'}}>{heroBanner.subtitle}</p>
              <Link to="/products" className="btn btn-warning fw-bold shadow-lg" style={{borderRadius: '25px', padding: '8px 24px'}}>
                {heroBanner.buttonText || 'Shop Now'} <i className="fas fa-arrow-right ms-2"></i>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Categories Slider */}
      <div className="bg-white py-3 shadow-sm">
        <div className="container-fluid px-2">
          <h6 className="fw-bold mb-2 px-1">Shop by Category</h6>
          <div className="d-flex gap-2 overflow-auto pb-2" style={{scrollbarWidth: 'none', msOverflowStyle: 'none', scrollSnapType: 'x mandatory'}}>
            {categories.map(cat => (
              <Link 
                key={cat.id} 
                to={`/products?category=${cat.slug}`} 
                className="text-decoration-none"
                style={{scrollSnapAlign: 'start'}}
              >
                <div className="text-center" style={{minWidth: '70px'}}>
                  <div className="bg-warning bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center mx-auto mb-1" style={{width: '55px', height: '55px', border: '2px solid #ffc107'}}>
                    <i className={`${cat.icon || 'fas fa-tag'} text-warning fs-5`}></i>
                  </div>
                  <p className="mb-0 text-dark fw-semibold" style={{fontSize: '0.7rem', lineHeight: '1.1'}}>{cat.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient py-3" style={{background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
        <div className="container-fluid px-2">
          <div className="row g-2">
            <div className="col-6">
              <Link to="/products?sort=deals" className="card border-0 shadow-sm text-decoration-none h-100">
                <div className="card-body p-2 text-center">
                  <i className="fas fa-fire text-danger fs-4 mb-1"></i>
                  <p className="mb-0 fw-bold text-dark" style={{fontSize: '0.8rem'}}>Hot Deals</p>
                </div>
              </Link>
            </div>
            <div className="col-6">
              <Link to="/products?sort=new" className="card border-0 shadow-sm text-decoration-none h-100">
                <div className="card-body p-2 text-center">
                  <i className="fas fa-star text-warning fs-4 mb-1"></i>
                  <p className="mb-0 fw-bold text-dark" style={{fontSize: '0.8rem'}}>New Arrivals</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container-fluid px-2 py-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0"><i className="fas fa-bolt text-warning me-2"></i>Featured Products</h5>
          <Link to="/products" className="btn btn-sm btn-warning shadow-sm" style={{borderRadius: '20px'}}>View All</Link>
        </div>
        
        <div className="row g-2">
          {loading ? (
            [...Array(6)].map((_, i) => (
              <div key={i} className="col-6">
                <div className="card border-0 shadow-sm">
                  <div className="bg-secondary placeholder-glow" style={{height: '150px', borderRadius: '8px 8px 0 0'}}></div>
                  <div className="card-body p-2">
                    <div className="placeholder-glow">
                      <div className="placeholder bg-secondary rounded mb-2" style={{height: '15px', width: '100%'}}></div>
                      <div className="placeholder bg-secondary rounded mb-2" style={{height: '15px', width: '80%'}}></div>
                      <div className="placeholder bg-secondary rounded" style={{height: '25px', width: '60%'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            products.map((product, index) => {
              const discount = product.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
              return (
                <div key={product._id} className="col-6" style={{animation: `fadeInUp 0.5s ease ${index * 0.1}s both`}}>
                  <div className="card h-100 border-0 shadow-sm" style={{borderRadius: '12px', overflow: 'hidden', transition: 'transform 0.2s'}}>
                    {discount > 0 && (
                      <span className="position-absolute top-0 start-0 m-2 badge bg-danger shadow-sm" style={{fontSize: '0.65rem', zIndex: 1, borderRadius: '8px'}}>
                        {discount}% OFF
                      </span>
                    )}
                    {product.stock <= 5 && product.stock > 0 && (
                      <span className="position-absolute top-0 end-0 m-2 badge bg-warning text-dark shadow-sm" style={{fontSize: '0.6rem', zIndex: 1}}>
                        <i className="fas fa-bolt"></i> {product.stock} left
                      </span>
                    )}
                    <Link to={`/product/${product._id}`}>
                      <div style={{position: 'relative', overflow: 'hidden'}}>
                        <img src={product.images?.[0]} className="card-img-top" alt={product.name} style={{height: '150px', objectFit: 'cover', transition: 'transform 0.3s'}} onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'} onMouseOut={(e) => e.target.style.transform = 'scale(1)'} />
                      </div>
                    </Link>
                    <div className="card-body p-2">
                      <Link to={`/product/${product._id}`} className="text-decoration-none">
                        <h6 className="text-dark mb-1" style={{fontSize: '0.8rem', height: '2.4rem', overflow: 'hidden', lineHeight: '1.2'}}>{product.name}</h6>
                      </Link>
                      <div className="d-flex align-items-center mb-1">
                        <span className="badge bg-warning text-dark me-1" style={{fontSize: '0.65rem', borderRadius: '6px'}}>
                          <i className="fas fa-star"></i> {product.rating || 4.5}
                        </span>
                        <small className="text-muted" style={{fontSize: '0.65rem'}}>({product.reviews || 0})</small>
                      </div>
                      <div className="mb-2">
                        <span className="fw-bold text-warning" style={{fontSize: '0.95rem'}}>₹{product.price?.toLocaleString()}</span>
                        {product.originalPrice && (
                          <span className="text-muted text-decoration-line-through ms-1" style={{fontSize: '0.7rem'}}>
                            ₹{product.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <button 
                        className="btn btn-warning btn-sm w-100 fw-bold py-1 shadow-sm" 
                        style={{fontSize: '0.75rem', borderRadius: '8px'}}
                        onClick={(e) => {
                          e.preventDefault();
                          handleAddToCart(product);
                        }}
                        disabled={product.stock === 0}
                      >
                        {product.stock === 0 ? <><i className="fas fa-times"></i> Out of Stock</> : <><i className="fas fa-cart-plus"></i> Add to Cart</>}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Trust Badges */}
      <div className="bg-white py-4 shadow-sm mt-3">
        <div className="container-fluid px-2">
          <h6 className="fw-bold text-center mb-3">Why Shop With Us?</h6>
          <div className="row g-3 text-center">
            <div className="col-6">
              <div className="p-2 rounded" style={{background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)'}}>
                <i className="fas fa-shield-alt text-success fs-3 mb-1"></i>
                <p className="mb-0 fw-semibold" style={{fontSize: '0.75rem'}}>100% Secure</p>
              </div>
            </div>
            <div className="col-6">
              <div className="p-2 rounded" style={{background: 'linear-gradient(135deg, #e3f2fd, #bbdefb)'}}>
                <i className="fas fa-undo text-primary fs-3 mb-1"></i>
                <p className="mb-0 fw-semibold" style={{fontSize: '0.75rem'}}>Easy Returns</p>
              </div>
            </div>
            <div className="col-6">
              <div className="p-2 rounded" style={{background: 'linear-gradient(135deg, #fff3e0, #ffe0b2)'}}>
                <i className="fas fa-shipping-fast text-warning fs-3 mb-1"></i>
                <p className="mb-0 fw-semibold" style={{fontSize: '0.75rem'}}>Fast Shipping</p>
              </div>
            </div>
            <div className="col-6">
              <div className="p-2 rounded" style={{background: 'linear-gradient(135deg, #e1f5fe, #b3e5fc)'}}>
                <i className="fas fa-headset text-info fs-3 mb-1"></i>
                <p className="mb-0 fw-semibold" style={{fontSize: '0.75rem'}}>24/7 Support</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="position-fixed bottom-0 end-0 m-3" style={{zIndex: 1040}}>
        {showBackToTop && (
          <button 
            className="btn btn-warning rounded-circle shadow-lg mb-2 d-block"
            style={{width: '50px', height: '50px', animation: 'fadeIn 0.3s'}}  
            onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
          >
            <i className="fas fa-arrow-up"></i>
          </button>
        )}
      </div>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .card:active {
          transform: scale(0.98);
        }
      `}</style>
    </div>
  );
};

// Add padding bottom for mobile navigation
const style = document.createElement('style');
style.textContent = `
  @media (max-width: 767px) {
    body { padding-bottom: 70px; }
  }
`;
if (!document.querySelector('style[data-mobile-padding]')) {
  style.setAttribute('data-mobile-padding', 'true');
  document.head.appendChild(style);
}

export default MobileHome;
