const express = require('express');
const { db } = require('../config/firebase');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const snapshot = await db.ref('qna').once('value');
    const data = snapshot.val() || {};
    const qna = Object.keys(data).map(id => ({ id, ...data[id] }));
    res.json({ success: true, data: qna });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching Q&A' });
  }
});

router.get('/product/:productId', async (req, res) => {
  try {
    const snapshot = await db.ref('qna').orderByChild('productId').equalTo(req.params.productId).once('value');
    const data = snapshot.val() || {};
    const qna = Object.keys(data).map(id => ({ id, ...data[id] }));
    res.json({ success: true, data: qna });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching Q&A' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const ref = db.ref('qna').push();
    await ref.set({ ...req.body, userId: req.user.uid, createdAt: Date.now() });
    res.json({ success: true, data: { id: ref.key, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating question' });
  }
});

router.put('/:id/answer', requireAdmin, async (req, res) => {
  try {
    await db.ref(`qna/${req.params.id}`).update({ answer: req.body.answer, answeredAt: Date.now() });
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error answering question' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await db.ref(`qna/${req.params.id}`).remove();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting question' });
  }
});

module.exports = router;
