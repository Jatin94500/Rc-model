const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/dashboard', requireAdmin, async (req, res) => {
  try {
    const ordersSnapshot = await db.ref('orders').once('value');
    const usersSnapshot = await db.ref('users').once('value');
    const productsSnapshot = await db.ref('products').once('value');
    
    const orders = ordersSnapshot.val() || {};
    const users = usersSnapshot.val() || {};
    const products = productsSnapshot.val() || {};
    
    let revenue = 0;
    Object.values(orders).forEach(order => {
      revenue += order.summary?.total || 0;
    });

    res.json({
      success: true,
      data: {
        revenue,
        orders: Object.keys(orders).length,
        users: Object.keys(users).length,
        products: Object.keys(products).length
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching analytics' });
  }
});

module.exports = router;
