
const Order = require('../models/order');
const Product = require('../models/product');

// 1. Place a new order
exports.placeOrder = async (req, res) => {
    const updatedProducts = [];

    try {
        const { userName, products } = req.body;

        if (!userName || !Array.isArray(products) || products.length === 0) {
            return res.status(400).json({
                message: 'Username and products are required'
            });
        }

        let totalAmount = 0;
        const orderProducts = [];

        // Verify products and calculate total
        for (const item of products) {

            if (!Product.db.base.Types.ObjectId.isValid(item.productId) ||
                !Number.isInteger(item.quantity) || item.quantity <= 0) {
                return res.status(400).json({
                    message: 'Invalid product ID or quantity'
                });
            }

            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    message: 'Product not found'
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    message: 'Insufficient product stock'
                });
            }

            totalAmount += product.price * item.quantity;

            orderProducts.push({
                productId: product._id,
                productName: product.productName,
                price: product.price,
                quantity: item.quantity
            });
        }

        // Reduce stock safely
        for (const item of orderProducts) {

            const result = await Product.updateOne(
                {
                    _id: item.productId,
                    stock: { $gte: item.quantity }
                },
                {
                    $inc: { stock: -item.quantity }
                }
            );

            if (result.modifiedCount !== 1) {
                throw new Error('Product stock changed or is insufficient');
            }

            updatedProducts.push(item);
        }

        // Save order
        const order = await Order.create({
            userName,
            products: orderProducts,
            totalAmount,
            orderStatus: 'Placed'
        });

        res.status(201).json({
            message: 'Order placed successfully',
            order
        });

    } catch (error) {

        // Restore stock if order creation fails
        for (const item of updatedProducts) {
            await Product.updateOne(
                { _id: item.productId },
                { $inc: { stock: item.quantity } }
            );
        }

        res.status(500).json({
            message: error.message
        });
    }
};


// 2. Get all orders
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('products.productId');

        res.status(200).json(orders);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 3. Get order by ID
exports.getOrderById = async (req, res) => {
    try {
        if (!Order.db.base.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        const order = await Order.findById(req.params.id)
            .populate('products.productId');

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        res.status(200).json(order);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 4. Update order status
exports.updateOrderStatus = async (req, res) => {
    try {
        const { orderStatus } = req.body;

        if (!['Shipped', 'Delivered'].includes(orderStatus)) {
            return res.status(400).json({
                message: 'Status must be Shipped or Delivered'
            });
        }

        if (!Order.db.base.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { orderStatus },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        res.status(200).json({
            message: 'Order status updated successfully',
            order
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

