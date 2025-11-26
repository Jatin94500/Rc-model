const { db } = require('../config/firebase');

async function getAllProducts(req, res) {
  try {
    const snapshot = await db.ref('products').once('value');
    const data = snapshot.val() || {};
    const products = Object.keys(data).map(id => ({ id, ...data[id] }));
    res.json({ success: true, data: products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function getProduct(req, res) {
  try {
    const snapshot = await db.ref(`products/${req.params.id}`).once('value');
    if (!snapshot.exists()) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: { id: req.params.id, ...snapshot.val() } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function createProduct(req, res) {
  try {
    const ref = db.ref('products').push();
    await ref.set({ ...req.body, createdAt: Date.now() });
    res.json({ success: true, data: { id: ref.key, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function updateProduct(req, res) {
  try {
    await db.ref(`products/${req.params.id}`).update(req.body);
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function deleteProduct(req, res) {
  try {
    await db.ref(`products/${req.params.id}`).remove();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { getAllProducts, getProduct, createProduct, updateProduct, deleteProduct };
