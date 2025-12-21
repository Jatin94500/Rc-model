const express = require('express');
const { db } = require('../config/firebase');
const { requireAdmin } = require('../middleware/auth');
const { AppError, errorTypes, validateInput, withTimeout } = require('../middleware/errorHandler');
const router = express.Router();

// Get active coupons for display
router.get('/active', async (req, res, next) => {
  try {
    const snapshot = await withTimeout(db.ref('coupons').once('value'));
    if (!snapshot.exists()) {
      return res.json({ success: true, data: [] });
    }
    
    const allCoupons = snapshot.val();
    const activeCoupons = Object.entries(allCoupons)
      .filter(([id, coupon]) => {
        if (coupon.active === false || coupon.status === 'inactive') return false;
        if (coupon.expiryDate) {
          const expiryTime = typeof coupon.expiryDate === 'number' ? coupon.expiryDate : new Date(coupon.expiryDate).getTime();
          if (Date.now() > expiryTime) return false;
        }
        if (coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit) return false;
        return true;
      })
      .map(([id, coupon]) => ({
        id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        minPurchase: coupon.minPurchase || 0,
        maxDiscount: coupon.maxDiscount || null,
        description: coupon.description || ''
      }));
    
    res.json({ success: true, data: activeCoupons });
  } catch (err) {
    next(err);
  }
});

router.get('/', requireAdmin, async (req, res, next) => {
  try {
    const snapshot = await withTimeout(db.ref('coupons').once('value'));
    const data = snapshot.val() || {};
    res.json({ success: true, data: Object.keys(data).map(id => ({ id, ...data[id] })) });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    validateInput({
      code: { required: true, type: 'string' },
      discountType: { required: true, type: 'string' },
      discountValue: { required: true, type: 'number', min: 0 }
    }, req.body);
    
    const ref = db.ref('coupons').push();
    await withTimeout(ref.set({ ...req.body, createdAt: Date.now() }));
    res.json({ success: true, data: { id: ref.key, ...req.body } });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    await withTimeout(db.ref(`coupons/${req.params.id}`).update(req.body));
    res.json({ success: true, data: { id: req.params.id, ...req.body } });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    await withTimeout(db.ref(`coupons/${req.params.id}`).remove());
    res.json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
});

router.post('/validate', async (req, res, next) => {
  try {
    const { code, cartTotal } = req.body;
    
    // Validate input
    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please enter a valid coupon code' 
      });
    }
    
    if (cartTotal === undefined || cartTotal === null || isNaN(cartTotal) || cartTotal <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid cart total' 
      });
    }
    
    // Fetch all coupons
    const snapshot = await withTimeout(db.ref('coupons').once('value'));
    if (!snapshot.exists()) {
      return res.status(404).json({ 
        success: false, 
        message: 'Coupon code not found' 
      });
    }
    
    const allCoupons = snapshot.val();
    const couponEntry = Object.entries(allCoupons).find(([id, c]) => 
      c.code && c.code.toUpperCase() === code.trim().toUpperCase()
    );
    
    if (!couponEntry) {
      return res.status(404).json({ 
        success: false, 
        message: 'Invalid coupon code' 
      });
    }
    
    const [couponId, coupon] = couponEntry;
    
    // Check if coupon is active
    if (coupon.active === false || coupon.status === 'inactive') {
      return res.status(400).json({ 
        success: false, 
        message: 'This coupon is no longer active' 
      });
    }
    
    // Check expiry date
    if (coupon.expiryDate) {
      const expiryTime = typeof coupon.expiryDate === 'number' ? coupon.expiryDate : new Date(coupon.expiryDate).getTime();
      if (Date.now() > expiryTime) {
        return res.status(400).json({ 
          success: false, 
          message: 'This coupon has expired' 
        });
      }
    }
    
    // Check minimum purchase requirement
    if (coupon.minPurchase && cartTotal < coupon.minPurchase) {
      return res.status(400).json({ 
        success: false, 
        message: `Minimum purchase of ₹${coupon.minPurchase} required to use this coupon` 
      });
    }
    
    // Check usage limit
    if (coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit) {
      return res.status(400).json({ 
        success: false, 
        message: 'This coupon has reached its usage limit' 
      });
    }
    
    // Calculate discount
    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = Math.round((cartTotal * coupon.discountValue) / 100);
      if (coupon.maxDiscount) {
        discount = Math.min(discount, coupon.maxDiscount);
      }
    } else if (coupon.discountType === 'fixed') {
      discount = Math.min(coupon.discountValue, cartTotal);
    } else {
      discount = coupon.discountValue;
    }
    
    // Return success with coupon details
    res.json({ 
      success: true, 
      data: { 
        id: couponId,
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discount: discount,
        minPurchase: coupon.minPurchase || 0,
        maxDiscount: coupon.maxDiscount || null
      } 
    });
  } catch (err) {
    console.error('Coupon validation error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to validate coupon. Please try again.' 
    });
  }
});

router.post('/apply', async (req, res, next) => {
  try {
    validateInput({
      couponId: { required: true, type: 'string' }
    }, req.body);
    
    const { couponId } = req.body;
    await db.ref(`coupons/${couponId}/usedCount`).transaction(count => (count || 0) + 1);
    res.json({ success: true, message: 'Coupon applied successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
