import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import LazyImage from '../../components/LazyImage';
import { trackAddToCart } from '../../utils/analytics';

const MobileProductCard = ({ product, onAddToCart, index = 0 }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [adding, setAdding] = useState(false);
  const discount = product.discount || (product.originalPrice && product.originalPrice > product.price ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    setAdding(true);
    await onAddToCart(product);
    trackAddToCart(product);
    setAdding(false);
  };

  return (
    <motion.div 
      className="mobile-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="card h-100 border-0 shadow-sm" style={{borderRadius: '12px', overflow: 'hidden'}}>
        {discount > 0 && product.originalPrice > product.price && (
          <span className="position-absolute top-0 start-0 m-2 badge bg-danger shadow-sm" style={{fontSize: '0.65rem', zIndex: 1, borderRadius: '8px'}}>
            {discount}% OFF
          </span>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="position-absolute top-0 end-0 m-2 badge bg-warning text-dark" style={{fontSize: '0.6rem', zIndex: 1}}>
            <i className="fas fa-bolt"></i> {product.stock} left
          </span>
        )}
        <Link to={`/product/${product._id}`}>
          <div style={{position: 'relative', height: '150px', background: '#f0f0f0'}}>
            <LazyImage
              src={product.images?.[0]} 
              alt={product.name} 
              className="w-100 h-100"
              style={{objectFit: 'cover'}}
            />
          </div>
        </Link>
        <div className="card-body p-2">
          <Link to={`/product/${product._id}`} className="text-decoration-none">
            <h6 className="text-dark mb-1" style={{fontSize: '0.8rem', height: '2.4rem', overflow: 'hidden', lineHeight: '1.2'}}>
              {product.name}
            </h6>
          </Link>
          <div className="d-flex align-items-center mb-1">
            <span className="badge bg-warning text-dark me-1" style={{fontSize: '0.65rem', borderRadius: '6px'}}>
              <i className="fas fa-star"></i> {product.rating || 4.5}
            </span>
            <small className="text-muted" style={{fontSize: '0.65rem'}}>({product.reviews || 0})</small>
          </div>
          <div className="mb-2">
            {product.originalPrice && product.originalPrice > product.price ? (
              <>
                <div className="text-muted text-decoration-line-through" style={{fontSize: '0.75rem'}}>
                  ₹{product.originalPrice.toLocaleString()}
                </div>
                <div className="fw-bold text-success" style={{fontSize: '1rem'}}>
                  ₹{product.price?.toLocaleString()}
                </div>
              </>
            ) : (
              <div className="fw-bold text-dark" style={{fontSize: '1rem'}}>
                ₹{product.price?.toLocaleString()}
              </div>
            )}
          </div>
          <button 
            className="btn btn-warning btn-sm w-100 fw-bold py-1 shadow-sm ripple" 
            style={{fontSize: '0.75rem', borderRadius: '8px'}}
            onClick={handleAddToCart}
            disabled={product.stock === 0 || adding}
          >
            {adding ? <i className="fas fa-spinner fa-spin"></i> : product.stock === 0 ? <><i className="fas fa-times"></i> Out of Stock</> : <><i className="fas fa-cart-plus"></i> Add</>}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default MobileProductCard;
