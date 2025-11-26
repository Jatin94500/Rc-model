const { db } = require('../config/firebase');

const getAllOrders = async (req, res) => {
  try {
    const snapshot = await db.ref('orders').once('value');
    const data = snapshot.val() || {};
    res.json({ success: true, data: Object.keys(data).map(id => ({ id, ...data[id] })) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const snapshot = await db.ref('orders').orderByChild('userId').equalTo(req.user.uid).once('value');
    const data = snapshot.val() || {};
    res.json({ success: true, data: Object.keys(data).map(id => ({ id, ...data[id] })) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getOrder = async (req, res) => {
  try {
    const snapshot = await db.ref(`orders/${req.params.id}`).once('value');
    if (!snapshot.exists()) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: { id: req.params.id, ...snapshot.val() } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createOrder = async (req, res) => {
  try {
    const ref = db.ref('orders').push();
    await ref.set({ ...req.body, userId: req.user.uid, status: 'pending', createdAt: Date.now() });
    res.json({ success: true, data: { id: ref.key, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    await db.ref(`orders/${req.params.id}`).update({ status: req.body.status });
    res.json({ success: true, data: { id: req.params.id, status: req.body.status } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const cancelOrder = async (req, res) => {
  try {
    await db.ref(`orders/${req.params.id}`).update({ status: 'cancelled' });
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllOrders, getUserOrders, getOrder, createOrder, updateOrderStatus, cancelOrder };
