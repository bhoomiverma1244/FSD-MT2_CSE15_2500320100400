

const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

app.use(express.json());

// Import routes
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartroutes');

// Connect routes
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);

// Home route
app.get('/', (req, res) => {
    res.send('E-Commerce API is running');
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully');

        app.listen(process.env.PORT || 3000, () => {
            console.log('Server running on port 3000');
        });
    })
    .catch((error) => {
        console.log('MongoDB Connection Error:', error.message);
    });
