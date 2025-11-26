const express = require('express');
const { rtdb } = require('../config/firebase');
const router = express.Router();

router.get('/metrics', async (req, res) => {
  try {
    const snapshot = await rtdb.ref('metrics').once('value');
    res.json({ success: true, data: snapshot.val() || {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching metrics' });
  }
});

router.get('/health', async (req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

router.get('/presence', async (req, res) => {
  try {
    const snapshot = await rtdb.ref('presence').once('value');
    res.json({ success: true, data: snapshot.val() || {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching presence' });
  }
});

module.exports = router;
