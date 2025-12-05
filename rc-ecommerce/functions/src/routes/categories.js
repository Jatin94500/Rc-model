const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

// Get all categories
router.get('/', async (req, res) => {
  try {
    const snapshot = await db.collection('categories').orderBy('order', 'asc').get();
    const categories = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching categories' });
  }
});

// Create category (admin only)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, slug, icon, description, enabled, order } = req.body;
    const categoryRef = db.collection('categories').doc();
    await categoryRef.set({
      name,
      slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      icon: icon || 'fas fa-tag',
      description: description || '',
      enabled: enabled !== false,
      order: order || 999,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    res.json({ success: true, data: { id: categoryRef.id } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating category' });
  }
});

// Update category (admin only)
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('categories').doc(req.params.id).update({
      ...req.body,
      updatedAt: Date.now()
    });
    res.json({ success: true, data: { id: req.params.id } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error updating category' });
  }
});

// Delete category (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('categories').doc(req.params.id).delete();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error deleting category' });
  }
});

// Initialize default categories (admin only)
router.post('/init-defaults', requireAdmin, async (req, res) => {
  try {
    const defaultCategories = [
      { name: 'Motors & ESCs', slug: 'motors-escs', icon: 'fas fa-cog', description: 'Brushless motors & speed controllers', enabled: true, order: 1 },
      { name: 'Batteries & Chargers', slug: 'batteries-chargers', icon: 'fas fa-battery-full', description: 'LiPo batteries & charging systems', enabled: true, order: 2 },
      { name: 'Radios & Servos', slug: 'radios-servos', icon: 'fas fa-microchip', description: 'Transmitters & servo motors', enabled: true, order: 3 },
      { name: 'Propellers', slug: 'propellers', icon: 'fas fa-fan', description: 'Props for all RC aircraft', enabled: true, order: 4 },
      { name: 'Engines', slug: 'engines', icon: 'fas fa-engine', description: 'Nitro & gas engines', enabled: true, order: 5 },
      { name: 'Accessories', slug: 'accessories-materials', icon: 'fas fa-tools', description: 'Tools & materials', enabled: true, order: 6 },
      { name: 'Connectors & Wires', slug: 'connectors-wires', icon: 'fas fa-plug', description: 'Electrical components', enabled: true, order: 7 }
    ];

    for (const category of defaultCategories) {
      const categoryRef = db.collection('categories').doc();
      await categoryRef.set({
        ...category,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
    }

    res.json({ success: true, message: 'Default categories initialized', count: defaultCategories.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error initializing categories' });
  }
});

module.exports = router;
