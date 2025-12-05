const { db } = require('../config/firebase');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const getRazorpay = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_Rn2zVHuPW7GyVr',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'ekBp5bVfPpAZlHt5uy2wrNK4'
  });
};

const createPaymentOrder = async (req, res) => {
  try {
    const razorpay = getRazorpay();
    const { amount } = req.body;
    const options = {
      amount: amount * 100,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: { userId: req.user?.uid || 'guest' }
    };
    const order = await razorpay.orders.create(options);
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const keySecret = process.env.RAZORPAY_KEY_SECRET || 'ekBp5bVfPpAZlHt5uy2wrNK4';
    const expectedSign = crypto.createHmac('sha256', keySecret).update(sign.toString()).digest('hex');
    
    if (razorpay_signature === expectedSign) {
      const ref = db.ref('payments').push();
      await ref.set({ ...req.body, userId: req.user.uid, verified: true, createdAt: Date.now() });
      res.json({ success: true, data: { verified: true } });
    } else {
      res.status(400).json({ success: false, message: 'Invalid signature' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getPaymentHistory = async (req, res) => {
  try {
    const snapshot = await db.ref('payments').orderByChild('userId').equalTo(req.user.uid).once('value');
    const data = snapshot.val() || {};
    res.json({ success: true, data: Object.keys(data).map(id => ({ id, ...data[id] })) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createPaymentOrder, verifyPayment, getPaymentHistory };
