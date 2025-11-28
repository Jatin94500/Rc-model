const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const snapshot = await db.ref('settings').once('value');
    res.json({ success: true, data: snapshot.exists() ? snapshot.val() : {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching settings' });
  }
});

router.put('/', requireAdmin, async (req, res) => {
  try {
    await db.ref('settings').update(req.body);
    res.json({ success: true, data: req.body });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating settings' });
  }
});

module.exports = router;
