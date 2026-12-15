const express = require('express');

const router = express.Router();

const {
    placeOrder,
    getAllOrders,
    getOrderById,
    updateOrderStatus
} = require('../controllers/orderController');

// Place order
router.post('/', placeOrder);

// Get all orders
router.get('/', getAllOrders);

// Get order by ID
router.get('/:id', getOrderById);

// Update order status
router.put('/:id/status', updateOrderStatus);

module.exports = router;