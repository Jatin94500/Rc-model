import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../../user/context/CartContext';
import { useAuth } from '../../user/context/AuthContext';
import { useRecentlyViewed } from '../../user/context/RecentlyViewedContext';
import { useWishlist } from '../../user/context/WishlistContext';
import MobileHeader from '../components/MobileHeader';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const MobileProductDetailPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { addToRecentlyViewed } = useRecentlyViewed();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [showImageModal, setShowImageModal] = useState(false);
  const [pincode, setPincode] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const inWishlist = isInWishlist(id);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchProduct = async () => {
      try {
        const { getDatabase, ref, get } = await import('firebase/database');
        const db = getDatabase();
        const snapshot = await get(ref(db, `products/${id}`));
        if (snapshot.exists()) {
          const productData = { id, ...snapshot.val() };
          setProduct(productData);
          addToRecentlyViewed(productData);
          
          // Fetch reviews
          api.get(`/reviews/product/${id}`).then(res => {
            if (res.data.success) setReviews(res.data.data || []);
          }).catch(err => console.error('Error fetching reviews:', err));
          
          // Fetch suggestions
          get(ref(db, 'products')).then(snap => {
            if (snap.exists()) {
              const data = snap.val();
              const products = Object.keys(data)
                .map(key => ({ id: key, ...data[key] }))
                .filter(p => p.category === productData.category && p.id !== id)
                .slice(0, 4);
              setSuggestions(products);
            }
          }).catch(err => console.error('Error fetching suggestions:', err));
          
          setLoading(false);
        }
      } catch (error) {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/reviews/product/${id}`);
      if (res.data.success) {
        setReviews(res.data.data || []);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  const fetchSuggestions = async (category) => {
    try {
      const { getDatabase, ref, get } = await import('firebase/database');
      const db = getDatabase();
      const snapshot = await get(ref(db, 'products'));
      if (snapshot.exists()) {
        const data = snapshot.val();
        const products = Object.keys(data)
          .map(key => ({ id: key, ...data[key] }))
          .filter(p => p.category === category && p.id !== id)
          .slice(0, 4);
        setSuggestions(products);
      }
    } catch (err) {
      console.error('Error fetching suggestions:', err);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setAdding(true);
    await addToCart({ ...product, quantity });
    toast.success('🛒 Added to cart!', {
      duration: 2000,
      position: 'bottom-center',
      style: { background: '#28a745', color: '#fff', fontWeight: 'bold', borderRadius: '10px' }
    });
    setAdding(false);
  };

  const handleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (inWishlist) {
      await removeFromWishlist(id);
      toast.success('❤️ Removed from wishlist', {
        duration: 2000,
        position: 'bottom-center',
        style: { background: '#dc3545', color: '#fff', fontWeight: 'bold', borderRadius: '10px' }
      });
    } else {
      await addToWishlist(product);
      toast.success('❤️ Added to wishlist', {
        duration: 2000,
        position: 'bottom-center',
        style: { background: '#ffc107', color: '#000', fontWeight: 'bold', borderRadius: '10px' }
      });
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const token = await user.getIdToken();
      const res = await api.post('/reviews', {
        productId: id,
        rating: reviewData.rating,
        comment: reviewData.comment
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        toast.success('Review submitted successfully!');
        setReviewData({ rating: 5, comment: '' });
        setShowReviewForm(false);
        fetchReviews();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name}`,
          url: window.location.href
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div>
        <MobileHeader title="Product Details" showBack />
        <div className="p-3">
          <div className="skeleton" style={{height: '300px', marginBottom: '16px'}}></div>
          <div className="skeleton" style={{height: '30px', marginBottom: '8px'}}></div>
          <div className="skeleton" style={{height: '20px', width: '60%'}}></div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div>
        <MobileHeader title="Product Not Found" showBack />
        <div className="text-center py-5">
          <i className="fas fa-box-open fs-1 text-muted mb-3"></i>
          <p>Product not found</p>
        </div>
      </div>
    );
  }

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : product?.rating || 0;

  return (
    <div style={{paddingTop: '60px', paddingBottom: '120px'}}>
      <MobileHeader title="Product Details" onMenuClick={() => setSidebarOpen(true)} isHomePage />
      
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
      
      {/* Image Gallery */}
      <div className="bg-white position-relative">
        <img 
          src={product.images?.[selectedImage] || product.image} 
          alt={product.name} 
          className="w-100" 
          style={{height: '300px', objectFit: 'contain', cursor: 'zoom-in'}} 
          onClick={() => setShowImageModal(true)}
        />
        {product.discount && (
          <span className="position-absolute top-0 start-0 m-2 badge bg-danger fs-6">
            {product.discount}% OFF
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="position-absolute top-0 end-0 m-2 badge bg-warning text-dark">
            Only {product.stock} left
          </span>
        )}
        {product.images?.length > 1 && (
          <div className="d-flex gap-2 p-2 overflow-auto">
            {product.images.map((img, idx) => (
              <img 
                key={idx} 
                src={img} 
                alt="" 
                className={`rounded ${selectedImage === idx ? 'border border-warning border-3' : 'border'}`} 
                style={{width: '60px', height: '60px', objectFit: 'cover', cursor: 'pointer'}} 
                onClick={() => setSelectedImage(idx)} 
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-3">
        <h5 className="fw-bold mb-2">{product.name}</h5>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div className="d-flex align-items-center">
            <div className="badge bg-warning text-dark me-2">
              <i className="fas fa-star"></i> {avgRating}
            </div>
            <small className="text-muted">({reviews.length} reviews)</small>
          </div>
          {product.brand && (
            <span className="badge bg-secondary">{product.brand}</span>
          )}
        </div>
        
        <div className="mb-3">
          <div className="d-flex align-items-center gap-2">
            <h3 className="text-warning fw-bold mb-0">₹{product.price?.toLocaleString()}</h3>
            {product.originalPrice && (
              <>
                <small className="text-muted text-decoration-line-through">₹{product.originalPrice.toLocaleString()}</small>
                <span className="badge bg-success">
                  Save ₹{(product.originalPrice - product.price).toLocaleString()}
                </span>
              </>
            )}
          </div>
        </div>

        {product.stock === 0 ? (
          <div className="alert alert-danger py-2 px-3 mb-3">
            <i className="fas fa-times-circle me-1"></i>Out of Stock
          </div>
        ) : product.stock <= 5 && (
          <div className="alert alert-warning py-2 px-3 mb-3" style={{fontSize: '0.85rem'}}>
            <i className="fas fa-bolt me-1"></i>Hurry! Only {product.stock} left in stock
          </div>
        )}

        {/* Delivery Check */}
        <div className="card mb-3 p-3">
          <h6 className="fw-bold mb-2"><i className="fas fa-truck text-warning me-2"></i>Check Delivery</h6>
          <div className="input-group input-group-sm">
            <input 
              type="text" 
              className="form-control" 
              placeholder="Enter pincode"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              maxLength="6"
            />
            <button className="btn btn-warning text-dark fw-bold" onClick={async () => {
              if (pincode.length !== 6) {
                toast.error('Enter valid 6-digit pincode');
                return;
              }
              try {
                const res = await api.post('/delivery/check', { pincode });
                if (res.data.success) {
                  setDeliveryInfo(res.data.data);
                  toast.success('Delivery available!');
                }
              } catch (err) {
                toast.error('Failed to check delivery');
              }
            }}>
              Check
            </button>
          </div>
          {deliveryInfo && (
            <div className="mt-2 text-success small">
              <i className="fas fa-check-circle me-1"></i>
              Delivery in {deliveryInfo.days} • {deliveryInfo.charge === 0 ? 'FREE' : `₹${deliveryInfo.charge}`}
            </div>
          )}
        </div>

        {/* Product Video */}
        {product.videoUrl && (
          <div className="card mb-3 p-3">
            <h6 className="fw-bold mb-2"><i className="fas fa-play-circle text-warning me-2"></i>Product Video</h6>
            <div className="ratio ratio-16x9">
              <iframe 
                src={product.videoUrl.replace('watch?v=', 'embed/')} 
                title="Product Video" 
                allowFullScreen
              ></iframe>
            </div>
          </div>
        )}

        {/* Highlights */}
        {product.highlights && product.highlights.length > 0 && (
          <div className="card mb-3 p-3">
            <h6 className="fw-bold mb-2"><i className="fas fa-check-circle text-warning me-2"></i>Highlights</h6>
            <ul className="mb-0" style={{fontSize: '0.85rem'}}>
              {product.highlights.map((h, i) => <li key={i}>{h}</li>)}
            </ul>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-3">
          <ul className="nav nav-tabs nav-fill" style={{fontSize: '0.85rem'}}>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'description' ? 'active' : ''}`}
                onClick={() => setActiveTab('description')}
              >
                <i className="fas fa-info-circle me-1"></i>Details
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'specifications' ? 'active' : ''}`}
                onClick={() => setActiveTab('specifications')}
              >
                <i className="fas fa-list me-1"></i>Specs
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'reviews' ? 'active' : ''}`}
                onClick={() => setActiveTab('reviews')}
              >
                <i className="fas fa-star me-1"></i>Reviews
              </button>
            </li>
          </ul>
        </div>

        {/* Tab Content */}
        {activeTab === 'description' && (
          <div className="mb-3">
            <p className="text-muted" style={{fontSize: '0.9rem', lineHeight: '1.6'}}>{product.description}</p>
            {product.features && product.features.length > 0 && (
              <>
                <h6 className="fw-bold mt-3 mb-2">Key Features</h6>
                <ul className="text-muted" style={{fontSize: '0.9rem'}}>
                  {product.features.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
              </>
            )}
          </div>
        )}

        {activeTab === 'specifications' && (
          <div className="mb-3">
            <table className="table table-sm">
              <tbody>
                {product.brand && <tr><td className="fw-bold">Brand</td><td>{product.brand}</td></tr>}
                {product.model && <tr><td className="fw-bold">Model</td><td>{product.model}</td></tr>}
                {product.category && <tr><td className="fw-bold">Category</td><td>{product.category}</td></tr>}
                {product.weight && <tr><td className="fw-bold">Weight</td><td>{product.weight}</td></tr>}
                {product.dimensions && <tr><td className="fw-bold">Dimensions</td><td>{product.dimensions}</td></tr>}
                <tr><td className="fw-bold">Stock</td><td>{product.stock > 0 ? `${product.stock} units` : 'Out of stock'}</td></tr>
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="mb-3">
            {!showReviewForm && user && (
              <button 
                className="btn btn-outline-warning btn-sm mb-3 w-100"
                onClick={() => setShowReviewForm(true)}
              >
                <i className="fas fa-star me-2"></i>Write a Review
              </button>
            )}

            {showReviewForm && (
              <form onSubmit={handleSubmitReview} className="card p-3 mb-3">
                <h6 className="fw-bold mb-2">Write Your Review</h6>
                <div className="mb-2">
                  <label className="form-label">Rating</label>
                  <div className="d-flex gap-2">
                    {[1,2,3,4,5].map(star => (
                      <i 
                        key={star}
                        className={`fas fa-star fs-4 ${star <= reviewData.rating ? 'text-warning' : 'text-muted'}`}
                        style={{cursor: 'pointer'}}
                        onClick={() => setReviewData({...reviewData, rating: star})}
                      ></i>
                    ))}
                  </div>
                </div>
                <div className="mb-2">
                  <label className="form-label">Comment</label>
                  <textarea 
                    className="form-control" 
                    rows="3"
                    value={reviewData.comment}
                    onChange={(e) => setReviewData({...reviewData, comment: e.target.value})}
                    required
                  ></textarea>
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-warning btn-sm" disabled={submittingReview}>
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowReviewForm(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {reviews.length === 0 ? (
              <p className="text-muted text-center py-3">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((review, idx) => (
                <div key={idx} className="card mb-2 p-2">
                  <div className="d-flex justify-content-between align-items-start mb-1">
                    <div>
                      <strong style={{fontSize: '0.9rem'}}>{review.userName || 'Anonymous'}</strong>
                      <div>
                        {[...Array(5)].map((_, i) => (
                          <i key={i} className={`fas fa-star ${i < review.rating ? 'text-warning' : 'text-muted'}`} style={{fontSize: '0.7rem'}}></i>
                        ))}
                      </div>
                    </div>
                    <small className="text-muted">{new Date(review.createdAt).toLocaleDateString()}</small>
                  </div>
                  <p className="mb-0" style={{fontSize: '0.85rem'}}>{review.comment}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Similar Products */}
      {suggestions.length > 0 && (
        <div className="px-3 pb-3">
          <h6 className="fw-bold mb-3"><i className="fas fa-lightbulb text-warning me-2"></i>Similar Products</h6>
          <div className="mobile-scroll d-flex gap-2 pb-2">
            {suggestions.map(item => (
              <Link key={item.id} to={`/product/${item.id}`} className="text-decoration-none">
                <div className="card shadow-sm" style={{width: '140px'}}>
                  <img src={item.image} alt={item.name} className="card-img-top" style={{height: '100px', objectFit: 'cover'}} />
                  <div className="card-body p-2">
                    <p className="mb-1 text-dark" style={{fontSize: '0.75rem', lineHeight: '1.2', height: '2.4rem', overflow: 'hidden'}}>{item.name}</p>
                    <p className="text-warning fw-bold mb-0" style={{fontSize: '0.85rem'}}>₹{item.price?.toLocaleString()}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Image Modal */}
      {showImageModal && (
        <div className="modal show d-block" style={{background: 'rgba(0,0,0,0.9)'}} onClick={() => setShowImageModal(false)}>
          <div className="modal-dialog modal-fullscreen">
            <div className="modal-content bg-transparent border-0">
              <div className="modal-header border-0">
                <button className="btn-close btn-close-white" onClick={() => setShowImageModal(false)}></button>
              </div>
              <div className="modal-body d-flex align-items-center justify-content-center">
                <img 
                  src={product.images?.[selectedImage] || product.image} 
                  alt={product.name} 
                  className="img-fluid"
                  style={{maxHeight: '90vh'}}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Bar */}
      <div className="position-fixed bottom-0 start-0 end-0 bg-white shadow-lg p-2" style={{zIndex: 1025, borderTop: '2px solid #ffc107'}}>
        <div className="d-flex gap-2 align-items-center mb-2">
          <button 
            className={`btn ${inWishlist ? 'btn-warning' : 'btn-outline-warning'} btn-sm`}
            onClick={handleWishlist}
            style={{minWidth: '40px'}}
          >
            <i className={`fas fa-heart ${inWishlist ? 'text-dark' : ''}`}></i>
          </button>
          <button 
            className="btn btn-outline-warning btn-sm"
            onClick={handleShare}
            style={{minWidth: '40px'}}
          >
            <i className="fas fa-share-alt"></i>
          </button>
          <div className="btn-group btn-group-sm">
            <button className="btn btn-outline-dark" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
              <i className="fas fa-minus"></i>
            </button>
            <button className="btn btn-outline-dark" disabled style={{minWidth: '40px'}}>{quantity}</button>
            <button className="btn btn-outline-dark" onClick={() => setQuantity(quantity + 1)} disabled={quantity >= product.stock}>
              <i className="fas fa-plus"></i>
            </button>
          </div>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-outline-warning flex-grow-1 fw-bold py-2" 
            onClick={handleAddToCart} 
            disabled={product.stock === 0 || adding}
          >
            {adding ? <i className="fas fa-spinner fa-spin"></i> : product.stock === 0 ? 'Out of Stock' : <><i className="fas fa-cart-plus me-1"></i>Add to Cart</>}
          </button>
          <button 
            className="btn btn-warning flex-grow-1 fw-bold py-2 text-dark" 
            onClick={() => {
              handleAddToCart();
              setTimeout(() => navigate('/checkout'), 500);
            }}
            disabled={product.stock === 0 || adding}
          >
            <i className="fas fa-bolt me-1"></i>Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default MobileProductDetailPage;
