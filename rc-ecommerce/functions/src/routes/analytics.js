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
    
    const ordersList = Object.values(orders);
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Calculate revenue and stats
    let totalRevenue = 0;
    let monthlyRevenue = 0;
    const revenueByMonth = {};
    const productSales = {};
    const ordersByStatus = {};
    
    ordersList.forEach(order => {
      const revenue = order.summary?.total || 0;
      totalRevenue += revenue;
      
      // Monthly revenue
      const orderDate = new Date(order.createdAt);
      if (orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear) {
        monthlyRevenue += revenue;
      }
      
      // Revenue by month
      const monthKey = `${orderDate.getFullYear()}-${String(orderDate.getMonth() + 1).padStart(2, '0')}`;
      revenueByMonth[monthKey] = (revenueByMonth[monthKey] || 0) + revenue;
      
      // Product sales
      if (order.items) {
        order.items.forEach(item => {
          if (!productSales[item.product]) {
            productSales[item.product] = { name: item.name, quantity: 0, revenue: 0 };
          }
          productSales[item.product].quantity += item.quantity;
          productSales[item.product].revenue += item.price * item.quantity;
        });
      }
      
      // Orders by status
      const status = order.status || 'pending';
      ordersByStatus[status] = (ordersByStatus[status] || 0) + 1;
    });
    
    // Top products
    const topProducts = Object.entries(productSales)
      .sort((a, b) => b[1].revenue - a[1].revenue)
      .slice(0, 10)
      .map(([id, data]) => ({ id, ...data }));
    
    // Revenue by month array (last 12 months)
    const revenueByMonthArray = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      revenueByMonthArray.push({
        month: d.toLocaleString('default', { month: 'short', year: 'numeric' }),
        revenue: revenueByMonth[key] || 0
      });
    }
    
    // Orders by status array
    const ordersByStatusArray = Object.entries(ordersByStatus).map(([status, count]) => ({
      status,
      count
    }));

    res.json({
      success: true,
      data: {
        summary: {
          totalRevenue,
          monthlyRevenue,
          totalOrders: ordersList.length,
          totalUsers: Object.keys(users).length,
          totalProducts: Object.keys(products).length,
          avgOrderValue: ordersList.length > 0 ? Math.round(totalRevenue / ordersList.length) : 0
        },
        revenueByMonth: revenueByMonthArray,
        topProducts,
        ordersByStatus: ordersByStatusArray
      }
    });
  } catch (err) {
    console.error('Analytics error:', err);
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
