const { db } = require('../config/firebase');
const { sendOrderEmail } = require('../services/emailService');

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
    const orderId = req.params.id;
    const snapshot = await db.ref('orders').orderByChild('orderId').equalTo(orderId).once('value');
    const data = snapshot.val();
    
    if (!data) {
      const directSnapshot = await db.ref(`orders/${orderId}`).once('value');
      if (!directSnapshot.exists()) return res.status(404).json({ success: false, message: 'Order not found' });
      return res.json({ success: true, data: { id: orderId, ...directSnapshot.val() } });
    }
    
    const key = Object.keys(data)[0];
    res.json({ success: true, data: { id: key, ...data[key] } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createOrder = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required' });
    
    const { items, coupon } = req.body;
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
    
    // Apply coupon usage count if coupon was used
    if (coupon && coupon.code) {
      const couponSnapshot = await db.ref('coupons').orderByChild('code').equalTo(coupon.code).once('value');
      if (couponSnapshot.exists()) {
        const couponId = Object.keys(couponSnapshot.val())[0];
        await db.ref(`coupons/${couponId}/usedCount`).transaction(count => (count || 0) + 1);
      }
    }
    
    const now = new Date();
    const dateStr = now.getFullYear().toString().slice(-2) + 
                    (now.getMonth() + 1).toString().padStart(2, '0') + 
                    now.getDate().toString().padStart(2, '0');
    
    // Get today's order count for sequential numbering
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const todayOrders = await db.ref('orders')
      .orderByChild('createdAt')
      .startAt(todayStart)
      .once('value');
    const orderCount = (todayOrders.val() ? Object.keys(todayOrders.val()).length : 0) + 1;
    const orderId = `WH${dateStr}${orderCount.toString().padStart(4, '0')}`;
    const orderData = {
      ...req.body,
      orderId,
      userId: req.user.uid,
      userEmail: req.body.shipping?.email || req.user.email,
      userName: req.body.shipping?.name || req.user.displayName,
      status: 'pending',
      paymentStatus: req.body.payment?.razorpayPaymentId ? 'paid' : (req.body.payment?.method === 'cod' ? 'pending' : 'pending'),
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
    
    await db.ref(`orders/${orderId}`).set(orderData);
    sendOrderEmail(orderData);
    res.json({ success: true, data: { id: orderId, ...orderData } });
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
