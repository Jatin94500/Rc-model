const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/dashboard', requireAdmin, async (req, res) => {
  try {
    const ordersSnapshot = await db.collection('orders').get();
    const usersSnapshot = await db.collection('users').get();
    const productsSnapshot = await db.collection('products').get();
    
    let revenue = 0;
    ordersSnapshot.docs.forEach(doc => {
      revenue += doc.data().total || 0;
    });

    res.json({
      success: true,
      data: {
        revenue,
        orders: ordersSnapshot.size,
        users: usersSnapshot.size,
        products: productsSnapshot.size
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching analytics' });
  }
});

module.exports = router;
