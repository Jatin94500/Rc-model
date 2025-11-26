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
    
    let totalRevenue = 0;
    const ordersList = Object.values(orders);
    ordersList.forEach(order => {
      totalRevenue += order.summary?.total || 0;
    });

    res.json({
      success: true,
      data: {
        summary: {
          totalRevenue,
          totalOrders: ordersList.length,
          totalUsers: Object.keys(users).length,
          totalProducts: Object.keys(products).length,
          avgOrderValue: ordersList.length > 0 ? totalRevenue / ordersList.length : 0
        },
        revenueByMonth: [],
        topProducts: [],
        ordersByStatus: []
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching analytics' });
  }
});

router.get('/database', requireAdmin, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        database: 'Firebase Realtime Database',
        collections: 0,
        dataSize: 'N/A',
        storageSize: 'N/A',
        indexes: 0,
        indexSize: 'N/A',
        collectionStats: []
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/storage', requireAdmin, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        totalImages: 0,
        totalSizeMB: '0',
        totalSizeGB: '0',
        estimatedMonthlyCost: '0.00',
        estimatedYearlyCost: '0.00',
        productsWithImages: 0,
        avgImagesPerProduct: '0',
        pricing: null,
        bucketInfo: null
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/users', requireAdmin, async (req, res) => {
  try {
    const usersSnapshot = await db.ref('users').once('value');
    const users = usersSnapshot.val() || {};
    res.json({
      success: true,
      data: {
        activeUsers: Object.keys(users).length,
        usersByMonth: []
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
