import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../user/context/CartContext';
import { useAuth } from '../../user/context/AuthContext';
import MobileHeader from '../components/MobileHeader';
import MobileProductCard from '../components/MobileProductCard';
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

  useEffect(() => {
    const setupListeners = async () => {
      try {
        const { getDatabase, ref, onValue } = await import('firebase/database');
        const db = getDatabase();
        
        onValue(ref(db, 'homepage'), (snapshot) => {
          setConfig(snapshot.val() || {});
        });
        
        onValue(ref(db, 'products'), (snapshot) => {
          const data = snapshot.val() || {};
          setProducts(Object.keys(data).map(id => ({ id, _id: id, ...data[id] })));
        });

        onValue(ref(db, 'categories'), (snapshot) => {
          const data = snapshot.val() || {};
          setCategories(Object.keys(data).map(id => ({ id, ...data[id] })).sort((a, b) => (a.order || 0) - (b.order || 0)));
        });

        onValue(ref(db, 'offerBanners'), (snapshot) => {
          const data = snapshot.val() || {};
          setOfferBanners(Object.keys(data).map(id => ({ id, ...data[id] })).sort((a, b) => a.position - b.position));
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
      navigate(`/login?redirect=/product/${product._id}`);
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
    <div style={{paddingTop: '60px', background: '#f1f3f6'}}>
      <MobileHeader title="Wing Hobbies" />

      {/* Announcement Strip */}
      {config?.announcement?.enabled && (
        <div className="text-center py-2" style={{background: config.announcement.bgColor || '#ffc107', color: config.announcement.textColor || '#000'}}>
          <small className="fw-bold">{config.announcement.text}</small>
        </div>
      )}

      {/* Hero Banner */}
      {config?.hero?.enabled !== false && (
        <div className="bg-white mb-2">
          <Link to={config?.hero?.slides?.[0]?.link || '/products'}>
            <img src={config?.hero?.slides?.[0]?.image || 'https://images-eu.ssl-images-amazon.com/images/G/31/sudipta/GW/BAU/low_1._CB777991903_.jpg'} className="w-100" alt="Hero" style={{height: '180px', objectFit: 'cover'}} />
          </Link>
        </div>
      )}

      {/* Category Circles */}
      <div className="bg-white py-3 mb-2">
        <div className="d-flex gap-2 px-2" style={{overflowX: 'auto', scrollbarWidth: 'none'}}>
          {categories.map(cat => (
            <Link key={cat.id} to={`/products?category=${cat.slug}`} className="text-decoration-none text-center" style={{minWidth: '70px'}}>
              <div className="bg-light rounded-circle d-flex align-items-center justify-content-center mx-auto mb-1" style={{width: '60px', height: '60px', border: '2px solid #ffc107'}}>
                <i className={`${cat.icon || 'fas fa-tag'} text-warning fs-4`}></i>
              </div>
              <small className="text-dark d-block" style={{fontSize: '0.7rem', lineHeight: '1.1'}}>{cat.name}</small>
            </Link>
          ))}
        </div>
      </div>

      {/* Offer Banners Carousel */}
      {offerBanners.length > 0 && (
        <div className="bg-white mb-2 py-2">
          <div className="d-flex gap-2 px-2" style={{overflowX: 'auto', scrollbarWidth: 'none'}}>
            {offerBanners.map((banner) => (
              <Link key={banner.id} to={banner.link} style={{minWidth: '90%', flex: '0 0 90%'}}>
                <img src={banner.imageUrl} className="rounded" style={{width: '100%', height: '140px', objectFit: 'cover'}} alt={banner.title} />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Hot Deals */}
      {getSectionEnabled('deals') && getDeals().length > 0 && (
        <div className="bg-white mb-2 py-3">
          <div className="px-2">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">
                <i className="fas fa-fire text-danger me-2"></i>Top Deals
              </h6>
              <Link to="/products?sort=deals" className="text-warning fw-bold" style={{fontSize: '0.85rem'}}>VIEW ALL</Link>
            </div>
            <div className="d-flex gap-2" style={{overflowX: 'auto', scrollbarWidth: 'none'}}>
              {getDeals().map((product) => (
                <div key={product.id} style={{minWidth: '140px', flex: '0 0 140px'}}>
                  <Link to={`/product/${product.id}`} className="text-decoration-none">
                    <div className="border rounded">
                      <img src={product.image} alt={product.name} style={{width: '100%', height: '140px', objectFit: 'cover'}} />
                      <div className="p-2">
                        <p className="mb-1 text-dark" style={{fontSize: '0.75rem', lineHeight: '1.2', height: '32px', overflow: 'hidden'}}>{product.name.substring(0, 40)}</p>
                        <p className="mb-0 fw-bold text-dark">₹{product.price?.toLocaleString()}</p>
                        {product.discount > 0 && (
                          <span className="badge bg-success" style={{fontSize: '0.65rem'}}>{product.discount}% OFF</span>
                        )}
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Featured Products Grid */}
      {getSectionEnabled('featured') && getFeaturedProducts().length > 0 && (
        <div className="bg-white mb-2 py-3">
          <div className="px-2">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">
                <i className="fas fa-star text-warning me-2"></i>Featured Products
              </h6>
              <Link to="/products?filter=featured" className="text-warning fw-bold" style={{fontSize: '0.85rem'}}>VIEW ALL</Link>
            </div>
            <div className="row g-2">
              {getFeaturedProducts().map((product) => (
                <div key={product.id} className="col-6">
                  <MobileProductCard product={product} onAddToCart={handleAddToCart} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Motors Section */}
      {getProductsByCategory('motors-escs').length > 0 && (
        <div className="bg-white mb-2 py-3">
          <div className="px-2">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">
                <i className="fas fa-cog text-warning me-2"></i>Motors & ESCs
              </h6>
              <Link to="/products?category=motors-escs" className="text-warning fw-bold" style={{fontSize: '0.85rem'}}>VIEW ALL</Link>
            </div>
            <div className="row g-2">
              {getProductsByCategory('motors-escs').map((product) => (
                <div key={product.id} className="col-6">
                  <MobileProductCard product={product} onAddToCart={handleAddToCart} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Batteries Section */}
      {getProductsByCategory('batteries-chargers').length > 0 && (
        <div className="bg-white mb-2 py-3">
          <div className="px-2">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">
                <i className="fas fa-battery-full text-warning me-2"></i>Batteries & Chargers
              </h6>
              <Link to="/products?category=batteries-chargers" className="text-warning fw-bold" style={{fontSize: '0.85rem'}}>VIEW ALL</Link>
            </div>
            <div className="row g-2">
              {getProductsByCategory('batteries-chargers').map((product) => (
                <div key={product.id} className="col-6">
                  <MobileProductCard product={product} onAddToCart={handleAddToCart} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Trust Badges */}
      {config?.features && (
        <div className="bg-white py-3 mb-2">
          <div className="px-2">
            <div className="row g-2">
              {config.features.freeShipping?.enabled && (
                <div className="col-3 text-center">
                  <i className={`fas ${config.features.freeShipping.icon} text-warning fs-4 mb-1`}></i>
                  <p className="mb-0" style={{fontSize: '0.65rem', lineHeight: '1.2'}}>{config.features.freeShipping.text}</p>
                </div>
              )}
              {config.features.returns?.enabled && (
                <div className="col-3 text-center">
                  <i className={`fas ${config.features.returns.icon} text-warning fs-4 mb-1`}></i>
                  <p className="mb-0" style={{fontSize: '0.65rem', lineHeight: '1.2'}}>{config.features.returns.text}</p>
                </div>
              )}
              {config.features.secure?.enabled && (
                <div className="col-3 text-center">
                  <i className={`fas ${config.features.secure.icon} text-warning fs-4 mb-1`}></i>
                  <p className="mb-0" style={{fontSize: '0.65rem', lineHeight: '1.2'}}>{config.features.secure.text}</p>
                </div>
              )}
              {config.features.support?.enabled && (
                <div className="col-3 text-center">
                  <i className={`fas ${config.features.support.icon} text-warning fs-4 mb-1`}></i>
                  <p className="mb-0" style={{fontSize: '0.65rem', lineHeight: '1.2'}}>{config.features.support.text}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-dark text-white py-4 mt-3">
        <div className="px-3 text-center">
          <h5 className="fw-bold text-warning mb-2">WING HOBBIES</h5>
          <p className="text-muted mb-3" style={{fontSize: '0.85rem'}}>Premium RC Parts & Components</p>
          <div className="d-flex justify-content-center gap-3 mb-3">
            <Link to="/products" className="text-white text-decoration-none small">Products</Link>
            <Link to="/contact" className="text-white text-decoration-none small">Contact</Link>
            <Link to="/about" className="text-white text-decoration-none small">About</Link>
          </div>
          <p className="mb-0 text-muted" style={{fontSize: '0.75rem'}}>© 2024 Wing Hobbies. All rights reserved.</p>
        </div>
      </footer>

      <div style={{height: '70px'}}></div>

      <style>{`
        *::-webkit-scrollbar { display: none; }
        * { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default MobileHomePage;
