const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { position } = req.query;
    const snapshot = await db.ref('offers').once('value');
    const data = snapshot.val() || {};
    let offers = Object.keys(data).map(id => ({ id, ...data[id] }))
      .filter(o => o.active && (!o.expiryDate || Date.now() < o.expiryDate));
    
    if (position) {
      offers = offers.filter(o => o.position === position);
    }
    
    offers.sort((a, b) => (a.priority || 999) - (b.priority || 999));
    res.json({ success: true, data: offers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const ref = db.ref('offers').push();
    await ref.set({ ...req.body, createdAt: Date.now() });
    res.json({ success: true, data: { id: ref.key, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    await db.ref(`offers/${req.params.id}`).update(req.body);
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await db.ref(`offers/${req.params.id}`).remove();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
