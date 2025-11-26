const express = require('express');
const { db } = require('../config/firebase');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const snapshot = await db.ref(`notifications/${req.user.uid}`).once('value');
    const data = snapshot.val() || {};
    const notifications = Object.keys(data).map(id => ({ id, ...data[id] }));
    res.json({ success: true, data: notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching notifications' });
  }
});

router.get('/settings', requireAuth, async (req, res) => {
  try {
    const snapshot = await db.ref(`notificationSettings/${req.user.uid}`).once('value');
    res.json({ success: true, data: snapshot.val() || {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching settings' });
  }
});

router.put('/:id/read', requireAuth, async (req, res) => {
  try {
    await db.ref(`notifications/${req.user.uid}/${req.params.id}`).update({ read: true });
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error marking as read' });
  }
});

router.put('/read-all', requireAuth, async (req, res) => {
  try {
    const snapshot = await db.ref(`notifications/${req.user.uid}`).once('value');
    const data = snapshot.val() || {};
    const updates = {};
    Object.keys(data).forEach(id => {
      updates[`${id}/read`] = true;
    });
    await db.ref(`notifications/${req.user.uid}`).update(updates);
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error marking all as read' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    await db.ref(`notifications/${req.user.uid}/${req.params.id}`).remove();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting notification' });
  }
});

router.put('/settings', requireAuth, async (req, res) => {
  try {
    await db.ref(`notificationSettings/${req.user.uid}`).update(req.body);
    res.json({ success: true, data: req.body });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating settings' });
  }
});

module.exports = router;
