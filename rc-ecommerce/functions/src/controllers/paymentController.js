const { db } = require('../config/firebase');

const createPaymentOrder = async (req, res) => {
  try {
    const order = { id: `order_${Date.now()}`, amount: req.body.amount * 100, currency: 'INR' };
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const ref = db.ref('payments').push();
    await ref.set({ ...req.body, userId: req.user.uid, createdAt: Date.now() });
    res.json({ success: true, data: { verified: true } });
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
