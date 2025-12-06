import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [sidebarConfig, setSidebarConfig] = useState(null);
  const { addToCart } = useCart();
  const { addToWishlist } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const setupListeners = async () => {
      try {
        const { getDatabase, ref, onValue } = await import('firebase/database');
        const db = getDatabase();
        
        onValue(ref(db, 'homepage/sidebar'), (snapshot) => {
          setSidebarConfig(snapshot.val() || {});
        });
        
        onValue(ref(db, 'products'), (snapshot) => {
          const data = snapshot.val() || {};
          const productsList = Object.keys(data).map(id => ({ _id: id, ...data[id] }));
          const featured = productsList.filter(p => p.featured === true).slice(0, 3);
          setFeaturedProducts(featured);
        });
      } catch (error) {
        console.error('Error:', error);
      }
    };
    setupListeners();
  }, []);
  return (
    <div className="position-sticky" style={{top: '80px'}}>
      {/* Custom Banner */}
      {sidebarConfig?.banner?.enabled && (
        <div className="card border-0 shadow-sm mb-3">
          <Link to={sidebarConfig.banner.link || '/products'}>
            <img src={sidebarConfig.banner.image} alt="Banner" className="img-fluid rounded" style={{width: '100%', objectFit: 'cover'}} />
          </Link>
        </div>
      )}

      {/* Today's Deals */}
      {featuredProducts.length > 0 && (
        <div className="card border-0 shadow-sm mb-3">
          <div className="card-header bg-dark text-white">
            <h6 className="mb-0 fw-bold">
              <i className="fas fa-fire text-warning me-2"></i>Today's Deals
            </h6>
          </div>
          <div className="card-body p-2">
            {featuredProducts.map((product) => (
              <div key={product.id || product._id} className="position-relative mb-2 border-bottom pb-2" style={{cursor: 'pointer'}}>
                <div className="d-flex align-items-center">
                  <Link to={`/product/${product._id}`}>
                    <img 
                      src={product.images?.[0] || 'https://via.placeholder.com/50'} 
                      alt={product.name} 
                      className="rounded" 
                      style={{width: '60px', height: '60px', objectFit: 'cover'}} 
                    />
                  </Link>
                  <div className="ms-2 flex-grow-1">
                    <Link to={`/product/${product._id}`} className="text-decoration-none">
                      <p className="mb-0 small text-dark fw-semibold" style={{fontSize: '0.8rem', lineHeight: '1.2', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', whiteSpace: 'normal'}}>
                        {product.name}
                      </p>
                    </Link>
                    <div className="d-flex align-items-center mb-1">
                      <span className="badge bg-warning text-dark me-1" style={{fontSize: '0.65rem'}}>
                        {product.rating || 4.5} ★
                      </span>
                    </div>
                      <div className="d-flex align-items-center justify-content-between">
                      <span className="text-warning fw-bold" style={{fontSize: '0.9rem'}}>₹{product.price?.toLocaleString()}</span>
                      <div className="d-flex gap-1">
                        <button 
                          className="btn btn-sm btn-warning" 
                          style={{fontSize: '0.7rem', padding: '0.15rem 0.4rem'}}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (!user) {
                              navigate(`/login?redirect=/product/${product._id}`);
                              return;
                            }
                            addToCart(product);
                          }}
                          title="Add to Cart"
                        >
                          <i className="fas fa-cart-plus"></i>
                        </button>
                        <button 
                          className="btn btn-sm btn-outline-danger" 
                          style={{fontSize: '0.7rem', padding: '0.15rem 0.4rem'}}
                          onClick={(e) => {
                            e.preventDefault();
                            addToWishlist(product);
                          }}
                          title="Add to Wishlist"
                        >
                          <i className="fas fa-heart"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Secondary Banner */}
      {sidebarConfig?.banner2?.enabled && (
        <div className="card border-0 shadow-sm mb-3">
          <Link to={sidebarConfig.banner2.link || '/products'}>
            <img src={sidebarConfig.banner2.image} alt="Banner" className="img-fluid rounded" style={{width: '100%', objectFit: 'cover'}} />
          </Link>
        </div>
      )}

      {/* Clearance Sale Banner */}
      {sidebarConfig?.clearanceSale?.enabled && (
        <div className="card border-0 shadow-sm mb-3">
          <Link to={sidebarConfig.clearanceSale.link || '/products'}>
            <img src={sidebarConfig.clearanceSale.image} alt="Clearance Sale" className="img-fluid rounded" style={{width: '100%', objectFit: 'cover'}} />
          </Link>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
