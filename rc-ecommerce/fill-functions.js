const fs = require('fs');
const path = require('path');

const files = {
  'functions/src/routes/categories.js': `const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('categories').get();
    const categories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching categories' });
  }
});

router.get('/admin', requireAdmin, async (req, res) => {
  try {
    const snapshot = await db.collection('categories').get();
    const categories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching categories' });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const docRef = db.collection('categories').doc();
    await docRef.set(req.body);
    res.json({ success: true, data: { id: docRef.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating category' });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('categories').doc(req.params.id).update(req.body);
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating category' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('categories').doc(req.params.id).delete();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting category' });
  }
});

module.exports = router;`,

  'functions/src/routes/products.js': `const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('products').get();
    const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: products });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching products' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const doc = await db.collection('products').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: { id: doc.id, ...doc.data() } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching product' });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const docRef = db.collection('products').doc();
    await docRef.set({ ...req.body, createdAt: new Date() });
    res.json({ success: true, data: { id: docRef.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating product' });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('products').doc(req.params.id).update(req.body);
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating product' });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('products').doc(req.params.id).delete();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting product' });
  }
});

module.exports = router;`
};

Object.entries(files).forEach(([filePath, content]) => {
  const fullPath = path.join(__dirname, filePath);
  const stat = fs.statSync(fullPath);
  if (stat.size === 0) {
    fs.writeFileSync(fullPath, content);
    console.log(`Filled: ${filePath}`);
  }
});

console.log('Done!');
