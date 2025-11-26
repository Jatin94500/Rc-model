const express = require('express');
const { db } = require('../config/firebase');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const doc = await db.collection('carts').doc(req.user.uid).get();
    res.json({ success: true, data: doc.exists ? doc.data() : { items: [] } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching cart' });
  }
});

router.get('/summary', requireAuth, async (req, res) => {
  try {
    const doc = await db.collection('carts').doc(req.user.uid).get();
    const cart = doc.exists ? doc.data() : { items: [] };
    const total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    res.json({ success: true, data: { count: cart.items.length, total } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching cart summary' });
  }
});

router.post('/add', requireAuth, async (req, res) => {
  try {
    const cartRef = db.collection('carts').doc(req.user.uid);
    const doc = await cartRef.get();
    const cart = doc.exists ? doc.data() : { items: [] };
    const existingIndex = cart.items.findIndex(item => item.productId === req.body.productId);
    if (existingIndex >= 0) {
      cart.items[existingIndex].quantity += req.body.quantity || 1;
    } else {
      cart.items.push(req.body);
    }
    await cartRef.set(cart);
    res.json({ success: true, data: cart });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error adding to cart' });
  }
});

router.delete('/remove/:productId', requireAuth, async (req, res) => {
  try {
    const cartRef = db.collection('carts').doc(req.user.uid);
    const doc = await cartRef.get();
    const cart = doc.exists ? doc.data() : { items: [] };
    cart.items = cart.items.filter(item => item.productId !== req.params.productId);
    await cartRef.set(cart);
    res.json({ success: true, data: cart });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error removing from cart' });
  }
});

router.put('/update/:productId', requireAuth, async (req, res) => {
  try {
    const cartRef = db.collection('carts').doc(req.user.uid);
    const doc = await cartRef.get();
    const cart = doc.exists ? doc.data() : { items: [] };
    const index = cart.items.findIndex(item => item.productId === req.params.productId);
    if (index >= 0) {
      cart.items[index] = { ...cart.items[index], ...req.body };
    }
    await cartRef.set(cart);
    res.json({ success: true, data: cart });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating cart' });
  }
});

router.delete('/clear', requireAuth, async (req, res) => {
  try {
    await db.collection('carts').doc(req.user.uid).set({ items: [] });
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error clearing cart' });
  }
});

module.exports = router;
