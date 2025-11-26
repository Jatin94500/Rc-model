const express = require('express');
const { db } = require('../config/firebase');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('reviews').get();
    const reviews = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching reviews' });
  }
});

router.get('/product/:productId', async (req, res) => {
  try {
    const snapshot = await db.collection('reviews').where('productId', '==', req.params.productId).get();
    const reviews = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching reviews' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const docRef = db.collection('reviews').doc();
    await docRef.set({ ...req.body, userId: req.user.uid, createdAt: new Date() });
    res.json({ success: true, data: { id: docRef.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating review' });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  try {
    const doc = await db.collection('reviews').doc(req.params.id).get();
    if (doc.data().userId !== req.user.uid) {
      const userDoc = await db.collection('users').doc(req.user.uid).get();
      if (userDoc.data()?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }
    await db.collection('reviews').doc(req.params.id).update(req.body);
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating review' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const doc = await db.collection('reviews').doc(req.params.id).get();
    if (doc.data().userId !== req.user.uid) {
      const userDoc = await db.collection('users').doc(req.user.uid).get();
      if (userDoc.data()?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied' });
      }
    }
    await db.collection('reviews').doc(req.params.id).delete();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting review' });
  }
});

module.exports = router;
