const { db } = require('../config/firebase');
const { AppError, errorTypes, withTimeout } = require('../middleware/errorHandler');

async function getAllProducts(req, res, next) {
  try {
    const snapshot = await withTimeout(db.ref('products').once('value'));
    const data = snapshot.val() || {};
    const products = Object.keys(data).map(id => ({ id, ...data[id] }));
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
}

async function getProduct(req, res, next) {
  try {
    const snapshot = await withTimeout(db.ref(`products/${req.params.id}`).once('value'));
    if (!snapshot.exists()) throw new AppError('Product not found', 404, errorTypes.NOT_FOUND);
    res.json({ success: true, data: { id: req.params.id, ...snapshot.val() } });
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const ref = db.ref('products').push();
    await withTimeout(ref.set({ ...req.body, createdAt: Date.now() }));
    res.json({ success: true, data: { id: ref.key, ...req.body } });
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const snapshot = await withTimeout(db.ref(`products/${req.params.id}`).once('value'));
    if (!snapshot.exists()) throw new AppError('Product not found', 404, errorTypes.NOT_FOUND);
    await withTimeout(db.ref(`products/${req.params.id}`).update(req.body));
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const snapshot = await withTimeout(db.ref(`products/${req.params.id}`).once('value'));
    if (!snapshot.exists()) throw new AppError('Product not found', 404, errorTypes.NOT_FOUND);
    await withTimeout(db.ref(`products/${req.params.id}`).remove());
    res.json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAllProducts, getProduct, createProduct, updateProduct, deleteProduct };
