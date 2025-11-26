const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireAdmin, async (req, res) => {
  try {
    const snapshot = await db.ref('products').once('value');
    const data = snapshot.val() || {};
    const inventory = Object.keys(data).map(id => ({ id, ...data[id] }));
    res.json({ success: true, data: inventory });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching inventory' });
  }
});

router.put('/:productId', requireAdmin, async (req, res) => {
  try {
    const { quantity, reason } = req.body;
    await db.ref(`products/${req.params.productId}`).update({ stock: quantity });
    
    const ref = db.ref('inventoryMovements').push();
    await ref.set({
      productId: req.params.productId,
      quantity,
      reason,
      timestamp: Date.now()
    });
    
    res.json({ success: true, data: { quantity } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating stock' });
  }
});

router.post('/bulk-update', requireAdmin, async (req, res) => {
  try {
    const updates = {};
    req.body.forEach(update => {
      updates[`products/${update.productId}/stock`] = update.quantity;
    });
    await db.ref().update(updates);
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error bulk updating inventory' });
  }
});

router.get('/:productId/movements', requireAdmin, async (req, res) => {
  try {
    const snapshot = await db.ref('inventoryMovements').orderByChild('productId').equalTo(req.params.productId).once('value');
    const data = snapshot.val() || {};
    const movements = Object.keys(data).map(id => ({ id, ...data[id] }));
    res.json({ success: true, data: movements });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching movements' });
  }
});

module.exports = router;
