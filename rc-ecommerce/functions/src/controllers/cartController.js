const { db } = require('../config/firebase');
const { AppError, errorTypes, withTimeout } = require('../middleware/errorHandler');

async function getCart(req, res, next) {
  try {
    if (!req.user) return res.json({ success: true, data: { items: [] } });
    const snapshot = await withTimeout(db.ref(`carts/${req.user.uid}`).once('value'));
    res.json({ success: true, data: snapshot.val() || { items: [] } });
  } catch (err) {
    next(err);
  }
}

async function getCartSummary(req, res, next) {
  try {
    if (!req.user) return res.json({ success: true, data: { count: 0, total: 0 } });
    const snapshot = await withTimeout(db.ref(`carts/${req.user.uid}`).once('value'));
    const cart = snapshot.val() || { items: [] };
    const total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    res.json({ success: true, data: { count: cart.items.length, total } });
  } catch (err) {
    next(err);
  }
}

async function addToCart(req, res, next) {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, errorTypes.UNAUTHORIZED);
    
    const cartRef = db.ref(`carts/${req.user.uid}`);
    const snapshot = await withTimeout(cartRef.once('value'));
    const cart = snapshot.val() || { items: [] };
    const existingIndex = cart.items.findIndex(item => item.productId === req.body.productId);
    if (existingIndex >= 0) {
      cart.items[existingIndex].quantity += req.body.quantity || 1;
    } else {
      cart.items.push(req.body);
    }
    await withTimeout(cartRef.set(cart));
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

async function removeFromCart(req, res, next) {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, errorTypes.UNAUTHORIZED);
    
    const cartRef = db.ref(`carts/${req.user.uid}`);
    const snapshot = await withTimeout(cartRef.once('value'));
    const cart = snapshot.val() || { items: [] };
    cart.items = cart.items.filter(item => item.productId !== req.params.productId);
    await withTimeout(cartRef.set(cart));
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

async function updateCart(req, res, next) {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, errorTypes.UNAUTHORIZED);
    
    const cartRef = db.ref(`carts/${req.user.uid}`);
    const snapshot = await withTimeout(cartRef.once('value'));
    const cart = snapshot.val() || { items: [] };
    const index = cart.items.findIndex(item => item.productId === req.params.productId);
    if (index >= 0) {
      cart.items[index] = { ...cart.items[index], ...req.body };
    }
    await withTimeout(cartRef.set(cart));
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

async function clearCart(req, res, next) {
  try {
    if (!req.user) throw new AppError('Authentication required', 401, errorTypes.UNAUTHORIZED);
    
    await withTimeout(db.ref(`carts/${req.user.uid}`).set({ items: [] }));
    res.json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
}

module.exports = { getCart, getCartSummary, addToCart, removeFromCart, updateCart, clearCart };
