import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import OffersSection from '../components/OffersSection';
import api from '../../utils/api';
import toast from '../../utils/toast';

const CartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal, addToCart } = useCart();
  const navigate = useNavigate();
  const [suggestions, setSuggestions] = useState([]);
  const [addingToCart, setAddingToCart] = useState({});
  const [shippingConfig, setShippingConfig] = useState({ threshold: 999, cost: 99 });

  const handleApplyCoupon = (couponCode) => {
    navigate('/checkout', { state: { couponCode } });
  };

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        if (res.data?.success && res.data.data) {
          const { freeShippingThreshold, standardShippingCost } = res.data.data;
          setShippingConfig({
            threshold: freeShippingThreshold || 999,
            cost: standardShippingCost || 99
          });
        }
      } catch (err) {
        console.error('Error fetching settings:', err);
      }
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const res = await api.get('/products?limit=8');
        if (res.data.success) {
          const cartProductIds = cartItems.map(item => item.productId);
          const filtered = res.data.data.filter(p => !cartProductIds.includes(p.id));
          setSuggestions(filtered.slice(0, 4));
        }
      } catch (err) {
        console.error('Error fetching suggestions:', err);
      }
    };
    if (cartItems.length > 0) fetchSuggestions();
  }, [cartItems]);

  const handleAddToCart = async (product) => {
    setAddingToCart(prev => ({ ...prev, [product.id]: true }));
    try {
      await addToCart(product);
      toast.success('Added to cart!');
      setSuggestions(prev => prev.filter(p => p.id !== product.id));
    } catch (err) {
      toast.error('Failed to add to cart');
    } finally {
      setAddingToCart(prev => ({ ...prev, [product.id]: false }));
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container py-5 text-center">
        <i className="fas fa-shopping-cart display-1 text-warning mb-4"></i>
        <h2 className="fw-bold mb-3">Your Cart is Empty</h2>
        <p className="text-muted mb-4">Add some RC models to get started!</p>
        <Link to="/" className="btn btn-warning btn-lg fw-bold">
          <i className="fas fa-arrow-left me-2"></i>Continue Shopping
        </Link>
      </div>
    );
  }

  const subtotal = getCartTotal();
  const shipping = subtotal >= shippingConfig.threshold ? 0 : shippingConfig.cost;
  const total = subtotal + shipping;

  return (
    <>
      {/* Hero Section */}
      <div className="bg-dark text-white py-4" style={{background: 'linear-gradient(135deg, #212529 0%, #343a40 100%)'}}>
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8">
              <h1 className="fw-bold mb-2">
                <i className="fas fa-shopping-cart text-warning me-3"></i>
                Shopping <span className="text-warning">Cart</span>
              </h1>
              <p className="mb-0 text-light">
                <i className="fas fa-box me-2"></i>{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart
              </p>
            </div>
            <div className="col-md-4 text-md-end mt-3 mt-md-0">
              <div className="d-inline-block bg-warning text-dark px-4 py-3 rounded shadow">
                <small className="d-block mb-1">Cart Total</small>
                <h3 className="mb-0 fw-bold">₹{getCartTotal().toLocaleString()}</h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-light py-3 py-md-5">
        <div className="container">
        
        <div className="row g-3 g-md-4">
          <div className="col-lg-8">
            {/* Desktop Table View */}
            <div className="card border-0 shadow-sm d-none d-md-block">
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="bg-dark text-white">
                      <tr>
                        <th className="py-3">Product</th>
                        <th className="py-3">Price</th>
                        <th className="py-3">Quantity</th>
                        <th className="py-3">Total</th>
                        <th className="py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cartItems.map((item) => (
                        <tr key={item._id || item.id || item.productId}>
                          <td className="py-3">
                            <div className="d-flex align-items-center">
                              <img 
                                src={item.image} 
                                alt={item.name}
                                className="rounded me-3"
                                style={{width: '80px', height: '80px', objectFit: 'cover'}}
                              />
                              <div>
                                <h6 className="mb-0 fw-bold">{item.name}</h6>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 align-middle">
                            <span className="fw-bold text-warning">₹{(item.price || 0).toLocaleString()}</span>
                          </td>
                          <td className="py-3 align-middle">
                            <div className="input-group" style={{width: '130px'}}>
                              <button className="btn btn-outline-dark btn-sm" onClick={() => updateQuantity(item.productId, item.quantity - 1)}>
                                <i className="fas fa-minus"></i>
                              </button>
                              <input type="text" className="form-control form-control-sm text-center fw-bold" value={item.quantity} readOnly />
                              <button className="btn btn-outline-dark btn-sm" onClick={() => updateQuantity(item.productId, item.quantity + 1)}>
                                <i className="fas fa-plus"></i>
                              </button>
                            </div>
                          </td>
                          <td className="py-3 align-middle">
                            <span className="fw-bold">₹{((item.price || 0) * (item.quantity || 1)).toLocaleString()}</span>
                          </td>
                          <td className="py-3 align-middle">
                            <button className="btn btn-outline-danger btn-sm" onClick={() => removeFromCart(item.productId)}>
                              <i className="fas fa-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="d-md-none">
              {cartItems.map((item) => (
                <div key={item._id || item.id || item.productId} className="card mb-3 shadow-sm">
                  <div className="card-body p-3">
                    <div className="row">
                      <div className="col-4">
                        <img src={item.image} alt={item.name} className="img-fluid rounded" style={{height: '100px', objectFit: 'cover'}} />
                      </div>
                      <div className="col-8">
                        <h6 className="fw-bold mb-1" style={{fontSize: '0.9rem'}}>{item.name}</h6>
                        <p className="text-warning fw-bold mb-2">₹{(item.price || 0).toLocaleString()}</p>
                        <div className="d-flex align-items-center gap-2 mb-2">
                          <div className="btn-group btn-group-sm">
                            <button className="btn btn-outline-dark" onClick={() => updateQuantity(item.productId, item.quantity - 1)}>
                              <i className="fas fa-minus"></i>
                            </button>
                            <button className="btn btn-outline-dark" disabled>{item.quantity}</button>
                            <button className="btn btn-outline-dark" onClick={() => updateQuantity(item.productId, item.quantity + 1)}>
                              <i className="fas fa-plus"></i>
                            </button>
                          </div>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => removeFromCart(item.productId)}>
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                        <p className="mb-0 fw-bold">Total: ₹{((item.price || 0) * (item.quantity || 1)).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3">
              <Link to="/" className="btn btn-outline-dark btn-sm">
                <i className="fas fa-arrow-left me-2"></i>Continue Shopping
              </Link>
            </div>

            {/* Offers Section */}
            <div className="mt-4">
              <OffersSection position="cart" onApplyCoupon={handleApplyCoupon} />
            </div>

            {/* Product Suggestions */}
            {suggestions.length > 0 && (
              <div className="mt-4">
                <h5 className="fw-bold mb-3">You May Also Like</h5>
                <div className="d-flex gap-2 gap-md-3 pb-2" style={{overflowX: 'auto', scrollbarWidth: 'thin', WebkitOverflowScrolling: 'touch', scrollSnapType: 'x mandatory'}}>
                  {suggestions.map(product => (
                    <div key={product.id} style={{minWidth: '150px', maxWidth: '150px', scrollSnapAlign: 'start'}} className="d-md-none">
                      <div className="card h-100 shadow-sm">
                        <Link to={`/product/${product.id}`}>
                          <img src={product.image} alt={product.name} className="card-img-top" style={{height: '120px', objectFit: 'cover'}} />
                        </Link>
                        <div className="card-body p-2">
                          <Link to={`/product/${product.id}`} className="text-decoration-none text-dark">
                            <h6 className="mb-1" style={{fontSize: '0.75rem', height: '2.2rem', overflow: 'hidden', lineHeight: '1.1'}}>{product.name}</h6>
                          </Link>
                          <p className="text-warning fw-bold mb-2" style={{fontSize: '0.85rem'}}>₹{product.price?.toLocaleString()}</p>
                          <button 
                            className="btn btn-warning btn-sm w-100 fw-bold py-1" 
                            style={{fontSize: '0.75rem'}}
                            onClick={() => handleAddToCart(product)}
                            disabled={addingToCart[product.id]}
                          >
                            {addingToCart[product.id] ? <i className="fas fa-spinner fa-spin"></i> : <><i className="fas fa-cart-plus"></i></>}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {suggestions.map(product => (
                    <div key={product.id} style={{minWidth: '200px', maxWidth: '200px', scrollSnapAlign: 'start'}} className="d-none d-md-block">
                      <div className="card h-100 shadow-sm">
                        <Link to={`/product/${product.id}`}>
                          <img src={product.image} alt={product.name} className="card-img-top" style={{height: '150px', objectFit: 'cover'}} />
                        </Link>
                        <div className="card-body p-2">
                          <Link to={`/product/${product.id}`} className="text-decoration-none text-dark">
                            <h6 className="mb-1" style={{fontSize: '0.85rem', height: '2.5rem', overflow: 'hidden'}}>{product.name}</h6>
                          </Link>
                          <p className="text-warning fw-bold mb-2" style={{fontSize: '0.9rem'}}>₹{product.price?.toLocaleString()}</p>
                          <button 
                            className="btn btn-warning btn-sm w-100 fw-bold" 
                            onClick={() => handleAddToCart(product)}
                            disabled={addingToCart[product.id]}
                          >
                            {addingToCart[product.id] ? <i className="fas fa-spinner fa-spin"></i> : <><i className="fas fa-cart-plus me-1"></i>Add</>}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="col-lg-4">
            <div className="card border-warning border-2 shadow-sm sticky-top" style={{top: '100px'}}>
              <div className="card-header bg-dark text-white">
                <h5 className="mb-0 fw-bold">
                  <i className="fas fa-receipt me-2 text-warning"></i>Order Summary
                </h5>
              </div>
              <div className="card-body">
                <div className="d-flex justify-content-between mb-3">
                  <span>Subtotal ({cartItems.length} items)</span>
                  <span className="fw-bold">₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="d-flex justify-content-between mb-3">
                  <span>Shipping</span>
                  {shipping === 0 ? (
                    <span className="text-success fw-bold">FREE</span>
                  ) : (
                    <span className="fw-bold">₹{shipping}</span>
                  )}
                </div>
                {subtotal < shippingConfig.threshold && (
                  <div className="alert alert-warning py-2 px-3 small">
                    <i className="fas fa-info-circle me-1"></i>
                    Add ₹{(shippingConfig.threshold - subtotal).toLocaleString()} more for FREE shipping!
                  </div>
                )}
                <hr />
                <div className="d-flex justify-content-between mb-4">
                  <h5 className="fw-bold">Total</h5>
                  <h5 className="fw-bold text-warning">₹{total.toLocaleString()}</h5>
                </div>
                <Link to="/checkout" className="btn w-100 fw-bold py-3 text-dark" style={{backgroundColor: '#ffc107'}}>
                  <i className="fas fa-lock me-2"></i>Proceed to Checkout
                </Link>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </>
  );
};

export default CartPage;
