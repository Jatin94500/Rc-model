const express = require('express');
const { db } = require('../config/firebase');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const snapshot = await db.collection('notifications').where('userId', '==', req.user.uid).get();
    const notifications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching notifications' });
  }
});

router.get('/settings', requireAuth, async (req, res) => {
  try {
    const doc = await db.collection('notificationSettings').doc(req.user.uid).get();
    res.json({ success: true, data: doc.exists ? doc.data() : {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching settings' });
  }
});

router.put('/:id/read', requireAuth, async (req, res) => {
  try {
    await db.collection('notifications').doc(req.params.id).update({ read: true });
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error marking as read' });
  }
});

router.put('/read-all', requireAuth, async (req, res) => {
  try {
    const snapshot = await db.collection('notifications').where('userId', '==', req.user.uid).get();
    const batch = db.batch();
    snapshot.docs.forEach(doc => {
      batch.update(doc.ref, { read: true });
    });
    await batch.commit();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error marking all as read' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await db.collection('notifications').doc(req.params.id).delete();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting notification' });
  }
});

router.put('/settings', requireAuth, async (req, res) => {
  try {
    await db.collection('notificationSettings').doc(req.user.uid).set(req.body, { merge: true });
    res.json({ success: true, data: req.body });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating settings' });
  }
});

module.exports = router;
