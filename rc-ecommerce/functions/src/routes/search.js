const express = require('express');
const { db } = require('../config/firebase');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const q = req.query.q || '';
    const snapshot = await db.collection('products').get();
    const results = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(p => p.name?.toLowerCase().includes(q.toLowerCase()));
    res.json({ success: true, data: results });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error searching' });
  }
});

router.get('/suggestions', async (req, res) => {
  try {
    const q = req.query.q || '';
    const snapshot = await db.collection('products').limit(5).get();
    const suggestions = snapshot.docs
      .map(doc => doc.data().name)
      .filter(name => name?.toLowerCase().includes(q.toLowerCase()));
    res.json({ success: true, data: suggestions });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching suggestions' });
  }
});

module.exports = router;
