const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { getWishlist, addToWishlist, removeFromWishlist, clearWishlist } = require('../controllers/wishlistController');
const router = express.Router();

router.get('/', requireAuth, getWishlist);
router.post('/add', requireAuth, addToWishlist);
router.delete('/remove/:productId', requireAuth, removeFromWishlist);
router.delete('/clear', requireAuth, clearWishlist);

module.exports = router;
