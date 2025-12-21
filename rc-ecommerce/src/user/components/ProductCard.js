import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { wishlistAPI } from '../../utils/api';
import { toast } from '../../utils/toast';
import { Tooltip } from 'react-tooltip';
import OptimizedImage from './OptimizedImage';
import { FiShoppingCart, FiHeart, FiEye } from 'react-icons/fi';

const ProductCard = ({ product, onQuickView }) => {
  const [error, setError] = useState('');
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const { user, token } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!product?._id) {
      setError('Invalid product');
      return;
    }

    setError('');
    setAddingToCart(true);
    
    try {
      await addToCart({
        _id: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        images: product.images,
        quantity: 1
      });
    } catch (error) {
      console.error('Add to cart error:', error);
      setError('Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (onQuickView && product) {
      onQuickView(product);
    }
  };

  const checkWishlistStatus = async () => {
    if (!user || !token || !product?._id) return;
    
    try {
      const response = await wishlistAPI.check(product._id, token);
      setIsInWishlist(response.data?.isInWishlist || false);
    } catch (error) {
      console.error('Error checking wishlist status:', error);
    }
  };

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast.error('Please login to add to wishlist');
      navigate('/login');
      return;
    }

    if (!product?._id) {
      toast.error('Invalid product');
      return;
    }

    setWishlistLoading(true);
    
    try {
      if (isInWishlist) {
        await wishlistAPI.remove(product._id, token);
        setIsInWishlist(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistAPI.add(product._id, token);
        setIsInWishlist(true);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      console.error('Wishlist error:', error);
      toast.error(error.response?.data?.message || 'Failed to update wishlist');
    } finally {
      setWishlistLoading(false);
    }
  };

  useEffect(() => {
    checkWishlistStatus();
  }, [user, product?._id]);

  if (!product) {
    return null;
  }

  const displayPrice = product.price || 0;
  const displayOriginalPrice = product.originalPrice || 0;
  const hasDiscount = displayOriginalPrice > displayPrice;
  const discountPercent = product.discount || (hasDiscount 
    ? Math.round(((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100)
    : 0);

  return (
    <div className="card h-100 border-0 shadow-sm position-relative">
      {discountPercent > 0 && (
        <span className="position-absolute top-0 end-0 m-2 badge bg-danger z-1">
          {discountPercent}% OFF
        </span>
      )}
      <Link to={`/product/${product._id}`} className="text-decoration-none">
        <OptimizedImage
          src={product.image || product.images?.[0] || '/assets/no-image.svg'}
          alt={product.name || 'Product'}
          style={{height: '200px', objectFit: 'contain', width: '100%'}}
          className="card-img-top"
        />
      </Link>
      <div className="card-body p-2 p-md-3">
        <Link to={`/product/${product._id}`} className="text-decoration-none">
          <h6 className="card-title text-dark small mb-2" style={{fontSize: '0.9rem', lineHeight: '1.3'}}>{product.name || 'Unnamed Product'}</h6>
        </Link>
        <div className="d-flex align-items-center mb-1">
          <span className="badge bg-warning text-dark me-1" style={{fontSize: '0.7rem'}}>{product.rating || 4.5} ★</span>
          <small className="text-muted" style={{fontSize: '0.7rem'}}>({product.reviews || product.numReviews || 0})</small>
        </div>
        <div className="mb-1">
          {hasDiscount ? (
            <>
              <div className="text-muted text-decoration-line-through" style={{fontSize: '0.75rem'}}>
                ₹{displayOriginalPrice.toLocaleString()}
              </div>
              <div className="fw-bold text-success" style={{fontSize: '1.1rem'}}>
                ₹{displayPrice.toLocaleString()}
              </div>
            </>
          ) : (
            <div className="fw-bold text-dark" style={{fontSize: '1.1rem'}}>
              ₹{displayPrice.toLocaleString()}
            </div>
          )}
        </div>
        {product.stock <= 5 && product.stock > 0 && (
          <small className="text-danger fw-bold d-block" style={{fontSize: '0.7rem'}}>Only {product.stock} left!</small>
        )}
      </div>
      <div className="card-footer bg-transparent border-0 p-2">
        <div className="d-flex gap-1">
          <button 
            className="btn btn-sm flex-grow-1 fw-bold d-flex align-items-center justify-content-center"
            style={{backgroundColor: '#ffc107', color: '#000', border: 'none', fontSize: '0.75rem', padding: '0.4rem 0.5rem'}}
            onClick={handleAddToCart}
            disabled={addingToCart || product.stock === 0}
            data-tooltip-id="add-cart"
            data-tooltip-content="Add to cart"
          >
            {addingToCart ? (
              <><span className="spinner-border spinner-border-sm" role="status"></span><span className="d-none d-md-inline ms-1">Adding...</span></>
            ) : product.stock === 0 ? (
              <span style={{fontSize: '0.7rem'}}>Out of Stock</span>
            ) : (
              <><FiShoppingCart /><span className="d-none d-md-inline ms-1">Add to Cart</span></>
            )}
          </button>
          {user && (
            <button 
              className={`btn btn-sm ${isInWishlist ? 'btn-danger' : 'btn-outline-danger'}`}
              style={{padding: '0.4rem 0.6rem'}}
              onClick={handleWishlistToggle}
              disabled={wishlistLoading}
              data-tooltip-id="wishlist"
              data-tooltip-content={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              {wishlistLoading ? (
                <span className="spinner-border spinner-border-sm" role="status"></span>
              ) : (
                <FiHeart fill={isInWishlist ? 'currentColor' : 'none'} />
              )}
            </button>
          )}
        </div>
        {onQuickView && (
          <button 
            className="btn btn-outline-secondary btn-sm w-100 mt-1 d-none d-md-block"
            style={{fontSize: '0.75rem', padding: '0.3rem'}}
            onClick={handleQuickView}
            data-tooltip-id="quick-view"
            data-tooltip-content="Quick preview"
          >
            <FiEye className="me-1" /> Quick View
          </button>
        )}
        <Tooltip id="add-cart" />
        <Tooltip id="wishlist" />
        <Tooltip id="quick-view" />
        {error && (
          <div className="alert alert-danger alert-sm mt-2 mb-0" role="alert">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;