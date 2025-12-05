const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_Rn2zVHuPW7GyVr',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'ekBp5bVfPpAZlHt5uy2wrNK4'
});

router.post('/create-order', requireAuth, async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount) return res.status(400).json({ success: false, message: 'Missing amount' });

    const options = {
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);
    res.json({ success: true, data: { ...order, id: order.id } });
  } catch (err) {
    console.error('Razorpay order creation error:', err);
    res.status(500).json({ success: false, message: err.message || 'Error creating payment order' });
  }
});

router.post('/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'ekBp5bVfPpAZlHt5uy2wrNK4')
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature === expectedSign) {
      res.json({ success: true, verified: true, data: { verified: true } });
    } else {
      res.status(400).json({ success: false, verified: false, message: 'Invalid signature' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'Verification failed' });
  }
});

module.exports = router;
