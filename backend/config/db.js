// backend/config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // prefer an env var but fall back to local DB
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/librarydb';
    console.log('Attempting MongoDB connection to:', MONGO_URI);

    await mongoose.connect(MONGO_URI, {
      // options recommended for modern mongoose
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('MongoDB connected:', mongoose.connection.host);
  } catch (err) {
    console.error('MongoDB connection FAILED:', err && err.message ? err.message : err);
    // print full stack for debugging (optional)
    console.error(err && err.stack ? err.stack : '');
    process.exit(1); // stop server if DB connection fails
  }
};

module.exports = connectDB;
