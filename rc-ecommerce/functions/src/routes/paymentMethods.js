const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('paymentMethods').where('enabled', '==', true).get();
    const methods = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: methods });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching payment methods' });
  }
});

router.get('/all', requireAdmin, async (req, res) => {
  try {
    const snapshot = await db.collection('paymentMethods').get();
    const methods = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: methods });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching payment methods' });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const docRef = db.collection('paymentMethods').doc();
    await docRef.set(req.body);
    res.json({ success: true, data: { id: docRef.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating payment method' });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('paymentMethods').doc(req.params.id).update(req.body);
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating payment method' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('paymentMethods').doc(req.params.id).delete();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting payment method' });
  }
});

module.exports = router;
