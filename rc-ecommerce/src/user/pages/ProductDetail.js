import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useRecentlyViewed } from '../context/RecentlyViewedContext';
import { productAPI } from '../../utils/api';
import { getProductId } from '../../utils/idHelper';
import { toast } from '../../utils/toast';
import ProductReviews from '../components/ProductReviews';
import ProductQnA from '../components/ProductQnA';
import ShareButtons from '../components/ShareButtons';
import LoadingSpinner from '../components/LoadingSpinner';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [similarProducts, setSimilarProducts] = useState([]);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { addToRecentlyViewed } = useRecentlyViewed();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [pincode, setPincode] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (product) {
      fetchSimilarProducts();
      addToRecentlyViewed(product);
      setInWishlist(isInWishlist(product._id || product.id));
    }
  }, [product]);

  useEffect(() => {
    // Listen for real-time stock updates
    const handleStockUpdate = (event) => {
      if (event.detail.productId === id) {
        setProduct(prev => ({ ...prev, stock: event.detail.stock }));
        if (event.detail.stock === 0) {
          toast.warning('This product is now out of stock');
        }
      }
    };

    window.addEventListener('stock-update', handleStockUpdate);
    return () => window.removeEventListener('stock-update', handleStockUpdate);
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await productAPI.getById(id);
      if (response.data?.success || response.data) {
        const productData = response.data.data || response.data;
        setProduct(productData);
      } else {
        toast.error('Product not found');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const fetchSimilarProducts = async () => {
    try {
      const response = await productAPI.getAll({ category: product.category, limit: 8 });
      const filtered = (response.data || []).filter(p => (p.id || p._id) !== id).slice(0, 8);
      setSimilarProducts(filtered);
    } catch (error) {
      console.error('Error fetching similar products:', error);
      setSimilarProducts([]);
    }
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      toast.error('Please login to add to wishlist');
      navigate('/login');
      return;
    }

    setWishlistLoading(true);
    try {
      if (inWishlist) {
        await removeFromWishlist(product._id || product.id);
        setInWishlist(false);
      } else {
        await addToWishlist(product);
        setInWishlist(true);
      }
    } catch (error) {
      // Error handling is done in context
    } finally {
      setWishlistLoading(false);
    }
  };

  const checkPincode = () => {
    if (pincode.length === 6) {
      setDeliveryInfo({
        available: true,
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        charge: product.price > 500 ? 0 : 40
      });
    }
  };

  const calculateDiscount = (originalPrice, currentPrice) => {
    if (!originalPrice || originalPrice <= currentPrice) return 0;
    return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
  };

  if (loading) return <LoadingSpinner />;
  if (!product) return <div className="container py-5"><h3>Product not found</h3></div>;

  const images = product.images || [product.image];
  const discountPercentage = calculateDiscount(product.originalPrice, product.price);

  return (
    <div className="container py-4">
      {/* Breadcrumb */}
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Home</Link></li>
          <li className="breadcrumb-item"><Link to="/products">Products</Link></li>
          <li className="breadcrumb-item"><Link to={`/products?category=${product.category}`}>{product.category}</Link></li>
          <li className="breadcrumb-item active">{product.name}</li>
        </ol>
      </nav>

      <div className="row g-4">
        {/* Left: Images */}
        <div className="col-lg-5">
          <div className="position-relative mb-3">
            <div className="card border-0 shadow-sm overflow-hidden">
              <img 
                src={images[selectedImage]} 
                alt={product.name} 
                className="card-img-top" 
                style={{ height: '450px', objectFit: 'cover' }} 
              />
              {discountPercentage > 0 && (
                <span className="position-absolute top-0 end-0 m-3 badge bg-danger fs-6">{discountPercentage}% OFF</span>
              )}
            </div>
          </div>
          <div className="row g-2">
            {images.map((img, idx) => (
              <div key={idx} className="col-3">
                <img 
                  src={img} 
                  alt={`${product.name} ${idx + 1}`}
                  className={`img-fluid rounded cursor-pointer border ${selectedImage === idx ? 'border-warning border-3' : 'border-light'}`}
                  onClick={() => setSelectedImage(idx)}
                  style={{ cursor: 'pointer', height: '80px', objectFit: 'cover' }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Details */}
        <div className="col-lg-7">
          <div className="mb-2">
            <span className="badge bg-light text-dark border me-2">{product.category}</span>
            {product.stock > 0 ? (
              <span className="badge bg-success">
                In Stock {product.stock <= 5 ? `(${product.stock} left)` : ''}
              </span>
            ) : (
              <span className="badge bg-danger">Out of Stock</span>
            )}
          </div>
          
          <h1 className="fw-bold mb-3">{product.name}</h1>
          
          {/* Real Rating from Database */}
          <div className="d-flex align-items-center mb-3 pb-3 border-bottom">
            <div className="bg-success text-white px-2 py-1 rounded me-2">
              <span className="fw-bold">{product.averageRating || product.rating || 0}</span> <i className="fas fa-star"></i>
            </div>
            <span className="text-muted">{product.totalReviews || product.reviews || 0} Reviews</span>
            {product.brand && (
              <span className="badge bg-light text-dark ms-2">by {product.brand}</span>
            )}
          </div>

          {/* Pricing */}
          <div className="mb-4">
            <div className="d-flex align-items-baseline gap-3 mb-2">
              <h2 className="text-dark fw-bold mb-0">₹{product.price?.toLocaleString()}</h2>
              {product.originalPrice && discountPercentage > 0 && (
                <>
                  <h5 className="text-muted text-decoration-line-through mb-0">₹{product.originalPrice.toLocaleString()}</h5>
                  <span className="badge bg-success fs-6">{discountPercentage}% off</span>
                </>
              )}
            </div>
          </div>

          {/* Delivery Check */}
          <div className="card mb-4">
            <div className="card-body">
              <h6 className="fw-bold mb-3"><i className="fas fa-map-marker-alt text-danger me-2"></i>Delivery</h6>
              <div className="input-group mb-3">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Enter Delivery Pincode" 
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  maxLength={6}
                />
                <button className="btn btn-outline-warning" onClick={checkPincode}>Check</button>
              </div>
              {deliveryInfo && (
                <div className="text-success">
                  <i className="fas fa-check-circle me-2"></i>
                  Delivery by <strong>{deliveryInfo.date}</strong> | 
                  {deliveryInfo.charge === 0 ? ' Free Delivery' : ` ₹${deliveryInfo.charge}`}
                </div>
              )}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="mb-4">
            <label className="form-label fw-bold">Quantity:</label>
            <div className="input-group mb-3" style={{ width: '150px' }}>
              <button className="btn btn-outline-secondary" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                <i className="fas fa-minus"></i>
              </button>
              <input type="text" className="form-control text-center fw-bold" value={quantity} readOnly />
              <button className="btn btn-outline-secondary" onClick={() => setQuantity(quantity + 1)}>
                <i className="fas fa-plus"></i>
              </button>
            </div>
          </div>

          <div className="d-flex gap-2 mb-4">
            <button 
              className="btn btn-warning btn-lg flex-grow-1" 
              onClick={() => {
                addToCart({ ...product, quantity });
              }}
              disabled={product.stock === 0}
            >
              <i className="fas fa-shopping-cart me-2"></i>
              ADD TO CART
            </button>
            <button 
              className="btn btn-danger btn-lg flex-grow-1" 
              onClick={async () => {
                await addToCart({ ...product, quantity });
                if (!user) {
                  navigate('/login?redirect=/checkout');
                } else {
                  navigate('/checkout');
                }
              }}
              disabled={product.stock === 0}
            >
              <i className="fas fa-bolt me-2"></i>
              BUY NOW
            </button>
            <button 
              className={`btn ${inWishlist ? 'btn-danger' : 'btn-outline-danger'} btn-lg`}
              onClick={handleWishlistToggle}
              disabled={wishlistLoading}
              title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              {wishlistLoading ? (
                <span className="spinner-border spinner-border-sm" role="status"></span>
              ) : (
                <i className={`fas fa-heart${inWishlist ? '' : '-o'}`}></i>
              )}
            </button>
          </div>
          
          {/* Share Buttons */}
          <div className="mb-4">
            <ShareButtons 
              url={window.location.href}
              title={product.name}
              description={product.description}
            />
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="row mt-5">
        <div className="col-12">
          <ul className="nav nav-tabs" role="tablist">
            <li className="nav-item">
              <button className={`nav-link ${activeTab === 'description' ? 'active' : ''}`} onClick={() => setActiveTab('description')}>
                Description
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>
                Reviews ({product.reviews || 0})
              </button>
            </li>
            <li className="nav-item">
              <button className={`nav-link ${activeTab === 'qna' ? 'active' : ''}`} onClick={() => setActiveTab('qna')}>
                Questions & Answers
              </button>
            </li>
          </ul>

          <div className="tab-content p-4 border border-top-0 bg-white">
            {activeTab === 'description' && (
              <div>
                <h5 className="fw-bold mb-3">Product Description</h5>
                <div className="text-muted" dangerouslySetInnerHTML={{ 
                  __html: product.description || 'No description available.' 
                }} />
                
                {product.specifications && (
                  <div className="mt-4">
                    <h6 className="fw-bold mb-3">Specifications</h6>
                    <div className="table-responsive">
                      <table className="table table-bordered">
                        <tbody>
                          {Object.entries(product.specifications).map(([key, value]) => (
                            <tr key={key}>
                              <td className="fw-bold" style={{width: '30%'}}>{key}</td>
                              <td>{value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <ProductReviews productId={id} />
            )}

            {activeTab === 'qna' && (
              <ProductQnA productId={id} />
            )}
          </div>
        </div>
      </div>

      {/* Recommended Products */}
      {similarProducts.length > 0 && (
        <div className="mt-5">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4 className="fw-bold mb-0">
              <i className="fas fa-star text-warning me-2"></i>
              You May Also Like
            </h4>
            <Link to={`/products?category=${product.category}`} className="btn btn-outline-warning btn-sm">
              View All <i className="fas fa-arrow-right ms-1"></i>
            </Link>
          </div>
          <div className="row g-3">
            {similarProducts.map((item) => {
              const itemId = getProductId(item);
              const discount = item.originalPrice ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100) : 0;
              return (
              <div key={itemId} className="col-6 col-md-3">
                <div className="card h-100 border-0 shadow-sm hover-lift" style={{transition: 'transform 0.2s'}}>
                  <Link to={`/product/${itemId}`} className="text-decoration-none position-relative">
                    <img 
                      src={item.images?.[0] || item.image} 
                      alt={item.name} 
                      className="card-img-top" 
                      style={{height: '200px', objectFit: 'cover'}} 
                    />
                    {discount > 0 && (
                      <span className="position-absolute top-0 end-0 m-2 badge bg-danger">{discount}% OFF</span>
                    )}
                  </Link>
                  <div className="card-body p-2">
                    <Link to={`/product/${itemId}`} className="text-decoration-none text-dark">
                      <h6 className="card-title mb-2" style={{fontSize: '0.9rem', lineHeight: '1.3'}}>{item.name}</h6>
                    </Link>
                    <div className="d-flex align-items-center gap-1 mb-2">
                      <span className="fw-bold text-warning">₹{item.price?.toLocaleString()}</span>
                      {item.originalPrice && discount > 0 && (
                        <small className="text-muted text-decoration-line-through" style={{fontSize: '0.75rem'}}>₹{item.originalPrice.toLocaleString()}</small>
                      )}
                    </div>
                    {item.rating && (
                      <div className="text-warning small mb-2">
                        <i className="fas fa-star"></i> {item.rating}
                      </div>
                    )}
                  </div>
                  <div className="card-footer bg-transparent border-0 p-2">
                    <button 
                      className="btn btn-sm w-100"
                      style={{backgroundColor: '#ffc107', color: '#000', border: 'none', fontSize: '0.75rem', padding: '0.4rem'}}
                      onClick={(e) => {
                        e.preventDefault();
                        addToCart({ ...item, quantity: 1 });
                        toast.success('Added to cart!');
                      }}
                      disabled={item.stock === 0}
                    >
                      <i className="fas fa-shopping-cart me-1"></i>
                      {item.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </div>
            );})}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;