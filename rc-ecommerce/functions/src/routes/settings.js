const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireAdmin, async (req, res) => {
  try {
    const doc = await db.collection('settings').doc('general').get();
    res.json({ success: true, data: doc.exists ? doc.data() : {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching settings' });
  }
});

router.put('/', requireAdmin, async (req, res) => {
  try {
    await db.collection('settings').doc('general').set(req.body, { merge: true });
    res.json({ success: true, data: req.body });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating settings' });
  }
});

module.exports = router;
