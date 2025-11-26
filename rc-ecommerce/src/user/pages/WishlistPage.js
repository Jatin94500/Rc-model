import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { wishlistAPI } from '../../utils/api';
import toast from '../../utils/toast';
import LoadingSpinner from '../components/LoadingSpinner';

const WishlistPage = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [wishlistData, setWishlistData] = useState({ data: [], pagination: {}, summary: {} });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchWishlist();
  }, [user, currentPage]);

  const fetchWishlist = async () => {
    if (!token) return;
    
    setLoading(true);
    try {
      const response = await wishlistAPI.get({ 
        page: currentPage, 
        limit: 12,
        includeProducts: 'true'
      }, token);
      setWishlistData(response.data || { data: [], pagination: {}, summary: {} });
    } catch (error) {
      console.error('Error fetching wishlist:', error);
      toast.error('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (product) => {
    if (!product?.productId) return;
    
    setActionLoading(prev => ({ ...prev, [product.productId]: true }));
    try {
      await addToCart({
        _id: product.productId,
        name: product.product?.name,
        price: product.product?.price,
        image: product.product?.images?.[0],
        images: product.product?.images,
        quantity: 1
      });
      toast.success('Added to cart!');
    } catch (error) {
      toast.error('Failed to add to cart');
    } finally {
      setActionLoading(prev => ({ ...prev, [product.productId]: false }));
    }
  };

  const handleRemove = async (productId) => {
    setActionLoading(prev => ({ ...prev, [productId]: true }));
    try {
      await wishlistAPI.remove(productId, token);
      toast.success('Removed from wishlist');
      fetchWishlist(); // Refresh the list
    } catch (error) {
      toast.error('Failed to remove from wishlist');
    } finally {
      setActionLoading(prev => ({ ...prev, [productId]: false }));
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Clear all items from wishlist?')) return;
    
    setLoading(true);
    try {
      await wishlistAPI.clear(token);
      toast.success('Wishlist cleared');
      fetchWishlist();
    } catch (error) {
      toast.error('Failed to clear wishlist');
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  const wishlistItems = wishlistData.data || [];
  const totalItems = wishlistData.summary?.totalItems || 0;

  return (
    <>
      <div className="bg-light py-5" style={{minHeight: '80vh'}}>
        <div className="container">
          <div className="row g-4">
            {/* Sidebar */}
            <div className="col-md-3">
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center p-4">
                  <img src={user.avatar} alt={user.name} className="rounded-circle mb-3" width="100" height="100" />
                  <h5 className="fw-bold mb-1">{user.name}</h5>
                  <p className="text-muted small mb-0">{user.email}</p>
                </div>
              </div>

              <div className="card border-0 shadow-sm mt-3">
                <div className="list-group list-group-flush">
                  <Link to="/profile" className="list-group-item list-group-item-action">
                    <i className="fas fa-user me-2"></i>My Profile
                  </Link>
                  <Link to="/orders" className="list-group-item list-group-item-action">
                    <i className="fas fa-shopping-bag me-2"></i>My Orders
                  </Link>
                  <Link to="/wishlist" className="list-group-item list-group-item-action active bg-warning border-0">
                    <i className="fas fa-heart me-2"></i>Wishlist
                  </Link>
                  <Link to="/addresses" className="list-group-item list-group-item-action">
                    <i className="fas fa-map-marker-alt me-2"></i>Addresses
                  </Link>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="col-md-9">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-dark text-white">
                  <h5 className="mb-0 fw-bold">
                    <i className="fas fa-heart me-2 text-warning"></i>My Wishlist ({totalItems})
                  </h5>
                </div>
                <div className="card-body p-4">
                  {wishlistItems.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="fas fa-heart-broken display-1 text-muted mb-3"></i>
                      <h4 className="text-muted mb-3">Your wishlist is empty</h4>
                      <p className="text-muted mb-4">Add products you love to your wishlist</p>
                      <Link to="/products" className="btn btn-warning fw-bold">
                        <i className="fas fa-shopping-bag me-2"></i>Browse Products
                      </Link>
                    </div>
                  ) : (
                    <div className="row g-4">
                      {wishlistItems.map((item) => {
                        const product = item.product;
                        if (!product) return null;
                        
                        return (
                          <div key={item.productId} className="col-md-6 col-lg-4">
                            <div className="card h-100 border-0 shadow-sm position-relative">
                              <button
                                className="btn btn-sm btn-danger position-absolute top-0 end-0 m-2"
                                onClick={() => handleRemove(item.productId)}
                                disabled={actionLoading[item.productId]}
                                style={{zIndex: 10}}
                              >
                                {actionLoading[item.productId] ? (
                                  <span className="spinner-border spinner-border-sm" role="status"></span>
                                ) : (
                                  <i className="fas fa-times"></i>
                                )}
                              </button>
                              <Link to={`/product/${item.productId}`}>
                                <img
                                  src={product.images?.[0] || '/assets/no-image.svg'}
                                  className="card-img-top"
                                  alt={product.name}
                                  style={{height: '200px', objectFit: 'cover'}}
                                  onError={(e) => { e.target.src = '/assets/no-image.svg'; }}
                                />
                              </Link>
                              <div className="card-body">
                                <Link to={`/product/${item.productId}`} className="text-decoration-none text-dark">
                                  <h6 className="card-title mb-2" style={{minHeight: '40px', fontSize: '0.9rem'}}>
                                    {product.name}
                                  </h6>
                                </Link>
                                <div className="mb-2">
                                  <span className="badge bg-warning text-dark me-2">
                                    {product.rating || 0} ★
                                  </span>
                                  <small className="text-muted">({product.reviews || 0})</small>
                                </div>
                                <div className="mb-2">
                                  <small className="text-muted">{product.category}</small>
                                </div>
                                <div className="mb-3">
                                  <h5 className="text-warning fw-bold mb-0">₹{product.price?.toLocaleString()}</h5>
                                  {product.salePrice && product.salePrice < product.price && (
                                    <small className="text-muted text-decoration-line-through">
                                      ₹{product.price?.toLocaleString()}
                                    </small>
                                  )}
                                </div>
                                <div className="mb-2">
                                  {product.inStock ? (
                                    <small className="text-success"><i className="fas fa-check-circle me-1"></i>In Stock</small>
                                  ) : (
                                    <small className="text-danger"><i className="fas fa-times-circle me-1"></i>Out of Stock</small>
                                  )}
                                </div>
                                <button
                                  className="btn btn-warning w-100 fw-bold"
                                  onClick={() => handleAddToCart(item)}
                                  disabled={!product.inStock || actionLoading[item.productId]}
                                >
                                  {actionLoading[item.productId] ? (
                                    <><span className="spinner-border spinner-border-sm me-2" role="status"></span>Adding...</>
                                  ) : (
                                    <><i className="fas fa-cart-plus me-2"></i>{product.inStock ? 'Add to Cart' : 'Out of Stock'}</>
                                  )}
                                </button>
                                <small className="text-muted d-block mt-2">
                                  Added {new Date(item.addedAt).toLocaleDateString()}
                                </small>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {wishlistItems.length > 0 && (
                <>
                  {/* Pagination */}
                  {wishlistData.pagination?.pages > 1 && (
                    <div className="d-flex justify-content-center mt-4">
                      <nav>
                        <ul className="pagination">
                          <li className={`page-item ${!wishlistData.pagination.hasPrev ? 'disabled' : ''}`}>
                            <button 
                              className="page-link" 
                              onClick={() => setCurrentPage(prev => prev - 1)}
                              disabled={!wishlistData.pagination.hasPrev}
                            >
                              Previous
                            </button>
                          </li>
                          {[...Array(wishlistData.pagination.pages)].map((_, i) => (
                            <li key={i + 1} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                              <button 
                                className="page-link" 
                                onClick={() => setCurrentPage(i + 1)}
                              >
                                {i + 1}
                              </button>
                            </li>
                          ))}
                          <li className={`page-item ${!wishlistData.pagination.hasNext ? 'disabled' : ''}`}>
                            <button 
                              className="page-link" 
                              onClick={() => setCurrentPage(prev => prev + 1)}
                              disabled={!wishlistData.pagination.hasNext}
                            >
                              Next
                            </button>
                          </li>
                        </ul>
                      </nav>
                    </div>
                  )}
                  
                  <div className="card border-0 shadow-sm mt-4">
                    <div className="card-body p-4">
                      <div className="row align-items-center">
                        <div className="col-md-8">
                          <h6 className="fw-bold mb-2">Share Your Wishlist</h6>
                          <p className="text-muted small mb-0">Share your wishlist with friends and family</p>
                        </div>
                        <div className="col-md-4 text-md-end">
                          <button className="btn btn-outline-warning me-2">
                            <i className="fas fa-share-alt me-1"></i>Share
                          </button>
                          <button 
                            className="btn btn-outline-danger" 
                            onClick={handleClearAll}
                            disabled={loading}
                          >
                            <i className="fas fa-trash me-1"></i>Clear All
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default WishlistPage;
