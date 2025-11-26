const express = require('express');
const { db } = require('../config/firebase');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    if (!req.user) return res.json({ success: true, data: { items: [] } });
    const snapshot = await db.ref(`carts/${req.user.uid}`).once('value');
    res.json({ success: true, data: snapshot.val() || { items: [] } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching cart' });
  }
});

router.get('/summary', async (req, res) => {
  try {
    if (!req.user) return res.json({ success: true, data: { count: 0, total: 0 } });
    const snapshot = await db.ref(`carts/${req.user.uid}`).once('value');
    const cart = snapshot.val() || { items: [] };
    const total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    res.json({ success: true, data: { count: cart.items.length, total } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching cart summary' });
  }
});

router.post('/add', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Login required' });
    const cartRef = db.ref(`carts/${req.user.uid}`);
    const snapshot = await cartRef.once('value');
    const cart = snapshot.val() || { items: [] };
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

router.delete('/remove/:productId', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Login required' });
    const cartRef = db.ref(`carts/${req.user.uid}`);
    const snapshot = await cartRef.once('value');
    const cart = snapshot.val() || { items: [] };
    cart.items = cart.items.filter(item => item.productId !== req.params.productId);
    await cartRef.set(cart);
    res.json({ success: true, data: cart });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error removing from cart' });
  }
});

router.put('/update/:productId', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Login required' });
    const cartRef = db.ref(`carts/${req.user.uid}`);
    const snapshot = await cartRef.once('value');
    const cart = snapshot.val() || { items: [] };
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

router.delete('/clear', async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Login required' });
    await db.ref(`carts/${req.user.uid}`).set({ items: [] });
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error clearing cart' });
  }
});

module.exports = router;
