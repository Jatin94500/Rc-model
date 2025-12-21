const express = require('express');
const { db } = require('../config/firebase');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireAdmin, async (req, res) => {
  try {
    const usersSnapshot = await db.ref('users').once('value');
    const usersData = usersSnapshot.val() || {};
    
    const ordersSnapshot = await db.ref('orders').once('value');
    const ordersData = ordersSnapshot.val() || {};
    
    const users = await Promise.all(Object.keys(usersData).map(async (id) => {
      const user = usersData[id];
      const userOrders = Object.values(ordersData).filter(order => order.userId === id);
      const totalOrders = userOrders.length;
      const totalSpent = userOrders.reduce((sum, order) => sum + (order.summary?.total || 0), 0);
      
      return {
        id,
        name: user.displayName || user.name || 'N/A',
        email: user.email || 'N/A',
        phone: user.phone || user.phoneNumber || '',
        role: user.role || 'user',
        status: user.status || 'active',
        avatar: user.photoURL || user.avatar || '',
        totalOrders,
        totalSpent,
        loyaltyPoints: user.loyaltyPoints || 0,
        createdAt: user.createdAt || Date.now(),
        lastLogin: user.lastLogin || null,
        addresses: user.addresses ? Object.values(user.addresses) : []
      };
    }));
    
    res.json({ 
      success: true, 
      data: { 
        users, 
        pagination: { 
          total: users.length, 
          page: 1, 
          limit: users.length 
        } 
      } 
    });
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ success: false, message: 'Error fetching users' });
  }
});

router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const snapshot = await db.ref(`users/${req.user.uid}`).once('value');
    res.json({ success: true, data: snapshot.val() || {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching dashboard' });
  }
});

router.get('/stats', requireAuth, async (req, res) => {
  try {
    const snapshot = await db.ref('orders').orderByChild('userId').equalTo(req.user.uid).once('value');
    const data = snapshot.val() || {};
    res.json({ success: true, data: { orders: Object.keys(data).length } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching stats' });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    await db.ref(`users/${req.params.id}`).update(req.body);
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating user' });
  }
});

router.put('/:id/status', requireAdmin, async (req, res) => {
  try {
    await db.ref(`users/${req.params.id}`).update({ status: req.body.status });
    res.json({ success: true, data: { status: req.body.status } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating user status' });
  }
});

router.put('/:id/role', requireAdmin, async (req, res) => {
  try {
    await db.ref(`users/${req.params.id}`).update({ role: req.body.role });
    res.json({ success: true, data: { role: req.body.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating user role' });
  }
});

router.post('/addresses', requireAuth, async (req, res) => {
  try {
    const ref = db.ref(`users/${req.user.uid}/addresses`).push();
    await ref.set(req.body);
    res.json({ success: true, data: { id: ref.key, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error adding address' });
  }
});

router.delete('/addresses/:addressId', requireAuth, async (req, res) => {
  try {
    await db.ref(`users/${req.user.uid}/addresses/${req.params.addressId}`).remove();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting address' });
  }
});

module.exports = router;
