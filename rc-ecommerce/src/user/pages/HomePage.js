import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import toast from '../../utils/toast';

const HomePage = () => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [config, setConfig] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [offerBanners, setOfferBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const setupListeners = async () => {
      try {
        const { getDatabase, ref, onValue } = await import('firebase/database');
        const db = getDatabase();
        
        onValue(ref(db, 'homepage'), (snapshot) => {
          const data = snapshot.val() || {};
          setConfig(data);
        });
        
        onValue(ref(db, 'homepage/offerBanners'), (snapshot) => {
          const data = snapshot.val() || {};
          let banners = Array.isArray(data) ? data : Object.values(data);
          setOfferBanners(banners.filter(b => b.enabled));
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
        console.error('HomePage setup error:', error);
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

  const getProductsByCategory = (categorySlug, limit = 4) => {
    return products.filter(p => p.category === categorySlug).slice(0, limit);
  };

  const getFeaturedProducts = (limit = 8) => {
    return products.filter(p => p.featured).slice(0, limit);
  };

  const getNewArrivals = (limit = 8) => {
    return products.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, limit);
  };

  const getDeals = (limit = 4) => {
    return products.filter(p => p.discount > 0).sort((a, b) => b.discount - a.discount).slice(0, limit);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{minHeight: '80vh'}}>
        <div className="text-center">
          <div className="spinner-border text-warning" style={{width: '3rem', height: '3rem'}}></div>
          <p className="mt-3 text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{minHeight: '80vh'}}>
        <div className="text-center">
          <div className="spinner-border text-warning" style={{width: '3rem', height: '3rem'}}></div>
          <p className="mt-3 text-muted">Loading configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light">
      {/* Announcement Bar */}
      {config?.announcement?.enabled && (
        <div className="text-center py-2" style={{background: config.announcement.bgColor || '#ffc107', color: config.announcement.textColor || '#000'}}>
          <small className="fw-bold">{config.announcement.text}</small>
        </div>
      )}

      {/* Hero Section */}
      {config?.hero?.enabled !== false && (
        <div className="bg-dark text-white py-5" style={{background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)'}}>
          <div className="container">
            <div className="row align-items-center">
              <div className="col-md-6">
                {config.hero?.badge && config.hero.badge.trim() && (
                  <span className="badge bg-warning text-dark mb-3 px-3 py-2">
                    <i className="fas fa-bolt me-1"></i>{config.hero.badge}
                  </span>
                )}
                <h1 className="display-4 fw-bold mb-3">
                  {(config.hero?.slides && config.hero.slides[0]?.title) || 'Premium RC Parts & Components'}
                </h1>
                <p className="lead mb-4">
                  {(config.hero?.slides && config.hero.slides[0]?.subtitle) || 'High-performance motors, batteries, ESCs, servos, and complete RC systems for enthusiasts'}
                </p>
                <div className="d-flex gap-3">
                  <Link 
                    to={(config.hero?.slides && config.hero.slides[0]?.link) || '/products'} 
                    className="btn btn-warning btn-lg fw-bold px-4"
                  >
                    {(config.hero?.slides && config.hero.slides[0]?.cta) || 'Shop Now'} <i className="fas fa-arrow-right ms-2"></i>
                  </Link>
                  {config.hero?.secondaryBtn && config.hero.secondaryBtn.trim() && (
                    <Link to={config.hero.secondaryBtnLink || '/products'} className="btn btn-outline-light btn-lg px-4">
                      {config.hero.secondaryBtn}
                    </Link>
                  )}
                </div>
              </div>
              <div className="col-md-6">
                <img 
                  src={(config.hero?.slides && config.hero.slides[0]?.image) || 'https://images-eu.ssl-images-amazon.com/images/G/31/sudipta/GW/BAU/low_1._CB777991903_.jpg'} 
                  alt="RC Models" 
                  className="img-fluid rounded shadow-lg" 
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Features Bar */}
      {config?.features && (
        <div className="bg-white py-3 border-bottom">
          <div className="container">
            <div className="row text-center">
              {config.features.freeShipping?.enabled && (
                <div className="col-md-3 col-6 mb-3 mb-md-0">
                  <i className={`fas ${config.features.freeShipping.icon} text-warning fs-4 mb-2`}></i>
                  <p className="mb-0 small fw-bold">{config.features.freeShipping.text}</p>
                </div>
              )}
              {config.features.support?.enabled && (
                <div className="col-md-3 col-6 mb-3 mb-md-0">
                  <i className={`fas ${config.features.support.icon} text-warning fs-4 mb-2`}></i>
                  <p className="mb-0 small fw-bold">{config.features.support.text}</p>
                </div>
              )}
              {config.features.returns?.enabled && (
                <div className="col-md-3 col-6">
                  <i className={`fas ${config.features.returns.icon} text-warning fs-4 mb-2`}></i>
                  <p className="mb-0 small fw-bold">{config.features.returns.text}</p>
                </div>
              )}
              {config.features.secure?.enabled && (
                <div className="col-md-3 col-6">
                  <i className={`fas ${config.features.secure.icon} text-warning fs-4 mb-2`}></i>
                  <p className="mb-0 small fw-bold">{config.features.secure.text}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="container py-5">
        {/* Ad Zone 1 - Top Banner */}
        {config?.ads?.zone1?.enabled && (
          <section className="mb-5">
            <Link to={config.ads.zone1.link || '#'} className="text-decoration-none">
              <img src={config.ads.zone1.image} alt="Advertisement" className="img-fluid w-100 rounded shadow-sm" style={{maxHeight: '150px', objectFit: 'cover'}} />
            </Link>
          </section>
        )}

        {/* Categories Grid */}
        {getSectionEnabled('categories') && categories.length > 0 && (
          <section className="mb-5">
            <div className="text-center mb-4">
              <h2 className="fw-bold">{config?.categorySection?.title || 'Shop by Category'}</h2>
              <p className="text-muted">{config?.categorySection?.subtitle || 'Browse our complete range of RC parts and components'}</p>
            </div>
            <div className="row g-3">
              {categories.map((cat) => (
                <div key={cat.id} className="col-lg-3 col-md-4 col-6">
                  <Link to={`/products?category=${cat.slug}`} className="text-decoration-none">
                    <div className="card h-100 border-0 shadow-sm text-center p-3 hover-lift" style={{transition: 'all 0.3s'}}>
                      <i className={`fas ${cat.icon || 'fa-box'} text-warning fs-1 mb-2`}></i>
                      <h6 className="fw-bold text-dark mb-1">{cat.name}</h6>
                      <small className="text-muted">{cat.description || 'View Products'}</small>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Ad Zone 2 - Mid Page */}
        {config?.ads?.zone2?.enabled && (
          <section className="mb-5">
            <div className="row g-3">
              <div className="col-md-6">
                <Link to={config.ads.zone2.link || '#'}>
                  <img src={config.ads.zone2.image} alt="Ad" className="img-fluid w-100 rounded shadow-sm" style={{height: '200px', objectFit: 'cover'}} />
                </Link>
              </div>
              {config.ads.zone3?.enabled && (
                <div className="col-md-6">
                  <Link to={config.ads.zone3.link || '#'}>
                    <img src={config.ads.zone3.image} alt="Ad" className="img-fluid w-100 rounded shadow-sm" style={{height: '200px', objectFit: 'cover'}} />
                  </Link>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Sale Banner */}
        {config?.saleBanner?.enabled && (
          <section className="mb-5">
            <Link to={config.saleBanner.link || '/products'}>
              <img src={config.saleBanner.image} alt="Sale" className="img-fluid w-100 rounded shadow-sm" style={{maxHeight: '400px', objectFit: 'cover'}} />
            </Link>
          </section>
        )}

        {/* Featured Products */}
        {getSectionEnabled('featured') && getFeaturedProducts().length > 0 && (
          <section className="mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h3 className="fw-bold mb-1">
                  <i className="fas fa-star text-warning me-2"></i>Featured Products
                </h3>
                <p className="text-muted mb-0">Hand-picked premium components</p>
              </div>
              <Link to="/products?filter=featured" className="btn btn-outline-warning">View All</Link>
            </div>
            <div className="row g-4">
              {getFeaturedProducts().map((product) => (
                <div key={product.id} className="col-lg-3 col-md-4 col-6">
                  <ProductCard product={product} onAddToCart={handleAddToCart} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Offer Banners */}
        {offerBanners.length > 0 && (
          <section className="mb-5">
            <div className="row g-4">
              {offerBanners.map((banner) => {
                const cleanUrl = banner.imageUrl?.replace(/&amp;/g, '&');
                return (
                  <div key={banner.id} className="col-md-6">
                    <Link to={banner.link || '/products'} className="text-decoration-none">
                      <div className="card border-0 shadow-sm overflow-hidden hover-lift" style={{transition: 'all 0.3s'}}>
                        {cleanUrl && <img src={cleanUrl} alt={banner.title} className="card-img-top" style={{height: '250px', objectFit: 'cover'}} />}
                        <div className="card-body text-center" style={{background: banner.bgColor || '#fff', color: banner.textColor || '#000'}}>
                          <h5 className="fw-bold">{banner.title}</h5>
                          <p className="text-muted mb-0">{banner.description}</p>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Motor Collection */}
        {getProductsByCategory('motors-escs').length > 0 && (
          <section className="mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h3 className="fw-bold mb-1">
                  <i className="fas fa-cog text-warning me-2"></i>Brushless Motors & ESCs
                </h3>
                <p className="text-muted mb-0">High-performance motors for all applications</p>
              </div>
              <Link to="/products?category=motors-escs" className="btn btn-outline-warning">View All</Link>
            </div>
            <div className="row g-4">
              {getProductsByCategory('motors-escs').map((product) => (
                <div key={product.id} className="col-lg-3 col-md-4 col-6">
                  <ProductCard product={product} onAddToCart={handleAddToCart} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Battery Collection */}
        {getProductsByCategory('batteries-chargers').length > 0 && (
          <section className="mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h3 className="fw-bold mb-1">
                  <i className="fas fa-battery-full text-warning me-2"></i>LiPo Batteries & Chargers
                </h3>
                <p className="text-muted mb-0">Premium power solutions for your RC models</p>
              </div>
              <Link to="/products?category=batteries-chargers" className="btn btn-outline-warning">View All</Link>
            </div>
            <div className="row g-4">
              {getProductsByCategory('batteries-chargers').map((product) => (
                <div key={product.id} className="col-lg-3 col-md-4 col-6">
                  <ProductCard product={product} onAddToCart={handleAddToCart} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Servo Collection */}
        {getProductsByCategory('radios-servos').length > 0 && (
          <section className="mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h3 className="fw-bold mb-1">
                  <i className="fas fa-microchip text-warning me-2"></i>Radio Systems & Servos
                </h3>
                <p className="text-muted mb-0">Precision control for your RC models</p>
              </div>
              <Link to="/products?category=radios-servos" className="btn btn-outline-warning">View All</Link>
            </div>
            <div className="row g-4">
              {getProductsByCategory('radios-servos').map((product) => (
                <div key={product.id} className="col-lg-3 col-md-4 col-6">
                  <ProductCard product={product} onAddToCart={handleAddToCart} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* New Arrivals */}
        {getSectionEnabled('newArrivals') && getNewArrivals().length > 0 && (
          <section className="mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h3 className="fw-bold mb-1">
                  <i className="fas fa-sparkles text-warning me-2"></i>New Arrivals
                </h3>
                <p className="text-muted mb-0">Latest products just added</p>
              </div>
              <Link to="/products?sort=new" className="btn btn-outline-warning">View All</Link>
            </div>
            <div className="row g-4">
              {getNewArrivals().map((product) => (
                <div key={product.id} className="col-lg-3 col-md-4 col-6">
                  <ProductCard product={product} onAddToCart={handleAddToCart} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Why Choose Us */}
        {getSectionEnabled('compatibility') && (
          <section className="mb-5">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-5">
                <div className="text-center mb-4">
                  <h3 className="fw-bold">Why Choose Wing Hobbies?</h3>
                  <p className="text-muted">Your trusted partner for RC components</p>
                </div>
                <div className="row g-4 text-center">
                  <div className="col-md-3 col-6">
                    <div className="p-3">
                      <i className="fas fa-certificate text-warning fs-1 mb-3"></i>
                      <h6 className="fw-bold">Authentic Products</h6>
                      <small className="text-muted">100% genuine components</small>
                    </div>
                  </div>
                  <div className="col-md-3 col-6">
                    <div className="p-3">
                      <i className="fas fa-tools text-warning fs-1 mb-3"></i>
                      <h6 className="fw-bold">Expert Support</h6>
                      <small className="text-muted">Technical assistance available</small>
                    </div>
                  </div>
                  <div className="col-md-3 col-6">
                    <div className="p-3">
                      <i className="fas fa-shipping-fast text-warning fs-1 mb-3"></i>
                      <h6 className="fw-bold">Fast Delivery</h6>
                      <small className="text-muted">Quick shipping nationwide</small>
                    </div>
                  </div>
                  <div className="col-md-3 col-6">
                    <div className="p-3">
                      <i className="fas fa-shield-alt text-warning fs-1 mb-3"></i>
                      <h6 className="fw-bold">Secure Payment</h6>
                      <small className="text-muted">Safe & encrypted checkout</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Ad Zone 4 - Bottom Banner */}
        {config?.ads?.zone4?.enabled && (
          <section className="mb-5">
            <Link to={config.ads.zone4.link || '#'}>
              <img src={config.ads.zone4.image} alt="Advertisement" className="img-fluid w-100 rounded shadow-sm" style={{maxHeight: '150px', objectFit: 'cover'}} />
            </Link>
          </section>
        )}

        {/* Newsletter */}
        {getSectionEnabled('newsletter') && (
          <section className="mb-5">
            <div className="card border-0 shadow-sm" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
              <div className="card-body p-5 text-center text-white">
                <i className="fas fa-envelope fs-1 mb-3"></i>
                <h3 className="fw-bold mb-2">Subscribe to Our Newsletter</h3>
                <p className="mb-4">Get exclusive deals, new product alerts, and RC tips</p>
                <div className="row justify-content-center">
                  <div className="col-md-6">
                    <div className="input-group">
                      <input type="email" className="form-control form-control-lg" placeholder="Enter your email" />
                      <button className="btn btn-warning btn-lg fw-bold px-4">Subscribe</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      <style>{`
        .hover-lift:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.15) !important;
        }
      `}</style>
    </div>
  );
};

export default HomePage;
