import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ProductQuickView = ({ product, onClose }) => {
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const { addToCart, loading } = useCart();

  if (!product) return null;

  const handleAddToCart = async () => {
    if (!product._id) {
      setError('Invalid product');
      return;
    }

    if (quantity < 1 || quantity > (product.stock || 0)) {
      setError('Invalid quantity');
      return;
    }

    setError('');
    
    try {
      await addToCart({
        _id: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        images: product.images,
        quantity: parseInt(quantity)
      });
      
      // Close modal after successful add
      if (onClose) onClose();
    } catch (error) {
      console.error('Add to cart error:', error);
      setError(error.message || 'Failed to add to cart');
    }
  };

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value) || 1;
    const maxStock = product.stock || 0;
    
    if (value < 1) {
      setQuantity(1);
    } else if (value > maxStock) {
      setQuantity(maxStock);
    } else {
      setQuantity(value);
    }
    setError('');
  };

  const displayPrice = product.price || 0;
  const displayOriginalPrice = product.originalPrice || 0;
  const hasDiscount = displayOriginalPrice > displayPrice;

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Quick View</h5>
            <button 
              type="button" 
              className="btn-close" 
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>
          
          <div className="modal-body">
            <div className="row">
              <div className="col-md-6">
                <img
                  src={product.image || product.images?.[0] || '/placeholder.jpg'}
                  alt={product.name || 'Product'}
                  className="img-fluid rounded"
                  onError={(e) => {
                    e.target.src = '/placeholder.jpg';
                  }}
                />
              </div>
              
              <div className="col-md-6">
                <h4>{product.name || 'Unnamed Product'}</h4>
                
                <div className="mb-3">
                  <span className="h4 text-primary">₹{displayPrice.toLocaleString()}</span>
                  {hasDiscount && (
                    <span className="text-muted text-decoration-line-through ms-2">
                      ₹{displayOriginalPrice.toLocaleString()}
                    </span>
                  )}
                </div>
                
                {product.rating > 0 && (
                  <div className="mb-3">
                    <span className="text-warning">
                      {'★'.repeat(Math.floor(product.rating))}
                      {'☆'.repeat(5 - Math.floor(product.rating))}
                    </span>
                    <small className="text-muted ms-1">
                      ({product.numReviews || 0} reviews)
                    </small>
                  </div>
                )}
                
                <p className="text-muted">
                  {product.description || 'No description available'}
                </p>
                
                <div className="mb-3">
                  <strong>Stock: </strong>
                  <span className={product.stock > 0 ? 'text-success' : 'text-danger'}>
                    {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                  </span>
                </div>
                
                {product.stock > 0 && (
                  <div className="mb-3">
                    <label className="form-label">Quantity:</label>
                    <input
                      type="number"
                      className="form-control"
                      style={{ width: '100px' }}
                      min="1"
                      max={product.stock}
                      value={quantity}
                      onChange={handleQuantityChange}
                    />
                  </div>
                )}
                
                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}
                
                <button
                  className="btn btn-primary"
                  onClick={handleAddToCart}
                  disabled={loading || product.stock === 0}
                >
                  {loading ? 'Adding...' : product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductQuickView;