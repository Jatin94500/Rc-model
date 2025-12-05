const express = require('express');
const { db, realtimeDb } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

// Get all sales features
router.get('/', async (req, res) => {
  try {
    const snapshot = await realtimeDb.ref('salesFeatures').once('value');
    const data = snapshot.val() || {};
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Flash Sale
router.get('/flash-sale', async (req, res) => {
  try {
    const snapshot = await realtimeDb.ref('salesFeatures/flashSale').once('value');
    const flashSale = snapshot.val() || { enabled: false };
    
    if (flashSale.enabled && flashSale.endTime && Date.now() > flashSale.endTime) {
      await realtimeDb.ref('salesFeatures/flashSale/enabled').set(false);
      flashSale.enabled = false;
    }
    
    res.json({ success: true, data: flashSale });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/flash-sale', requireAdmin, async (req, res) => {
  try {
    const { enabled, title, discount, endTime, products } = req.body;
    const data = { enabled, title, discount, endTime: Date.now() + (endTime * 3600000), products, updatedAt: Date.now() };
    await realtimeDb.ref('salesFeatures/flashSale').set(data);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Social Proof Stats
router.get('/social-proof', async (req, res) => {
  try {
    const snapshot = await realtimeDb.ref('salesFeatures/socialProof').once('value');
    let stats = snapshot.val();
    
    if (!stats) {
      const ordersSnap = await realtimeDb.ref('orders').once('value');
      const orders = ordersSnap.val() || {};
      const ordersArray = Object.values(orders);
      
      const weekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      const weekOrders = ordersArray.filter(o => o.createdAt > weekAgo).length;
      
      const reviewsSnap = await realtimeDb.ref('reviews').once('value');
      const reviews = reviewsSnap.val() || {};
      const reviewsArray = Object.values(reviews);
      const avgRating = reviewsArray.length > 0 
        ? (reviewsArray.reduce((sum, r) => sum + r.rating, 0) / reviewsArray.length).toFixed(1)
        : 4.8;
      
      stats = {
        totalCustomers: ordersArray.length * 2,
        avgRating,
        weeklyOrders: weekOrders,
        totalReviews: reviewsArray.length
      };
      
      await realtimeDb.ref('salesFeatures/socialProof').set(stats);
    }
    
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Live Purchase Notifications
router.get('/live-purchases', async (req, res) => {
  try {
    const snapshot = await realtimeDb.ref('orders').orderByChild('createdAt').limitToLast(10).once('value');
    const orders = [];
    snapshot.forEach(child => {
      const order = child.val();
      if (Date.now() - order.createdAt < 3600000) {
        orders.push({
          id: child.key,
          userName: order.userName || 'Someone',
          productName: order.items?.[0]?.name || 'Product',
          city: order.shippingAddress?.city || 'India',
          time: order.createdAt
        });
      }
    });
    res.json({ success: true, data: orders.reverse() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Bundle Deals
router.get('/bundles', async (req, res) => {
  try {
    const snapshot = await realtimeDb.ref('salesFeatures/bundles').once('value');
    const bundles = [];
    snapshot.forEach(child => {
      bundles.push({ id: child.key, ...child.val() });
    });
    res.json({ success: true, data: bundles.filter(b => b.enabled) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/bundles', requireAdmin, async (req, res) => {
  try {
    const { name, products, discount, savings, enabled } = req.body;
    const ref = realtimeDb.ref('salesFeatures/bundles').push();
    const data = { name, products, discount, savings, enabled, createdAt: Date.now() };
    await ref.set(data);
    res.json({ success: true, data: { id: ref.key, ...data } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/bundles/:id', requireAdmin, async (req, res) => {
  try {
    await realtimeDb.ref(`salesFeatures/bundles/${req.params.id}`).update(req.body);
    res.json({ success: true, data: req.body });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Low Stock Alerts
router.get('/low-stock', async (req, res) => {
  try {
    const snapshot = await realtimeDb.ref('products').once('value');
    const products = [];
    snapshot.forEach(child => {
      const product = child.val();
      if (product.stock > 0 && product.stock <= 5) {
        products.push({
          id: child.key,
          name: product.name,
          stock: product.stock,
          image: product.images?.[0],
          price: product.price
        });
      }
    });
    res.json({ success: true, data: products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Price Drop Alerts
router.get('/price-drops', async (req, res) => {
  try {
    const snapshot = await realtimeDb.ref('salesFeatures/priceDrops').once('value');
    const drops = [];
    snapshot.forEach(child => {
      const drop = child.val();
      if (drop.enabled && drop.endDate > Date.now()) {
        drops.push({ id: child.key, ...drop });
      }
    });
    res.json({ success: true, data: drops });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/price-drops', requireAdmin, async (req, res) => {
  try {
    const { productId, oldPrice, newPrice, endDate, enabled } = req.body;
    const ref = realtimeDb.ref('salesFeatures/priceDrops').push();
    const data = { productId, oldPrice, newPrice, savings: oldPrice - newPrice, endDate, enabled, createdAt: Date.now() };
    await ref.set(data);
    res.json({ success: true, data: { id: ref.key, ...data } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Loyalty Points Config
router.get('/loyalty', async (req, res) => {
  try {
    const snapshot = await realtimeDb.ref('salesFeatures/loyalty').once('value');
    const loyalty = snapshot.val() || {
      enabled: true,
      pointsPerRupee: 1,
      rupeesPerPoint: 0.1,
      tiers: {
        silver: { minPoints: 0, bonus: 0 },
        gold: { minPoints: 1000, bonus: 10 },
        platinum: { minPoints: 5000, bonus: 20 }
      }
    };
    res.json({ success: true, data: loyalty });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/loyalty', requireAdmin, async (req, res) => {
  try {
    await realtimeDb.ref('salesFeatures/loyalty').set(req.body);
    res.json({ success: true, data: req.body });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Free Shipping Threshold
router.get('/shipping-threshold', async (req, res) => {
  try {
    const snapshot = await realtimeDb.ref('salesFeatures/shippingThreshold').once('value');
    const threshold = snapshot.val() || { enabled: true, amount: 999 };
    res.json({ success: true, data: threshold });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/shipping-threshold', requireAdmin, async (req, res) => {
  try {
    await realtimeDb.ref('salesFeatures/shippingThreshold').set(req.body);
    res.json({ success: true, data: req.body });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Urgency Triggers
router.get('/urgency-triggers', async (req, res) => {
  try {
    const snapshot = await realtimeDb.ref('salesFeatures/urgencyTriggers').once('value');
    const triggers = snapshot.val() || {
      enabled: true,
      showViewers: true,
      showSoldCount: true,
      showLowStock: true,
      showTimer: true
    };
    res.json({ success: true, data: triggers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/urgency-triggers', requireAdmin, async (req, res) => {
  try {
    await realtimeDb.ref('salesFeatures/urgencyTriggers').set(req.body);
    res.json({ success: true, data: req.body });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Bestsellers
router.get('/bestsellers', async (req, res) => {
  try {
    const ordersSnap = await realtimeDb.ref('orders').once('value');
    const orders = ordersSnap.val() || {};
    
    const productSales = {};
    Object.values(orders).forEach(order => {
      order.items?.forEach(item => {
        productSales[item.productId] = (productSales[item.productId] || 0) + item.quantity;
      });
    });
    
    const sorted = Object.entries(productSales)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    
    const productsSnap = await realtimeDb.ref('products').once('value');
    const products = productsSnap.val() || {};
    
    const bestsellers = sorted.map(([id, count]) => ({
      id,
      ...products[id],
      soldCount: count
    })).filter(p => p.name);
    
    res.json({ success: true, data: bestsellers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Seasonal Offers
router.get('/seasonal', async (req, res) => {
  try {
    const snapshot = await realtimeDb.ref('salesFeatures/seasonal').once('value');
    const offers = [];
    snapshot.forEach(child => {
      const offer = child.val();
      if (offer.enabled && offer.endDate > Date.now()) {
        offers.push({ id: child.key, ...offer });
      }
    });
    res.json({ success: true, data: offers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/seasonal', requireAdmin, async (req, res) => {
  try {
    const ref = realtimeDb.ref('salesFeatures/seasonal').push();
    const data = { ...req.body, createdAt: Date.now() };
    await ref.set(data);
    res.json({ success: true, data: { id: ref.key, ...data } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
