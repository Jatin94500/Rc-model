import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGesture } from '@use-gesture/react';
import { useAuth } from '../../user/context/AuthContext';
import { useWishlist } from '../../user/context/WishlistContext';
import { useCart } from '../../user/context/CartContext';
import MobileHeader from '../components/MobileHeader';
import LazyImage from '../../components/LazyImage';
import { ProductListSkeleton } from '../../components/ProductSkeleton';
import { showSuccess } from '../../utils/toastNotification';
import { getDatabase, ref, onValue } from 'firebase/database';

const MobileWishlistPage = () => {
  const { user } = useAuth();
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!user || wishlistItems.length === 0) {
      setLoading(false);
      return;
    }
    
    const db = getDatabase();
    const unsubscribe = onValue(ref(db, 'products'), (snapshot) => {
      const data = snapshot.val() || {};
      const wishlistProducts = wishlistItems
        .map(itemId => ({ id: itemId, ...data[itemId] }))
        .filter(p => p.name);
      setProducts(wishlistProducts);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user, wishlistItems]);

  const handleAddToCart = async (product) => {
    await addToCart({ ...product, quantity: 1 });
    showSuccess('Added to cart!');
  };

  const handleRemove = async (productId) => {
    await removeFromWishlist(productId);
    showSuccess('Removed from wishlist');
  };

  if (loading) {
    return (
      <div style={{paddingTop: '60px'}}>
        <MobileHeader title="Wishlist" onMenuClick={() => setSidebarOpen(true)} isHomePage />
        <div className="px-3 py-3">
          <ProductListSkeleton count={6} />
        </div>
      </div>
    );
  }

  return (
    <div style={{paddingTop: '60px', minHeight: '100vh', background: '#f8f9fa', paddingBottom: '20px'}}>
      <MobileHeader title={`Wishlist (${products.length})`} onMenuClick={() => setSidebarOpen(true)} isHomePage />
      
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
      
      <div className="px-3 py-3">
        {products.length === 0 ? (
          <div className="text-center py-5">
            <i className="fas fa-heart fs-1 text-muted mb-3"></i>
            <p className="text-muted">Your wishlist is empty</p>
            <Link to="/products" className="btn btn-warning">Browse Products</Link>
          </div>
        ) : (
          <div className="row g-2">
            {products.map((product, idx) => (
              <motion.div 
                key={product.id} 
                className="col-6"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: idx * 0.05 }}
              >
                <div className="card shadow-sm h-100">
                  <div className="position-relative">
                    <Link to={`/product/${product.id}`}>
                      <LazyImage src={product.image} alt={product.name} className="card-img-top" style={{height: '160px', objectFit: 'cover'}} />
                    </Link>
                    <button
                      className="btn btn-sm btn-danger position-absolute top-0 end-0 m-2"
                      onClick={() => handleRemove(product.id)}
                      style={{width: '32px', height: '32px', borderRadius: '50%', padding: 0}}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                  <div className="card-body p-2">
                    <Link to={`/product/${product.id}`} className="text-decoration-none">
                      <p className="mb-1 text-dark fw-semibold" style={{fontSize: '0.75rem', lineHeight: '1.2', height: '32px', overflow: 'hidden'}}>
                        {product.name}
                      </p>
                    </Link>
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="fw-bold text-success">₹{product.price?.toLocaleString()}</span>
                      {product.originalPrice && (
                        <small className="text-muted text-decoration-line-through">₹{product.originalPrice?.toLocaleString()}</small>
                      )}
                    </div>
                    <button
                      className="btn btn-warning btn-sm w-100"
                      onClick={() => handleAddToCart(product)}
                    >
                      <i className="fas fa-cart-plus me-1"></i>Add to Cart
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileWishlistPage;
