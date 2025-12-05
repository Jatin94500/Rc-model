const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { getAllReviews, getProductReviews, createReview, updateReview, deleteReview } = require('../controllers/reviewController');
const router = express.Router();

router.get('/', getAllReviews);
router.get('/product/:productId', getProductReviews);
router.post('/', requireAuth, createReview);
router.put('/:id', requireAuth, updateReview);
router.delete('/:id', requireAuth, deleteReview);

module.exports = router;
