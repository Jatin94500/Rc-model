const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { requireAuth } = require('../middleware/auth');
const { AppError, errorTypes, validateInput, retryOperation } = require('../middleware/errorHandler');
const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_Rn2zVHuPW7GyVr',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'ekBp5bVfPpAZlHt5uy2wrNK4'
});

const paymentCache = new Map();

router.post('/create-order', requireAuth, async (req, res, next) => {
  try {
    validateInput({
      amount: { required: true, type: 'number', min: 1 }
    }, req.body);
    
    const { amount } = req.body;
    const options = {
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1
    };

    const order = await retryOperation(() => razorpay.orders.create(options));
    res.json({ success: true, data: { ...order, id: order.id } });
  } catch (err) {
    next(new AppError(err.message || 'Payment gateway error', 500, errorTypes.PAYMENT));
  }
});

router.post('/verify', async (req, res, next) => {
  try {
    validateInput({
      razorpay_order_id: { required: true, type: 'string' },
      razorpay_payment_id: { required: true, type: 'string' },
      razorpay_signature: { required: true, type: 'string' }
    }, req.body);
    
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    // Prevent double charge
    const cacheKey = `${razorpay_order_id}_${razorpay_payment_id}`;
    if (paymentCache.has(cacheKey)) {
      return res.json({ success: true, verified: true, data: { verified: true, cached: true } });
    }
    
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'ekBp5bVfPpAZlHt5uy2wrNK4')
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature === expectedSign) {
      paymentCache.set(cacheKey, true);
      setTimeout(() => paymentCache.delete(cacheKey), 300000); // 5 min cache
      res.json({ success: true, verified: true, data: { verified: true } });
    } else {
      throw new AppError('Invalid payment signature', 400, errorTypes.PAYMENT);
    }
  } catch (err) {
    next(err.isOperational ? err : new AppError('Payment verification failed', 500, errorTypes.PAYMENT));
  }
});

router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const body = req.body.toString();
    
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '')
      .update(body)
      .digest('hex');
    
    if (signature !== expectedSignature) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }
    
    const event = JSON.parse(body);
    console.log('Webhook event:', event.event, event.payload);
    
    res.json({ success: true });
  } catch (err) {
    console.error('Webhook error:', err);
    res.status(500).json({ success: false });
  }
});

module.exports = router;
