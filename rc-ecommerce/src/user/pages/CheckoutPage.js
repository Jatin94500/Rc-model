import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import OffersSection from '../components/OffersSection';
import AvailableCoupons from '../components/AvailableCoupons';
import api from '../../utils/api';
import toast from '../../utils/toast';
import { validatePincode, checkServiceability } from '../../utils/pincodeValidator';
import { logBeginCheckout, logPurchase } from '../../utils/analytics';
import { database } from '../../utils/firebase';
import { ref as dbRef, get } from 'firebase/database';

const CheckoutPage = () => {
  const { cartItems, getCartTotal, clearCart, addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'cod'
  });
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [addingToCart, setAddingToCart] = useState({});
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [shippingConfig, setShippingConfig] = useState({ threshold: 999, cost: 99 });
  const [pincodeValidating, setPincodeValidating] = useState(false);
  const [pincodeValid, setPincodeValid] = useState(null);
  const [serviceability, setServiceability] = useState(null);
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  const subtotal = getCartTotal();
  const shipping = subtotal >= shippingConfig.threshold ? 0 : shippingConfig.cost;
  const discount = appliedCoupon?.discount || 0;
  const total = Math.max(0, subtotal + shipping - discount);

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/checkout');
      return;
    }
    if (cartItems.length === 0) {
      navigate('/cart');
    } else {
      logBeginCheckout(cartItems, getCartTotal());
    }
  }, [user, cartItems, navigate]);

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
    fetchSuggestions();
  }, [cartItems]);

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
    setPaymentMethods([
      { id: 'online', name: 'Razorpay (Online Payment)', type: 'online', icon: 'fas fa-credit-card' },
      { id: 'cod', name: 'Cash on Delivery (COD)', type: 'cod', icon: 'fas fa-money-bill-wave' }
    ]);
    setFormData(prev => ({ ...prev, paymentMethod: 'online' }));
  }, []);

  useEffect(() => {
    if (location.state?.couponCode) {
      setCouponCode(location.state.couponCode);
      setTimeout(() => handleApplyCoupon(location.state.couponCode), 500);
    }
  }, [location]);

  const handlePincodeChange = async (pincode) => {
    setFormData({...formData, pincode});
    setPincodeValid(null);
    setServiceability(null);
    
    if (pincode.length === 6) {
      setPincodeValidating(true);
      const result = await validatePincode(pincode);
      setPincodeValidating(false);
      
      if (result.valid) {
        setPincodeValid(true);
        setFormData(prev => ({
          ...prev,
          city: result.data.city,
          state: result.data.state
        }));
        
        const serviceCheck = checkServiceability(result.data);
        setServiceability(serviceCheck);
        
        if (!serviceCheck.serviceable) {
          toast.error(serviceCheck.message);
        } else if (!serviceCheck.cod) {
          toast.warning(serviceCheck.message);
          setPaymentMethods(prev => prev.filter(m => m.type !== 'cod'));
        }
      } else {
        setPincodeValid(false);
        toast.error(result.message);
      }
    }
  };

  const handleApplyCoupon = async (code) => {
    const codeToApply = code || couponCode;
    if (!codeToApply || !codeToApply.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }
    
    const currentCartTotal = cartItems.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
    
    if (!currentCartTotal || currentCartTotal <= 0) {
      toast.error('Cart is empty');
      return;
    }
    
    setCouponLoading(true);
    try {
      const snapshot = await get(dbRef(database, 'coupons'));
      if (!snapshot.exists()) {
        toast.error('Coupon not found');
        setCouponLoading(false);
        return;
      }
      
      const allCoupons = snapshot.val();
      const couponEntry = Object.entries(allCoupons).find(([id, c]) => 
        c.code && c.code.toUpperCase() === codeToApply.trim().toUpperCase()
      );
      
      if (!couponEntry) {
        toast.error('Invalid coupon code');
        setCouponLoading(false);
        return;
      }
      
      const [couponId, coupon] = couponEntry;
      
      if (coupon.active === false || coupon.status === 'inactive') {
        toast.error('This coupon is no longer active');
        setCouponLoading(false);
        return;
      }
      
      if (coupon.expiryDate) {
        const expiryTime = typeof coupon.expiryDate === 'number' ? coupon.expiryDate : new Date(coupon.expiryDate).getTime();
        if (Date.now() > expiryTime) {
          toast.error('This coupon has expired');
          setCouponLoading(false);
          return;
        }
      }
      
      if (coupon.minPurchase && currentCartTotal < coupon.minPurchase) {
        toast.error(`Minimum purchase of ₹${coupon.minPurchase} required`);
        setCouponLoading(false);
        return;
      }
      
      if (coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit) {
        toast.error('This coupon has reached its usage limit');
        setCouponLoading(false);
        return;
      }
      
      let discount = 0;
      if (coupon.discountType === 'percentage') {
        discount = Math.round((currentCartTotal * coupon.discountValue) / 100);
        if (coupon.maxDiscount) {
          discount = Math.min(discount, coupon.maxDiscount);
        }
      } else if (coupon.discountType === 'fixed') {
        discount = Math.min(coupon.discountValue, currentCartTotal);
      } else {
        discount = coupon.discountValue;
      }
      
      const couponData = {
        id: couponId,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discount: discount
      };
      
      setAppliedCoupon(couponData);
      setCouponCode(couponData.code);
      toast.success(`Coupon applied! You saved ₹${discount}`);
    } catch (err) {
      console.error('Coupon error:', err);
      toast.error('Failed to apply coupon');
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    toast.success('Coupon removed');
  };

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

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (orderDataRef) => {
    const res = await loadRazorpay();
    if (!res) {
      toast.error('Razorpay SDK failed to load');
      return null;
    }

    try {
      const token = await user.getIdToken();
      const roundedAmount = Math.round(total);
      const paymentRes = await api.post('/payment/create-order', 
        { amount: roundedAmount },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const razorpayOrder = paymentRes.data.data || paymentRes.data;
      if (!razorpayOrder || !razorpayOrder.id) {
        toast.error('Failed to create payment order');
        return null;
      }

      return new Promise((resolve) => {
        const options = {
          key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_Rn2zVHuPW7GyVr',
          amount: razorpayOrder.amount,
          currency: 'INR',
          name: 'Wing Hobbies',
          description: 'RC Parts Order',
          order_id: razorpayOrder.id,
          handler: async function (response) {
            try {
              const verifyRes = await api.post('/payment/verify', response, 
                { headers: { Authorization: `Bearer ${token}` } }
              );
              const verified = verifyRes.data.success || verifyRes.data.data?.verified || verifyRes.data.verified;
              if (verified) {
                toast.success('Payment verified!');
                resolve({
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature
                });
              } else {
                toast.error('Payment verification failed');
                resolve(null);
              }
            } catch (err) {
              console.error('Verification error:', err);
              toast.error('Payment verification failed');
              resolve(null);
            }
          },
          modal: {
            ondismiss: function() {
              toast.error('Payment cancelled');
              resolve(null);
            }
          },
          prefill: {
            name: formData.name,
            email: formData.email,
            contact: formData.phone
          },
          theme: {
            color: '#ffc107'
          }
        };

        if (!window.Razorpay) {
          toast.error('Razorpay not loaded');
          resolve(null);
          return;
        }
        const paymentObject = new window.Razorpay(options);
        paymentObject.on('payment.failed', function (response){
          console.error('Payment failed:', response.error);
          toast.error(response.error.description);
          resolve(null);
        });
        paymentObject.open();
      });
    } catch (err) {
      toast.error('Payment failed');
      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!pincodeValid) {
      toast.error('Please enter a valid pincode');
      return;
    }
    
    if (serviceability && !serviceability.serviceable) {
      toast.error('Delivery not available for this pincode');
      return;
    }
    
    if (orderSubmitted) {
      toast.error('Order already submitted');
      return;
    }
    
    setLoading(true);
    setOrderSubmitted(true);
    try {
      const orderData = {
        items: cartItems.map(item => ({
          product: item.productId,
          name: item.name,
          image: item.image,
          price: item.price,
          quantity: item.quantity
        })),
        shipping: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode
        },
        payment: {
          method: formData.paymentMethod
        },
        summary: {
          subtotal,
          shipping,
          discount,
          total
        },
        coupon: appliedCoupon ? {
          code: appliedCoupon.code,
          discount: appliedCoupon.discount
        } : null
      };

      const onlinePaymentTypes = ['card', 'upi', 'netbanking', 'wallet', 'emi', 'online'];
      if (onlinePaymentTypes.includes(formData.paymentMethod)) {
        const paymentResult = await handlePayment(orderData);
        if (!paymentResult) {
          setLoading(false);
          return;
        }
        orderData.payment.razorpayOrderId = paymentResult.razorpayOrderId;
        orderData.payment.razorpayPaymentId = paymentResult.razorpayPaymentId;
        orderData.payment.razorpaySignature = paymentResult.razorpaySignature;
      }

      const token = await user.getIdToken();
      
      // Save address to user profile
      const { getDatabase, ref: dbRef, push, set } = await import('firebase/database');
      const db = getDatabase();
      const addressData = {
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        isDefault: false,
        createdAt: Date.now()
      };
      const newAddressRef = push(dbRef(db, `users/${user.uid}/addresses`));
      await set(newAddressRef, addressData);
      
      const API_URL = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL;
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(orderData)
      });
      const data = await res.json();
      
      console.log('Order response:', data);
      
      if (data.success) {
        logPurchase(
          data.data.id,
          orderData.summary.total,
          orderData.items,
          orderData.summary.shipping,
          0,
          orderData.coupon?.code
        );
        await clearCart(true);
        toast.success('Order placed successfully!');
        navigate(`/order-success/${data.data.id}`);
      } else {
        setOrderSubmitted(false);
        toast.error(data.message || 'Failed to place order');
      }
    } catch (err) {
      setOrderSubmitted(false);
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-dark text-white py-4">
        <div className="container">
          <h1 className="fw-bold mb-0">
            <i className="fas fa-credit-card text-warning me-3"></i>
            Checkout
          </h1>
        </div>
      </div>

      <div className="bg-light py-5">
        <div className="container">
          <form onSubmit={handleSubmit}>
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-body p-4">
                    <h5 className="fw-bold mb-4">
                      <i className="fas fa-shipping-fast text-warning me-2"></i>
                      Shipping Details
                    </h5>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Full Name *</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          required 
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Email *</label>
                        <input 
                          type="email" 
                          className="form-control" 
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          required 
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Phone *</label>
                        <input 
                          type="tel" 
                          className="form-control" 
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          required 
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Pincode *</label>
                        <div className="position-relative">
                          <input 
                            type="text" 
                            className={`form-control ${pincodeValid === true ? 'is-valid' : pincodeValid === false ? 'is-invalid' : ''}`}
                            value={formData.pincode}
                            onChange={(e) => handlePincodeChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            maxLength="6"
                            required 
                          />
                          {pincodeValidating && (
                            <div className="position-absolute" style={{right: '10px', top: '50%', transform: 'translateY(-50%)'}}>
                              <i className="fas fa-spinner fa-spin text-warning"></i>
                            </div>
                          )}
                          {pincodeValid === true && (
                            <div className="valid-feedback d-block">
                              <i className="fas fa-check-circle"></i> Pincode verified
                            </div>
                          )}
                          {pincodeValid === false && (
                            <div className="invalid-feedback d-block">
                              <i className="fas fa-times-circle"></i> Invalid pincode
                            </div>
                          )}
                          {serviceability && !serviceability.serviceable && (
                            <div className="alert alert-danger mt-2 mb-0 py-2">
                              <i className="fas fa-exclamation-triangle"></i> {serviceability.message}
                            </div>
                          )}
                          {serviceability && serviceability.serviceable && !serviceability.cod && (
                            <div className="alert alert-warning mt-2 mb-0 py-2">
                              <i className="fas fa-info-circle"></i> {serviceability.message}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="col-12">
                        <label className="form-label fw-bold">Address *</label>
                        <textarea 
                          className="form-control" 
                          rows="3"
                          value={formData.address}
                          onChange={(e) => setFormData({...formData, address: e.target.value})}
                          required
                        ></textarea>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">City *</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={formData.city}
                          onChange={(e) => setFormData({...formData, city: e.target.value})}
                          required 
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">State *</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          value={formData.state}
                          onChange={(e) => setFormData({...formData, state: e.target.value})}
                          required 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm">
                  <div className="card-body p-4">
                    <h5 className="fw-bold mb-4">
                      <i className="fas fa-wallet text-warning me-2"></i>
                      Payment Method
                    </h5>
                    {paymentMethods.length === 0 ? (
                      <div className="text-center py-3">
                        <i className="fas fa-spinner fa-spin text-warning fs-4"></i>
                        <p className="text-muted mt-2 mb-0">Loading payment methods...</p>
                      </div>
                    ) : (
                      <div className="row g-3">
                        {paymentMethods.map((method) => (
                          <div key={method.id} className="col-md-6">
                            <div className="form-check p-3 border rounded">
                              <input 
                                className="form-check-input" 
                                type="radio" 
                                name="payment" 
                                id={method.type} 
                                value={method.type}
                                checked={formData.paymentMethod === method.type}
                                onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                              />
                              <label className="form-check-label fw-bold" htmlFor={method.type}>
                                <i className={`${method.icon} me-2`}></i>
                                {method.name}
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="card border-0 shadow-sm mb-3">
                  <div className="card-body p-4">
                    <OffersSection position="checkout" onApplyCoupon={(code) => { setCouponCode(code); handleApplyCoupon(code); }} />
                    
                    <AvailableCoupons onApplyCoupon={(code) => { setCouponCode(code); handleApplyCoupon(code); }} />
                    
                    <h5 className="fw-bold mb-3">
                      <i className="fas fa-tag text-warning me-2"></i>
                      Apply Coupon
                    </h5>
                    {!appliedCoupon ? (
                      <div className="input-group">
                        <input 
                          type="text" 
                          className="form-control" 
                          placeholder="Enter coupon code" 
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        />
                        <button 
                          type="button"
                          className="btn btn-warning text-dark fw-bold" 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleApplyCoupon();
                          }}
                          disabled={couponLoading || !couponCode.trim()}
                        >
                          {couponLoading ? <i className="fas fa-spinner fa-spin"></i> : 'Apply'}
                        </button>
                      </div>
                    ) : (
                      <div className="alert alert-success d-flex justify-content-between align-items-center mb-0">
                        <span><i className="fas fa-check-circle me-2"></i>{appliedCoupon.code} applied - Save ₹{appliedCoupon.discount}</span>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveCoupon();
                        }}>
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="card border-0 shadow-sm mb-3">
                  <div className="card-body p-4">
                    <h5 className="fw-bold mb-3">Order Summary</h5>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Subtotal ({cartItems.length} items)</span>
                      <span className="fw-bold">₹{subtotal.toLocaleString()}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span>Shipping</span>
                      <span className="fw-bold">
                        {shipping === 0 ? <span className="text-success">FREE</span> : `₹${shipping}`}
                      </span>
                    </div>
                    {discount > 0 && (
                      <div className="d-flex justify-content-between mb-2 text-success">
                        <span><i className="fas fa-tag me-1"></i>Coupon Discount</span>
                        <span className="fw-bold">-₹{discount.toLocaleString()}</span>
                      </div>
                    )}
                    <hr />
                    <div className="d-flex justify-content-between mb-3">
                      <h5 className="fw-bold mb-0">Total</h5>
                      <h5 className="fw-bold text-warning mb-0">₹{Math.round(total).toLocaleString()}</h5>
                    </div>
                    <button type="submit" className="btn w-100 fw-bold py-3 text-dark" style={{backgroundColor: '#ffc107'}} disabled={loading}>
                      {loading ? (
                        <><i className="fas fa-spinner fa-spin me-2"></i>Processing...</>
                      ) : (
                        <><i className="fas fa-check-circle me-2"></i>Place Order</>
                      )}
                    </button>
                    {shipping > 0 && (
                      <p className="text-muted text-center mt-2 mb-0" style={{fontSize: '0.85rem'}}>
                        <i className="fas fa-info-circle me-1"></i>
                        Add ₹{(shippingConfig.threshold - subtotal).toLocaleString()} more for FREE shipping
                      </p>
                    )}
                  </div>
                </div>

                {suggestions.length > 0 && (
                  <div className="card border-0 shadow-sm">
                    <div className="card-body p-4">
                      <h6 className="fw-bold mb-3">
                        <i className="fas fa-lightbulb text-warning me-2"></i>
                        You May Also Like
                      </h6>
                      <div className="row g-2">
                        {suggestions.map(product => (
                          <div key={product.id} className="col-6">
                            <div className="card h-100">
                              <img 
                                src={product.image} 
                                alt={product.name} 
                                className="card-img-top" 
                                style={{height: '100px', objectFit: 'cover'}} 
                              />
                              <div className="card-body p-2">
                                <p className="mb-1" style={{fontSize: '0.75rem', lineHeight: '1.2'}}>
                                  {product.name.substring(0, 30)}...
                                </p>
                                <p className="text-warning fw-bold mb-2" style={{fontSize: '0.85rem'}}>
                                  ₹{product.price.toLocaleString()}
                                </p>
                                <button 
                                  type="button"
                                  className="btn btn-sm btn-warning w-100" 
                                  onClick={() => handleAddToCart(product)}
                                  disabled={addingToCart[product.id]}
                                >
                                  {addingToCart[product.id] ? (
                                    <i className="fas fa-spinner fa-spin"></i>
                                  ) : (
                                    <i className="fas fa-cart-plus"></i>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Footer with Policy Links */}
      <div className="bg-white border-top py-4">
        <div className="container">
          <div className="row">
            <div className="col-md-12 text-center">
              <p className="text-muted mb-2" style={{fontSize: '0.85rem'}}>
                By placing your order, you agree to our policies
              </p>
              <div className="d-flex justify-content-center flex-wrap gap-3">
                <a href="/terms-conditions" target="_blank" className="text-decoration-none text-dark">
                  <i className="fas fa-file-contract me-1"></i>Terms & Conditions
                </a>
                <span className="text-muted">|</span>
                <a href="/privacy-policy" target="_blank" className="text-decoration-none text-dark">
                  <i className="fas fa-shield-alt me-1"></i>Privacy Policy
                </a>
                <span className="text-muted">|</span>
                <a href="/refund-policy" target="_blank" className="text-decoration-none text-dark">
                  <i className="fas fa-undo me-1"></i>Cancellation & Refund
                </a>
                <span className="text-muted">|</span>
                <a href="/shipping-policy" target="_blank" className="text-decoration-none text-dark">
                  <i className="fas fa-shipping-fast me-1"></i>Shipping Policy
                </a>
              </div>
              <div className="mt-3">
                <small className="text-muted">
                  <i className="fas fa-lock me-1"></i>Secure Payment | 
                  <i className="fas fa-shield-alt ms-2 me-1"></i>100% Safe & Secure
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CheckoutPage;
