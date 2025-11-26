const express = require('express');
const { db } = require('../config/firebase');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('qna').get();
    const qna = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: qna });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching Q&A' });
  }
});

router.get('/product/:productId', async (req, res) => {
  try {
    const snapshot = await db.collection('qna').where('productId', '==', req.params.productId).get();
    const qna = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: qna });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching Q&A' });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const docRef = db.collection('qna').doc();
    await docRef.set({ ...req.body, userId: req.user.uid, createdAt: new Date() });
    res.json({ success: true, data: { id: docRef.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating question' });
  }
});

router.put('/:id/answer', requireAdmin, async (req, res) => {
  try {
    await db.collection('qna').doc(req.params.id).update({ answer: req.body.answer, answeredAt: new Date() });
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error answering question' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('qna').doc(req.params.id).delete();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting question' });
  }
});

module.exports = router;
