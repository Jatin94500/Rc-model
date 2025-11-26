const express = require('express');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { getAllOrders, getUserOrders, getOrder, createOrder, updateOrderStatus, cancelOrder } = require('../controllers/orderController');
const router = express.Router();

router.get('/', requireAdmin, getAllOrders);
router.get('/my-orders', requireAuth, getUserOrders);
router.get('/:id', requireAuth, getOrder);
router.post('/', requireAuth, createOrder);
router.put('/:id/status', requireAdmin, updateOrderStatus);
router.put('/:id/cancel', requireAuth, cancelOrder);

module.exports = router;
