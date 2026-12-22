// Adds the demo products that are missing. Never deletes or overwrites anything.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const Product = require('./models/Product');

const img = (id) => `https://images.unsplash.com/${id}?fm=jpg&q=80&w=1080&fit=max`;

const products = [
  { name: 'Wireless Noise-Cancelling Headphones', description: 'Immersive sound experience with advanced active noise cancellation.', price: 299.99, category: 'Electronics', stock: 15, imageUrl: img('photo-1505740420928-5e560c06d30e') },
  { name: 'Minimalist Modern Chair', description: 'A stylish and comfortable addition to any contemporary living room.', price: 150, category: 'Furniture', stock: 30, imageUrl: img('photo-1505843490538-5133c6c7d0e1') },
  { name: 'Professional DSLR Camera', description: 'Capture stunning moments with high-resolution clarity and speed.', price: 1199.99, category: 'Electronics', stock: 8, imageUrl: img('photo-1516035069371-29a1b244cc32') },
  { name: 'Classic White Sneakers', description: 'Versatile and comfortable, a staple for any casual outfit.', price: 85, category: 'Clothing', stock: 50, imageUrl: img('photo-1542291026-7eec264c27ff') },
];

(async () => {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set');
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`Database: ${mongoose.connection.name}`);
    const result = await Product.bulkWrite(
      products.map((p) => ({
        updateOne: {
          filter: { name: p.name },
          update: { $setOnInsert: p },
          upsert: true,
        },
      }))
    );
    console.log(`Added ${result.upsertedCount}. Total products: ${await Product.countDocuments()}`);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();

