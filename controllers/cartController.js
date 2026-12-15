
const Cart = require('../models/cart');
const Product = require('../models/product');

// Add product to cart
exports.addToCart = async (req, res) => {
    try {
        const { userName, productId, quantity } = req.body;

        if (!userName || !productId || !quantity || quantity <= 0) {
            return res.status(400).json({
                message: 'Invalid cart details'
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                message: 'Insufficient stock'
            });
        }

        const cart = await Cart.create({
            userName,
            productId,
            quantity
        });

        res.status(201).json(cart);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get user's cart
exports.getCart = async (req, res) => {
    try {
        const cart = await Cart.find({
            userName: req.params.userName
        }).populate('productId');

        res.status(200).json(cart);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update quantity
exports.updateCart = async (req, res) => {
    try {
        const cart = await Cart.findByIdAndUpdate(
            req.params.id,
            { quantity: req.body.quantity },
            { new: true, runValidators: true }
        );

        if (!cart) {
            return res.status(404).json({
                message: 'Cart item not found'
            });
        }

        res.status(200).json(cart);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete cart item
exports.deleteCart = async (req, res) => {
    try {
        const cart = await Cart.findByIdAndDelete(req.params.id);

        if (!cart) {
            return res.status(404).json({
                message: 'Cart item not found'
            });
        }

        res.status(200).json({
            message: 'Cart item deleted successfully'
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
