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
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required' });
    
    const { items } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }
    
    // Validate inventory
    for (const item of items) {
      const productSnap = await db.ref(`products/${item.product}`).once('value');
      if (!productSnap.exists()) {
        return res.status(400).json({ success: false, message: `Product ${item.name} not found` });
      }
      const product = productSnap.val();
      if ((product.stock || 0) < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${item.name}` });
      }
    }
    
    // Deduct inventory
    for (const item of items) {
      await db.ref(`products/${item.product}/stock`).transaction(stock => (stock || 0) - item.quantity);
    }
    
    const trackingNumber = `WH${Date.now()}${Math.floor(Math.random() * 10000)}`;
    const ref = db.ref('orders').push();
    const orderData = {
      ...req.body,
      orderId: trackingNumber,
      userId: req.user.uid,
      status: 'pending',
      statusHistory: [{
        status: 'pending',
        timestamp: Date.now(),
        note: 'Order placed'
      }],
      trackingNumber,
      estimatedDelivery: Date.now() + (7 * 24 * 60 * 60 * 1000),
      createdAt: Date.now()
    };
    
    await ref.set(orderData);
    res.json({ success: true, data: { id: ref.key, ...orderData } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const orderRef = db.ref(`orders/${req.params.id}`);
    const snapshot = await orderRef.once('value');
    
    if (!snapshot.exists()) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    
    const order = snapshot.val();
    const statusHistory = order.statusHistory || [];
    statusHistory.push({
      status,
      timestamp: Date.now(),
      note: note || `Status updated to ${status}`
    });
    
    await orderRef.update({ status, statusHistory });
    res.json({ success: true, data: { id: req.params.id, status, statusHistory } });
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
