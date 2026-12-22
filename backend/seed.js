
const path = require('path');
require('dotenv').config({
    path: path.join(__dirname, '.env')
});

const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
    {
        name: 'Wireless Noise-Cancelling Headphones',
        description: 'Immersive sound experience with advanced active noise cancellation.',
        price: 299.99,
        category: 'Electronics',
        stock: 15,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?fm=jpg&q=80&w=1080'
    },
    {
        name: 'Minimalist Modern Chair',
        description: 'A stylish and comfortable addition to any contemporary living room.',
        price: 150,
        category: 'Furniture',
        stock: 30,
        imageUrl: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?fm=jpg&q=80&w=1080'
    },
    {
        name: 'Professional DSLR Camera',
        description: 'Capture stunning moments with high-resolution clarity and speed.',
        price: 1199.99,
        category: 'Electronics',
        stock: 8,
        imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?fm=jpg&q=80&w=1080'
    },
    {
        name: 'Classic White Sneakers',
        description: 'Versatile and comfortable, a staple for any casual outfit.',
        price: 85,
        category: 'Clothing',
        stock: 50,
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?fm=jpg&q=80&w=1080'
    }
];

const seedProducts = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is missing from environment variables');
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB connected successfully');
        console.log('Database:', mongoose.connection.name);

        for (const product of products) {
            await Product.updateOne(
                { name: product.name },
                { $set: product },
                { upsert: true }
            );
        }

        const totalProducts = await Product.countDocuments();

        console.log('Products seeded successfully!');
        console.log('Total products in database:', totalProducts);

    } catch (error) {
        console.error('Seeding error:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log('MongoDB disconnected');
    }
};

seedProducts();
