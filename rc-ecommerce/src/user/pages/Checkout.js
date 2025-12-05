import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI, razorpayAPI, productAPI, settingsAPI } from '../../utils/api';
import api from '../../utils/api';
import AlertModal from '../components/AlertModal';
import { toast } from '../../utils/toast';

const Checkout = () => {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/checkout');
    }
  }, [user, navigate]);
  const [step, setStep] = useState(1);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState('');
  const [formData, setFormData] = useState({
    email: '', name: '', phone: '', address: '', city: '', zip: '', state: '',
    cardNumber: '', cardName: '', expiry: '', cvv: ''
  });
  const [alert, setAlert] = useState({ show: false, type: 'success', message: '' });
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [shippingSettings, setShippingSettings] = useState({
    freeShippingThreshold: 999,
    standardShippingCost: 40,
    expressShippingCost: 80
  });

  useEffect(() => {
    setSelectedPayment('cod');
    fetchRecommendedProducts();
    fetchShippingSettings();
  }, [cartItems]);

  const fetchShippingSettings = async () => {
    try {
      const response = await settingsAPI.get();
      if (response.data?.success && response.data.data) {
        setShippingSettings({
          freeShippingThreshold: response.data.data.freeShippingThreshold || 999,
          standardShippingCost: response.data.data.standardShippingCost || 40,
          expressShippingCost: response.data.data.expressShippingCost || 80
        });
      }
    } catch (error) {
      console.error('Error fetching shipping settings:', error);
    }
  };

  const fetchRecommendedProducts = async () => {
    try {
      if (!cartItems || cartItems.length === 0) return;
      const categories = [...new Set(cartItems.map(item => item.category).filter(Boolean))];
      if (categories.length === 0) return;
      
      const response = await productAPI.getAll({ category: categories[0], limit: 4 });
      const filtered = (response.data?.data || response.data || []).filter(p => 
        !cartItems.some(item => (item._id || item.id) === (p._id || p.id))
      ).slice(0, 4);
      setRecommendedProducts(filtered);
    } catch (error) {
      console.error('Error fetching recommended products:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    try {
      const { couponAPI } = await import('../../utils/api');
      const response = await couponAPI.validate({ code: couponCode, cartTotal: getCartTotal() });
      setAppliedCoupon(response.data);
      setDiscount(response.data.discount);
      setAlert({ show: true, type: 'success', message: `Coupon applied! You saved ₹${response.data.discount}` });
    } catch (error) {
      setAlert({ show: true, type: 'error', message: error.message || 'Invalid coupon' });
    } finally {
      setApplyingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setDiscount(0);
    setCouponCode('');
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

  const handleRazorpayPayment = async (orderData) => {
    const res = await loadRazorpay();
    if (!res) {
      setAlert({ show: true, type: 'error', message: 'Razorpay SDK failed to load' });
      return;
    }

    try {
      const { data } = await razorpayAPI.createOrder(getCartTotal() - discount);

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_dummy',
        amount: data.data.amount,
        currency: 'INR',
        name: 'Wing Hobbies',
        description: 'Order Payment',
        order_id: data.data.id,
        handler: async (response) => {
          try {
            const verifyResponse = await razorpayAPI.verifyPayment(response);
            if (verifyResponse.data.success) {
              orderData.payment.status = 'paid';
              const orderResponse = await orderAPI.create(orderData, token);
              if (orderResponse.data.success) {
                await clearCart(true);
                navigate('/orders');
              }
            }
          } catch (error) {
            setAlert({ show: true, type: 'error', message: 'Payment verification failed' });
          }
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone
        },
        theme: { color: '#ffc107' }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      setAlert({ show: true, type: 'error', message: 'Payment failed' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (step === 1) {
      // Validate shipping info
      if (!formData.name || !formData.email || !formData.phone || !formData.address || !formData.city || !formData.state) {
        setAlert({ show: true, type: 'error', message: 'Please fill all required fields' });
        return;
      }
      setStep(2);
    } else if (step === 2) {
      // Validate payment method
      if (!selectedPayment) {
        setAlert({ show: true, type: 'error', message: 'Please select a payment method' });
        return;
      }
      setStep(3);
    } else {
      try {
        // Validate cart before creating order
        if (!cartItems || cartItems.length === 0) {
          setAlert({ show: true, type: 'error', message: 'Your cart is empty' });
          return;
        }
        
        const cartTotal = getCartTotal();
        if (!cartTotal || cartTotal <= 0) {
          setAlert({ show: true, type: 'error', message: 'Invalid cart total' });
          return;
        }
        
        // Dynamic shipping calculation from settings
        const shippingCost = cartTotal >= shippingSettings.freeShippingThreshold ? 0 : shippingSettings.standardShippingCost;
        
        // GST calculation based on product categories
        const taxRate = 0.18; // 18% GST for electronics
        const taxableAmount = cartTotal - (discount || 0);
        const taxAmount = taxableAmount * taxRate;
        const finalTotal = cartTotal + shippingCost + taxAmount - (discount || 0);
        
        if (finalTotal <= 0) {
          setAlert({ show: true, type: 'error', message: 'Invalid order total' });
          return;
        }

        const orderData = {
          user: user?._id || user?.id,
          items: cartItems.map(item => ({
            product: item.productId || item._id || item.id,
            name: item.name || 'Product',
            price: Number(item.price) || 0,
            quantity: Number(item.quantity) || 1,
            image: item.image || ''
          })),
          shipping: {
            name: formData.name.trim(),
            address: formData.address.trim(),
            city: formData.city.trim(),
            state: formData.state.trim(),
            zipCode: formData.zip || '000000',
            phone: formData.phone.trim(),
            email: formData.email.trim()
          },
          payment: {
            method: selectedPayment,
            status: selectedPayment === 'cod' ? 'pending' : 'paid'
          },
          summary: {
            subtotal: Number(cartTotal),
            shipping: shippingCost,
            discount: Number(discount) || 0,
            total: Number(finalTotal.toFixed(2))
          }
        };


        
        // Validate required fields before sending
        if (!orderData.items || orderData.items.length === 0) {
          setAlert({ show: true, type: 'error', message: 'Cart is empty' });
          return;
        }
        
        if (!orderData.shipping.name || !orderData.shipping.address || !orderData.shipping.city || !orderData.shipping.phone || !orderData.shipping.state) {
          setAlert({ show: true, type: 'error', message: 'Please fill all shipping details' });
          return;
        }
        
        if (selectedPayment === 'card' || selectedPayment === 'upi' || selectedPayment === 'netbanking') {
          await handleRazorpayPayment(orderData);
        } else {
          // For COD and other non-Razorpay payments
          const response = await orderAPI.create(orderData, token);
          if (response.success) {
            setAlert({ show: true, type: 'success', message: 'Order placed successfully!' });
            await clearCart(true);
            setTimeout(() => navigate('/orders'), 2000);
          }
        }
      } catch (error) {
        console.error('Order creation error:', error);
        console.error('Error response data:', error.response?.data);
        console.error('Error message:', error.response?.data?.error?.message);
        console.error('Error details:', error.response?.data?.error?.details);
        console.error('Error status:', error.response?.status);
        
        const errorData = error.response?.data?.error;
        let errorMessage = 'Failed to place order';
        
        console.log('Processing error data:', errorData);
        
        if (errorData?.type === 'INSUFFICIENT_STOCK') {
          errorMessage = errorData.message + '. Please update quantities and try again.';
        } else if (errorData?.type === 'PRODUCT_NOT_FOUND') {
          errorMessage = 'Some products in your cart are no longer available. Please refresh and try again.';
        } else {
          errorMessage = errorData?.message || 
                        error.response?.data?.message || 
                        error.message || 
                        'Failed to place order';
        }
        
        console.log('Final error message:', errorMessage);
        
        setAlert({ show: true, type: 'error', message: errorMessage });
      }
    }
  };

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">Checkout</h2>
      
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex mb-4">
                {[1, 2, 3].map(s => (
                  <div key={s} className="flex-grow-1 text-center">
                    <div className={`badge ${step >= s ? 'bg-warning' : 'bg-secondary'} rounded-circle p-3 mb-2`}>
                      {s}
                    </div>
                    <p className="small mb-0">{s === 1 ? 'Shipping' : s === 2 ? 'Payment' : 'Review'}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSubmit}>
                {step === 1 && (
                  <div>
                    <h5 className="fw-bold mb-3">Shipping Information</h5>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label">Full Name</label>
                        <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Email</label>
                        <input type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Phone</label>
                        <input type="tel" className="form-control" name="phone" value={formData.phone} onChange={handleChange} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Address</label>
                        <input type="text" className="form-control" name="address" value={formData.address} onChange={handleChange} required />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label">City</label>
                        <input type="text" className="form-control" name="city" value={formData.city} onChange={handleChange} required />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label">ZIP Code</label>
                        <input type="text" className="form-control" name="zip" value={formData.zip} onChange={handleChange} required />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label">State</label>
                        <select className="form-select" name="state" value={formData.state} onChange={handleChange} required>
                          <option value="">Select State</option>
                          <option value="Andhra Pradesh">Andhra Pradesh</option>
                          <option value="Delhi">Delhi</option>
                          <option value="Gujarat">Gujarat</option>
                          <option value="Karnataka">Karnataka</option>
                          <option value="Maharashtra">Maharashtra</option>
                          <option value="Punjab">Punjab</option>
                          <option value="Rajasthan">Rajasthan</option>
                          <option value="Tamil Nadu">Tamil Nadu</option>
                          <option value="Uttar Pradesh">Uttar Pradesh</option>
                          <option value="West Bengal">West Bengal</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <h5 className="fw-bold mb-3">Select Payment Method</h5>
                    <div className="row g-3 mb-4">
                      <div className="col-md-6">
                        <div className={`card cursor-pointer ${selectedPayment === 'card' ? 'border-warning border-3' : ''}`} onClick={() => setSelectedPayment('card')} style={{ cursor: 'pointer' }}>
                          <div className="card-body text-center">
                            <i className="fas fa-credit-card fs-2 mb-2 text-primary"></i>
                            <h6 className="mb-0">Credit/Debit Card</h6>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className={`card cursor-pointer ${selectedPayment === 'upi' ? 'border-warning border-3' : ''}`} onClick={() => setSelectedPayment('upi')} style={{ cursor: 'pointer' }}>
                          <div className="card-body text-center">
                            <i className="fas fa-mobile-alt fs-2 mb-2 text-info"></i>
                            <h6 className="mb-0">UPI Payment</h6>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className={`card cursor-pointer ${selectedPayment === 'netbanking' ? 'border-warning border-3' : ''}`} onClick={() => setSelectedPayment('netbanking')} style={{ cursor: 'pointer' }}>
                          <div className="card-body text-center">
                            <i className="fas fa-university fs-2 mb-2 text-secondary"></i>
                            <h6 className="mb-0">Net Banking</h6>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className={`card cursor-pointer ${selectedPayment === 'cod' ? 'border-warning border-3' : ''}`} onClick={() => setSelectedPayment('cod')} style={{ cursor: 'pointer' }}>
                          <div className="card-body text-center">
                            <i className="fas fa-money-bill-wave fs-2 mb-2 text-success"></i>
                            <h6 className="mb-0">Cash on Delivery</h6>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className={`card cursor-pointer ${selectedPayment === 'wallet' ? 'border-warning border-3' : ''}`} onClick={() => setSelectedPayment('wallet')} style={{ cursor: 'pointer' }}>
                          <div className="card-body text-center">
                            <i className="fas fa-wallet fs-2 mb-2 text-warning"></i>
                            <h6 className="mb-0">Digital Wallet</h6>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className={`card cursor-pointer ${selectedPayment === 'emi' ? 'border-warning border-3' : ''}`} onClick={() => setSelectedPayment('emi')} style={{ cursor: 'pointer' }}>
                          <div className="card-body text-center">
                            <i className="fas fa-calendar-alt fs-2 mb-2 text-danger"></i>
                            <h6 className="mb-0">EMI Options</h6>
                          </div>
                        </div>
                      </div>
                    </div>

                    {selectedPayment === 'card' && (
                      <div className="row g-3">
                        <div className="col-12">
                          <label className="form-label">Card Number</label>
                          <input type="text" className="form-control" name="cardNumber" placeholder="1234 5678 9012 3456" value={formData.cardNumber} onChange={handleChange} />
                        </div>
                        <div className="col-12">
                          <label className="form-label">Cardholder Name</label>
                          <input type="text" className="form-control" name="cardName" value={formData.cardName} onChange={handleChange} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">Expiry Date</label>
                          <input type="text" className="form-control" name="expiry" placeholder="MM/YY" value={formData.expiry} onChange={handleChange} />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label">CVV</label>
                          <input type="text" className="form-control" name="cvv" placeholder="123" value={formData.cvv} onChange={handleChange} />
                        </div>
                      </div>
                    )}

                    {selectedPayment === 'upi' && (
                      <div>
                        <label className="form-label">UPI ID</label>
                        <input type="text" className="form-control" placeholder="yourname@upi" />
                      </div>
                    )}

                    {selectedPayment === 'netbanking' && (
                      <div>
                        <label className="form-label">Select Bank</label>
                        <select className="form-select">
                          <option>HDFC Bank</option>
                          <option>ICICI Bank</option>
                          <option>SBI</option>
                          <option>Axis Bank</option>
                        </select>
                      </div>
                    )}

                    {selectedPayment === 'wallet' && (
                      <div>
                        <label className="form-label">Select Wallet</label>
                        <select className="form-select">
                          <option>Paytm</option>
                          <option>PhonePe</option>
                          <option>Google Pay</option>
                          <option>Amazon Pay</option>
                        </select>
                      </div>
                    )}

                    {selectedPayment === 'cod' && (
                      <div className="alert alert-info">
                        <i className="fas fa-info-circle me-2"></i>
                        Pay cash when your order is delivered to your doorstep.
                      </div>
                    )}

                    {selectedPayment === 'emi' && (
                      <div>
                        <label className="form-label">Select EMI Plan</label>
                        <select className="form-select">
                          <option>3 Months - No Cost EMI</option>
                          <option>6 Months - ₹{Math.floor(getCartTotal() / 6)}/month</option>
                          <option>9 Months - ₹{Math.floor(getCartTotal() / 9)}/month</option>
                          <option>12 Months - ₹{Math.floor(getCartTotal() / 12)}/month</option>
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <h5 className="fw-bold mb-3">Review Order</h5>
                    <div className="mb-3">
                      <h6>Shipping To:</h6>
                      <p className="mb-0">{formData.name}</p>
                      <p className="mb-0">{formData.address}, {formData.city}</p>
                      <p className="mb-0">{formData.state} - {formData.zip}</p>
                    </div>
                    <div>
                      <h6>Payment Method:</h6>
                      <p className="mb-0 text-capitalize">{selectedPayment}</p>
                    </div>
                  </div>
                )}

                <div className="d-flex gap-2 mt-4">
                  {step > 1 && (
                    <button type="button" className="btn btn-secondary" onClick={() => setStep(step - 1)}>
                      Back
                    </button>
                  )}
                  <button type="submit" className="btn btn-warning flex-grow-1">
                    {step === 3 ? 'Place Order' : 'Continue'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm position-sticky" style={{top: '80px'}}>
            <div className="card-header bg-warning">
              <h5 className="mb-0 fw-bold">Order Summary</h5>
            </div>
            <div className="card-body">
              {cartItems.map(item => (
                <div key={item._id || item.id || item.productId} className="d-flex justify-content-between mb-2">
                  <span>{item.name} x{item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal</span>
                <span>₹{getCartTotal().toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Shipping</span>
                {(() => {
                  const cartTotal = getCartTotal();
                  const shippingCost = cartTotal >= shippingSettings.freeShippingThreshold ? 0 : shippingSettings.standardShippingCost;
                  
                  return shippingCost === 0 ? (
                    <span className="text-success">Free</span>
                  ) : (
                    <span>₹{shippingCost}</span>
                  );
                })()}
              </div>
              {getCartTotal() < shippingSettings.freeShippingThreshold && (
                <div className="alert alert-info small mb-2">
                  <i className="fas fa-info-circle me-1"></i>
                  Add ₹{(shippingSettings.freeShippingThreshold - getCartTotal()).toFixed(2)} more for FREE shipping!
                </div>
              )}
              <div className="d-flex justify-content-between mb-2">
                <span>Tax (GST 18%)</span>
                <span>₹{(() => {
                  const cartTotal = getCartTotal();
                  const taxableAmount = cartTotal - (discount || 0);
                  const taxAmount = taxableAmount * 0.18;
                  return taxAmount.toFixed(2);
                })()}</span>
              </div>
              {discount > 0 && (
                <div className="d-flex justify-content-between mb-2 text-success">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-₹{discount.toFixed(2)}</span>
                </div>
              )}
              
              {/* Coupon Code */}
              <div className="mb-3">
                <label className="form-label small">Have a coupon?</label>
                {appliedCoupon ? (
                  <div className="input-group">
                    <input type="text" className="form-control" value={appliedCoupon.code} disabled />
                    <button className="btn btn-outline-danger" onClick={removeCoupon}>
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ) : (
                  <div className="input-group">
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Enter code" 
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    />
                    <button className="btn btn-warning" onClick={applyCoupon} disabled={applyingCoupon}>
                      {applyingCoupon ? 'Applying...' : 'Apply'}
                    </button>
                  </div>
                )}
              </div>
              
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>Total</span>
                <span className="text-warning">₹{(() => {
                  const cartTotal = getCartTotal();
                  const shippingCost = cartTotal >= shippingSettings.freeShippingThreshold ? 0 : shippingSettings.standardShippingCost;
                  const taxRate = 0.18;
                  const taxableAmount = cartTotal - (discount || 0);
                  const taxAmount = taxableAmount * taxRate;
                  const finalTotal = cartTotal + shippingCost + taxAmount - (discount || 0);
                  return finalTotal.toFixed(2);
                })()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Products */}
      {recommendedProducts.length > 0 && (
        <div className="mt-5">
          <h4 className="fw-bold mb-4">
            <i className="fas fa-plus-circle text-warning me-2"></i>
            Add More to Your Order
          </h4>
          <div className="row g-3">
            {recommendedProducts.map((product) => {
              const discount = product.originalPrice ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
              return (
                <div key={product._id || product.id} className="col-6 col-md-3">
                  <div className="card h-100 border-0 shadow-sm">
                    <div className="position-relative">
                      <img 
                        src={product.images?.[0] || product.image} 
                        alt={product.name} 
                        className="card-img-top" 
                        style={{height: '150px', objectFit: 'cover'}} 
                      />
                      {discount > 0 && (
                        <span className="position-absolute top-0 end-0 m-2 badge bg-danger">{discount}% OFF</span>
                      )}
                    </div>
                    <div className="card-body p-2">
                      <h6 className="card-title mb-2" style={{fontSize: '0.85rem', lineHeight: '1.3'}}>{product.name}</h6>
                      <div className="d-flex align-items-center gap-1 mb-2">
                        <span className="fw-bold text-warning" style={{fontSize: '0.9rem'}}>₹{product.price?.toLocaleString()}</span>
                        {product.originalPrice && discount > 0 && (
                          <small className="text-muted text-decoration-line-through" style={{fontSize: '0.7rem'}}>₹{product.originalPrice.toLocaleString()}</small>
                        )}
                      </div>
                    </div>
                    <div className="card-footer bg-transparent border-0 p-2">
                      <button 
                        className="btn btn-sm w-100"
                        style={{backgroundColor: '#ffc107', color: '#000', border: 'none', fontSize: '0.7rem', padding: '0.4rem'}}
                        onClick={() => {
                          addToCart({ ...product, quantity: 1 });
                          toast.success('Added to cart!');
                        }}
                        disabled={product.stock === 0}
                      >
                        <i className="fas fa-plus me-1"></i>
                        {product.stock === 0 ? 'Out of Stock' : 'Add to Order'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <AlertModal show={alert.show} type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, show: false })} />
    </div>
  );
};

export default Checkout;