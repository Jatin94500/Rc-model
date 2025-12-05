const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

router.get('/', requireAdmin, async (req, res) => {
  try {
    const snapshot = await db.ref('coupons').once('value');
    const data = snapshot.val() || {};
    res.json({ success: true, data: Object.keys(data).map(id => ({ id, ...data[id] })) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const ref = db.ref('coupons').push();
    await ref.set({ ...req.body, createdAt: Date.now() });
    res.json({ success: true, data: { id: ref.key, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    await db.ref(`coupons/${req.params.id}`).update(req.body);
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await db.ref(`coupons/${req.params.id}`).remove();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/validate', async (req, res) => {
  try {
    const { code, cartTotal } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code required' });
    
    const snapshot = await db.ref('coupons').orderByChild('code').equalTo(code.toUpperCase()).once('value');
    if (!snapshot.exists()) {
      return res.status(404).json({ success: false, message: 'Invalid coupon code' });
    }
    
    const coupons = snapshot.val();
    const couponId = Object.keys(coupons)[0];
    const coupon = coupons[couponId];
    
    if (!coupon.active) {
      return res.status(400).json({ success: false, message: 'Coupon is inactive' });
    }
    
    if (coupon.expiryDate && Date.now() > coupon.expiryDate) {
      return res.status(400).json({ success: false, message: 'Coupon has expired' });
    }
    
    if (coupon.minPurchase && cartTotal < coupon.minPurchase) {
      return res.status(400).json({ success: false, message: `Minimum purchase of ₹${coupon.minPurchase} required` });
    }
    
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
    }
    
    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = (cartTotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    } else {
      discount = coupon.discountValue;
    }
    
    res.json({ success: true, data: { ...coupon, id: couponId, discount } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/apply', async (req, res) => {
  try {
    const { couponId } = req.body;
    if (!couponId) return res.status(400).json({ success: false, message: 'Coupon ID required' });
    
    await db.ref(`coupons/${couponId}/usedCount`).transaction(count => (count || 0) + 1);
    res.json({ success: true, message: 'Coupon applied successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
