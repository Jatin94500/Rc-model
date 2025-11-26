const express = require('express');
const { db } = require('../config/firebase');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireAdmin, async (req, res) => {
  try {
    const snapshot = await db.collection('users').get();
    const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching users' });
  }
});

router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const userDoc = await db.collection('users').doc(req.user.uid).get();
    res.json({ success: true, data: userDoc.data() || {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching dashboard' });
  }
});

router.get('/stats', requireAuth, async (req, res) => {
  try {
    const ordersSnapshot = await db.collection('orders').where('userId', '==', req.user.uid).get();
    res.json({ success: true, data: { orders: ordersSnapshot.size } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching stats' });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('users').doc(req.params.id).update(req.body);
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating user' });
  }
});

router.put('/:id/status', requireAdmin, async (req, res) => {
  try {
    await db.collection('users').doc(req.params.id).update({ status: req.body.status });
    res.json({ success: true, data: { status: req.body.status } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating user status' });
  }
});

router.put('/:id/role', requireAdmin, async (req, res) => {
  try {
    await db.collection('users').doc(req.params.id).update({ role: req.body.role });
    res.json({ success: true, data: { role: req.body.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating user role' });
  }
});

router.post('/addresses', requireAuth, async (req, res) => {
  try {
    const userRef = db.collection('users').doc(req.user.uid);
    const doc = await userRef.get();
    const addresses = doc.data()?.addresses || [];
    addresses.push(req.body);
    await userRef.update({ addresses });
    res.json({ success: true, data: { addresses } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error adding address' });
  }
});

router.delete('/addresses/:addressId', requireAuth, async (req, res) => {
  try {
    const userRef = db.collection('users').doc(req.user.uid);
    const doc = await userRef.get();
    const addresses = doc.data()?.addresses || [];
    const filtered = addresses.filter((_, i) => i !== parseInt(req.params.addressId));
    await userRef.update({ addresses: filtered });
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting address' });
  }
});

module.exports = router;
