const { db } = require('../config/firebase');
const { sendOrderEmail } = require('../services/emailService');
const { sendOrderConfirmation } = require('../services/smsService');
const { AppError, errorTypes, validateInput, withTimeout, retryOperation } = require('../middleware/errorHandler');

const orderLocks = new Map();
const processedPayments = new Map();
const stockReservations = new Map(); // Track reserved stock: productId -> [{userId, quantity, timestamp}]

const getAllOrders = async (req, res, next) => {
  try {
    const snapshot = await withTimeout(db.ref('orders').once('value'));
    const data = snapshot.val() || {};
    res.json({ success: true, data: Object.keys(data).map(id => ({ id, ...data[id] })) });
  } catch (err) {
    next(err);
  }
};

const getUserOrders = async (req, res, next) => {
  try {
    const snapshot = await withTimeout(db.ref('orders').orderByChild('userId').equalTo(req.user.uid).once('value'));
    const data = snapshot.val() || {};
    res.json({ success: true, data: Object.keys(data).map(id => ({ id, ...data[id] })) });
  } catch (err) {
    next(err);
  }
};

const getOrder = async (req, res, next) => {
  try {
    const orderId = req.params.id;
    const snapshot = await withTimeout(db.ref('orders').orderByChild('orderId').equalTo(orderId).once('value'));
    const data = snapshot.val();
    
    if (!data) {
      const directSnapshot = await withTimeout(db.ref(`orders/${orderId}`).once('value'));
      if (!directSnapshot.exists()) throw new AppError('Order not found', 404, errorTypes.NOT_FOUND);
      return res.json({ success: true, data: { id: orderId, ...directSnapshot.val() } });
    }
    
    const key = Object.keys(data)[0];
    res.json({ success: true, data: { id: key, ...data[key] } });
  } catch (err) {
    next(err);
  }
};

