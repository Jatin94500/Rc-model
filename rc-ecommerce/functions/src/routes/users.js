const express = require('express');
const { db } = require('../config/firebase');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { checkPermission, logAudit } = require('../middleware/rbac');
const router = express.Router();

router.get('/', requireAuth, checkPermission('users.view'), async (req, res) => {
  try {
    const { segment, status, riskLevel, search } = req.query;
    
    const usersSnapshot = await db.ref('users').once('value');
    const usersData = usersSnapshot.val() || {};
    
    const ordersSnapshot = await db.ref('orders').once('value');
    const ordersData = ordersSnapshot.val() || {};
    
    let users = await Promise.all(Object.keys(usersData).map(async (id) => {
      const user = usersData[id];
      const userOrders = Object.values(ordersData).filter(order => order.userId === id);
      const totalOrders = userOrders.length;
      const totalSpent = userOrders.reduce((sum, order) => sum + (order.summary?.total || 0), 0);
      const returnRate = userOrders.filter(o => o.status === 'returned').length / (totalOrders || 1);
      const cancelRate = userOrders.filter(o => o.status === 'cancelled').length / (totalOrders || 1);
      
      // Calculate risk score
      let riskScore = 0;
      if (returnRate > 0.3) riskScore += 30;
      if (cancelRate > 0.3) riskScore += 20;
      if (totalOrders > 0 && totalSpent / totalOrders < 500) riskScore += 10;
      
      // Determine segment
      let userSegment = 'new';
      if (totalOrders > 10 && totalSpent > 10000) userSegment = 'vip';
      else if (totalOrders > 3) userSegment = 'regular';
      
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
        returnRate: Math.round(returnRate * 100),
        cancelRate: Math.round(cancelRate * 100),
        riskScore,
        riskLevel: riskScore > 40 ? 'high' : riskScore > 20 ? 'medium' : 'low',
        segment: userSegment,
        loyaltyPoints: user.loyaltyPoints || 0,
        createdAt: user.createdAt || Date.now(),
        lastLogin: user.lastLogin || null,
        lastOrder: userOrders.length > 0 ? Math.max(...userOrders.map(o => o.createdAt || 0)) : null,
        addresses: user.addresses ? Object.values(user.addresses) : []
      };
    }));
    
    // Apply filters
    if (segment) users = users.filter(u => u.segment === segment);
    if (status) users = users.filter(u => u.status === status);
    if (riskLevel) users = users.filter(u => u.riskLevel === riskLevel);
    if (search) {
      const searchLower = search.toLowerCase();
      users = users.filter(u => 
        u.name.toLowerCase().includes(searchLower) ||
        u.email.toLowerCase().includes(searchLower) ||
        u.phone.includes(search)
      );
    }
    
    await logAudit('users_viewed', req.user.uid, req.user.email, null, { filters: req.query }, req.ip);
    
    res.json({ 
      success: true, 
      data: { 
        users, 
        pagination: { 
          total: users.length, 
          page: 1, 
          limit: users.length 
        },
        stats: {
          total: users.length,
          vip: users.filter(u => u.segment === 'vip').length,
          regular: users.filter(u => u.segment === 'regular').length,
          new: users.filter(u => u.segment === 'new').length,
          highRisk: users.filter(u => u.riskLevel === 'high').length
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

router.put('/:id/status', requireAuth, checkPermission('users.block'), async (req, res) => {
  try {
    const { status, reason } = req.body;
    await db.ref(`users/${req.params.id}`).update({ status, updatedAt: Date.now() });
    
    await logAudit('user_status_changed', req.user.uid, req.user.email, req.params.id, { status, reason }, req.ip);
    
    res.json({ success: true, data: { status } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating user status' });
  }
});

router.put('/:id/role', requireAuth, checkPermission('users.edit'), async (req, res) => {
  try {
    const { role } = req.body;
    await db.ref(`users/${req.params.id}`).update({ role });
    
    await logAudit('user_role_changed', req.user.uid, req.user.email, req.params.id, { role }, req.ip);
    
    res.json({ success: true, data: { role } });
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
