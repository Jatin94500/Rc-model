const { db } = require('../config/firebase');

async function getWishlist(req, res) {
  try {
    const snapshot = await db.ref(`wishlists/${req.user.uid}`).once('value');
    res.json({ success: true, data: snapshot.val() || { items: [] } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function addToWishlist(req, res) {
  try {
    const wishlistRef = db.ref(`wishlists/${req.user.uid}`);
    const snapshot = await wishlistRef.once('value');
    const wishlist = snapshot.val() || { items: [] };
    
    if (!wishlist.items.find(item => item.productId === req.body.productId)) {
      wishlist.items.push(req.body);
    }
    
    await wishlistRef.set(wishlist);
    res.json({ success: true, data: wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function removeFromWishlist(req, res) {
  try {
    const wishlistRef = db.ref(`wishlists/${req.user.uid}`);
    const snapshot = await wishlistRef.once('value');
    const wishlist = snapshot.val() || { items: [] };
    wishlist.items = wishlist.items.filter(item => item.productId !== req.params.productId);
    await wishlistRef.set(wishlist);
    res.json({ success: true, data: wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function clearWishlist(req, res) {
  try {
    await db.ref(`wishlists/${req.user.uid}`).set({ items: [] });
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

async function checkWishlistStatus(req, res) {
  try {
    if (!req.user) {
      return res.json({ success: true, inWishlist: false });
    }
    const snapshot = await db.ref(`wishlists/${req.user.uid}`).once('value');
    const wishlist = snapshot.val() || { items: [] };
    const inWishlist = wishlist.items.some(item => item.productId === req.params.productId);
    res.json({ success: true, inWishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { getWishlist, addToWishlist, removeFromWishlist, clearWishlist, checkWishlistStatus };
