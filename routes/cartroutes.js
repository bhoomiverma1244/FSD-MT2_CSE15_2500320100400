
const express = require('express');
const router = express.Router();

const Cart = require('../models/Cart');
const Product = require('../models/Product');

// 1. POST - Add product to cart
router.post('/', async (req, res) => {
    try {
        const { userName, productId, quantity } = req.body;

        // Check quantity
        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                message: 'Quantity must be greater than zero'
            });
        }

        // Check whether product exists
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        // Check stock availability
        if (product.stock < quantity) {
            return res.status(400).json({
                message: 'Insufficient product stock'
            });
        }

        const cart = await Cart.create({
            userName,
            productId,
            quantity
        });

        res.status(201).json(cart);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// 2. GET - Retrieve cart items of a user
router.get('/:userName', async (req, res) => {
    try {
        const cartItems = await Cart.find({
            userName: req.params.userName
        }).populate('productId');

        res.json(cartItems);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// 3. PUT - Update product quantity
router.put('/:id', async (req, res) => {
    try {
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                message: 'Quantity must be greater than zero'
            });
        }

        const cart = await Cart.findById(req.params.id);

        if (!cart) {
            return res.status(404).json({
                message: 'Cart item not found'
            });
        }

        const product = await Product.findById(cart.productId);

        if (!product || product.stock < quantity) {
            return res.status(400).json({
                message: 'Product unavailable or insufficient stock'
            });
        }

        cart.quantity = quantity;
        await cart.save();

        res.json(cart);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// 4. DELETE - Remove item from cart
router.delete('/:id', async (req, res) => {
    try {
        const cart = await Cart.findByIdAndDelete(req.params.id);

        if (!cart) {
            return res.status(404).json({
                message: 'Cart item not found'
            });
        }

        res.json({
            message: 'Item removed from cart successfully'
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
