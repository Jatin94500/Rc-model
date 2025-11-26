const express = require('express');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.post('/razorpay/create-order', requireAuth, async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount) return res.status(400).json({ success: false, message: 'Missing amount' });

    const order = {
      id: `order_${Date.now()}`,
      amount: amount * 100,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      status: 'created'
    };

    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating payment order' });
  }
});

router.post('/razorpay/verify', async (req, res) => {
  res.json({ success: true, data: { verified: true } });
});

module.exports = router;