const createOrder = async (req, res, next) => {
  const lockKey = `${req.user?.uid}_${Date.now()}`;
  
  try {
    if (!req.user) throw new AppError('Authentication required', 401, errorTypes.UNAUTHORIZED);
    
    // Prevent duplicate order creation
    if (orderLocks.has(req.user.uid)) {
      throw new AppError('Order already being processed', 409, errorTypes.VALIDATION);
    }
    orderLocks.set(req.user.uid, lockKey);
    
    // Validate input
    validateInput({
      items: { required: true, type: 'object' },
      shipping: { required: true, type: 'object' },
      payment: { required: true, type: 'object' },
      summary: { required: true, type: 'object' }
    }, req.body);
    
    const { items, shipping, payment, summary, coupon } = req.body;
    
    // Validate items
    if (!items || items.length === 0) throw new AppError('Cart is empty', 400, errorTypes.VALIDATION);
    
    // Validate shipping address
    if (!shipping.name || !shipping.phone || !shipping.address || !shipping.city || !shipping.pincode) {
      throw new AppError('Incomplete shipping address', 400, errorTypes.VALIDATION);
    }
    
    // Validate pincode format
    if (!/^\d{6}$/.test(shipping.pincode)) {
      throw new AppError('Invalid pincode format', 400, errorTypes.VALIDATION);
    }
    
    // Validate phone format
    if (!/^\d{10}$/.test(shipping.phone.replace(/[^\d]/g, ''))) {
      throw new AppError('Invalid phone number', 400, errorTypes.VALIDATION);
    }
    
    // Prevent payment duplication
    if (payment.razorpayPaymentId) {
      if (processedPayments.has(payment.razorpayPaymentId)) {
        throw new AppError('Payment already processed', 409, errorTypes.PAYMENT);
      }
      processedPayments.set(payment.razorpayPaymentId, true);
      setTimeout(() => processedPayments.delete(payment.razorpayPaymentId), 600000);
    }
    
    // Fetch and validate products with current prices
    const validatedItems = [];
    let calculatedSubtotal = 0;
    
    for (const item of items) {
      const productSnap = await withTimeout(db.ref(`products/${item.product}`).once('value'));
      if (!productSnap.exists()) {
        throw new AppError(`Product ${item.name} not found`, 404, errorTypes.NOT_FOUND);
      }
      
      const product = productSnap.val();
      
      // Validate stock
      if ((product.stock || 0) < item.quantity) {
        throw new AppError(`Insufficient stock for ${item.name}. Available: ${product.stock || 0}`, 400, errorTypes.INVENTORY);
      }
      
      // Validate price (prevent price manipulation)
      if (Math.abs(product.price - item.price) > 0.01) {
        throw new AppError(`Price changed for ${item.name}. Please refresh cart`, 400, errorTypes.VALIDATION);
      }
      
      calculatedSubtotal += product.price * item.quantity;
      validatedItems.push({ ...item, currentPrice: product.price });
    }
    
    // Validate cart total
    if (Math.abs(calculatedSubtotal - summary.subtotal) > 1) {
      throw new AppError('Cart total mismatch. Please refresh', 400, errorTypes.VALIDATION);
    }
    
    // Fetch settings for shipping calculation
    const settingsSnap = await withTimeout(db.ref('settings').once('value'));
    const settings = settingsSnap.val() || {};
    const freeShippingThreshold = settings.freeShippingThreshold || 999;
    const standardShippingCost = settings.standardShippingCost || 99;
    
    // Validate shipping cost
    const expectedShipping = calculatedSubtotal >= freeShippingThreshold ? 0 : standardShippingCost;
    if (Math.abs(expectedShipping - summary.shipping) > 0.01) {
      throw new AppError('Shipping cost mismatch. Please refresh', 400, errorTypes.VALIDATION);
    }
    
    // Validate and apply coupon
    let validatedDiscount = 0;
    if (coupon && coupon.code) {
      const couponSnapshot = await withTimeout(db.ref('coupons').once('value'));
      if (couponSnapshot.exists()) {
        const allCoupons = couponSnapshot.val();
        const couponEntry = Object.entries(allCoupons).find(([id, c]) => 
          c.code && c.code.toUpperCase() === coupon.code.toUpperCase()
        );
        
        if (couponEntry) {
          const [couponId, couponData] = couponEntry;
          
          // Validate coupon
          if (!couponData.active && couponData.active !== undefined) {
            throw new AppError('Coupon is inactive', 400, errorTypes.VALIDATION);
          }
          if (couponData.expiryDate && Date.now() > couponData.expiryDate) {
            throw new AppError('Coupon has expired', 400, errorTypes.VALIDATION);
          }
          if (couponData.minPurchase && calculatedSubtotal < couponData.minPurchase) {
            throw new AppError(`Minimum purchase of ₹${couponData.minPurchase} required`, 400, errorTypes.VALIDATION);
          }
          if (couponData.usageLimit && (couponData.usedCount || 0) >= couponData.usageLimit) {
            throw new AppError('Coupon usage limit reached', 400, errorTypes.VALIDATION);
          }
          
          // Calculate discount
          if (couponData.discountType === 'percentage') {
            validatedDiscount = Math.round((calculatedSubtotal * couponData.discountValue) / 100);
            if (couponData.maxDiscount) validatedDiscount = Math.min(validatedDiscount, couponData.maxDiscount);
          } else {
            validatedDiscount = couponData.discountValue;
          }
          
          // Increment usage count
          await db.ref(`coupons/${couponId}/usedCount`).transaction(count => (count || 0) + 1);
        }
      }
    }
    
    // Validate total
    const calculatedTotal = Math.max(0, calculatedSubtotal + expectedShipping - validatedDiscount);
    if (Math.abs(calculatedTotal - summary.total) > 1) {
      throw new AppError('Order total mismatch. Please refresh', 400, errorTypes.VALIDATION);
    }
    
    // Validate payment amount
    if (payment.razorpayPaymentId && Math.abs(calculatedTotal - summary.total) > 1) {
      throw new AppError('Payment amount mismatch', 400, errorTypes.PAYMENT);
    }
    
    // Check order limits from settings
    if (settings.minOrderAmount && calculatedTotal < settings.minOrderAmount) {
      throw new AppError(`Minimum order amount is ₹${settings.minOrderAmount}`, 400, errorTypes.VALIDATION);
    }
    if (settings.maxOrderAmount && calculatedTotal > settings.maxOrderAmount) {
      throw new AppError(`Maximum order amount is ₹${settings.maxOrderAmount}`, 400, errorTypes.VALIDATION);
    }
    
    // Deduct inventory with atomic transactions and better error handling
    const inventoryUpdates = [];
    for (const item of validatedItems) {
      let retries = 3;
      let success = false;
      
      while (retries > 0 && !success) {
        try {
          const result = await db.ref(`products/${item.product}/stock`).transaction((stock) => {
            const current = stock || 0;
            if (current < item.quantity) {
              return; // Abort - insufficient stock
            }
            return current - item.quantity;
          }, (error, committed, snapshot) => {
            if (error) {
              console.error(`Transaction error for ${item.product}:`, error);
            }
          }, false); // applyLocally = false for server-side accuracy
          
          if (!result.committed) {
            // Stock insufficient - check current stock
            const currentStockSnap = await db.ref(`products/${item.product}/stock`).once('value');
            const currentStock = currentStockSnap.val() || 0;
            throw new AppError(
              `Sorry, only ${currentStock} unit(s) of ${item.name} available. Please update your cart.`,
              400,
              errorTypes.INVENTORY
            );
          }
          
          inventoryUpdates.push({ product: item.product, quantity: item.quantity });
          success = true;
        } catch (err) {
          retries--;
          if (retries === 0 || err.statusCode === 400) {
            // Rollback all successful inventory updates
            for (const update of inventoryUpdates) {
              await db.ref(`products/${update.product}/stock`).transaction(stock => (stock || 0) + update.quantity);
            }
            throw err;
          }
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
    }
    
    // Generate order ID
    const now = new Date();
    const dateStr = now.getFullYear().toString().slice(-2) + 
                    (now.getMonth() + 1).toString().padStart(2, '0') + 
                    now.getDate().toString().padStart(2, '0');
    
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const todayOrders = await withTimeout(db.ref('orders').orderByChild('createdAt').startAt(todayStart).once('value'));
    const orderCount = (todayOrders.val() ? Object.keys(todayOrders.val()).length : 0) + 1;
    const orderId = `WH${dateStr}${orderCount.toString().padStart(4, '0')}`;
    
    // Create order data
    const orderData = {
      orderId,
      userId: req.user.uid,
      userEmail: shipping.email || req.user.email,
      userName: shipping.name || req.user.displayName,
      items: validatedItems,
      shipping,
      payment: {
        ...payment,
        method: payment.method || 'cod'
      },
      summary: {
        subtotal: calculatedSubtotal,
        shipping: expectedShipping,
        discount: validatedDiscount,
        total: calculatedTotal
      },
      coupon: coupon && validatedDiscount > 0 ? { code: coupon.code, discount: validatedDiscount } : null,
      status: 'pending',
      paymentStatus: payment.razorpayPaymentId ? 'paid' : (payment.method === 'cod' ? 'pending' : 'pending'),
      statusHistory: [{
        status: 'pending',
        timestamp: Date.now(),
        note: 'Order placed',
        updatedBy: 'system'
      }],
      trackingNumber: orderId,
      estimatedDelivery: Date.now() + (7 * 24 * 60 * 60 * 1000),
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    
    // Save order with retry
    await retryOperation(async () => {
      await withTimeout(db.ref(`orders/${orderId}`).set(orderData));
    });
    
    // Send email and SMS (non-blocking)
    sendOrderEmail(orderData).catch(err => console.error('Email error:', err));
    sendOrderConfirmation(shipping.phone, orderId, calculatedTotal).catch(err => console.error('SMS error:', err));
    
    res.json({ success: true, data: { id: orderId, ...orderData } });
  } catch (err) {
    next(err);
  } finally {
    // Release lock
    if (orderLocks.get(req.user?.uid) === lockKey) {
      orderLocks.delete(req.user.uid);
    }
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    validateInput({
      status: { required: true, type: 'string' }
    }, req.body);
    
    const { status, note } = req.body;
    const orderRef = db.ref(`orders/${req.params.id}`);
    const snapshot = await withTimeout(orderRef.once('value'));
    
    if (!snapshot.exists()) throw new AppError('Order not found', 404, errorTypes.NOT_FOUND);
    
    const order = snapshot.val();
    const statusHistory = order.statusHistory || [];
    statusHistory.push({
      status,
      timestamp: Date.now(),
      note: note || `Status updated to ${status}`
    });
    
    await withTimeout(orderRef.update({ status, statusHistory, updatedAt: Date.now() }));
    res.json({ success: true, data: { id: req.params.id, status, statusHistory } });
  } catch (err) {
    next(err);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const orderRef = db.ref(`orders/${req.params.id}`);
    const snapshot = await withTimeout(orderRef.once('value'));
    
    if (!snapshot.exists()) throw new AppError('Order not found', 404, errorTypes.NOT_FOUND);
    
    const order = snapshot.val();
    
    // Restore inventory
    if (order.items) {
      for (const item of order.items) {
        await db.ref(`products/${item.product}/stock`).transaction(stock => (stock || 0) + item.quantity);
      }
    }
    
    await withTimeout(orderRef.update({ status: 'cancelled', updatedAt: Date.now() }));
    res.json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};

// Cleanup old locks, payments, and reservations
setInterval(() => {
  const now = Date.now();
  
  // Clean old order locks (5 minutes)
  for (const [key, timestamp] of orderLocks.entries()) {
    if (typeof timestamp === 'number' && now - timestamp > 300000) {
      orderLocks.delete(key);
    }
  }
  
  // Clean old payment records (10 minutes)
  for (const [paymentId, timestamp] of processedPayments.entries()) {
    if (typeof timestamp === 'number' && now - timestamp > 600000) {
      processedPayments.delete(paymentId);
    }
  }
  
  // Clean old stock reservations (15 minutes)
  for (const [productId, reservations] of stockReservations.entries()) {
    const validReservations = reservations.filter(r => now - r.timestamp < 900000);
    if (validReservations.length === 0) {
      stockReservations.delete(productId);
    } else {
      stockReservations.set(productId, validReservations);
    }
  }
}, 60000); // Run every minute

module.exports = { getAllOrders, getUserOrders, getOrder, createOrder, updateOrderStatus, cancelOrder };
