const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireAdmin, async (req, res) => {
  try {
    const snapshot = await db.collection('products').get();
    const inventory = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: inventory });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching inventory' });
  }
});

router.put('/:productId', requireAdmin, async (req, res) => {
  try {
    const { quantity, reason } = req.body;
    await db.collection('products').doc(req.params.productId).update({ stock: quantity });
    
    await db.collection('inventoryMovements').add({
      productId: req.params.productId,
      quantity,
      reason,
      timestamp: new Date()
    });
    
    res.json({ success: true, data: { quantity } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating stock' });
  }
});

router.post('/bulk-update', requireAdmin, async (req, res) => {
  try {
    const batch = db.batch();
    req.body.forEach(update => {
      const ref = db.collection('products').doc(update.productId);
      batch.update(ref, { stock: update.quantity });
    });
    await batch.commit();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error bulk updating inventory' });
  }
});

router.get('/:productId/movements', requireAdmin, async (req, res) => {
  try {
    const snapshot = await db.collection('inventoryMovements').where('productId', '==', req.params.productId).get();
    const movements = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: movements });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching movements' });
  }
});

module.exports = router;
