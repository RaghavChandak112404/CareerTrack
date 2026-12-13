const mongoose = require('mongoose');
const { env } = require('./env');

/**
 * Connects to MongoDB using Mongoose.
 * @param {string} [uri] - Optional MongoDB URI override (used in tests).
 * @returns {Promise<typeof mongoose>}
 */
async function connectDB(uri = env.mongodbUri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    if (!env.isTest) {
      console.error(`[MongoDB] Connection error: ${err.message}`);
    }
  });

  mongoose.connection.on('disconnected', () => {
    if (!env.isTest) {
      console.warn('[MongoDB] Disconnected from database.');
    }
  });

  const conn = await mongoose.connect(uri, {
    autoIndex: !env.isProduction,
  });

  if (!env.isTest) {
    console.log(`[MongoDB] Connected: ${conn.connection.host}`);
  }

  return conn;
}

/**
 * Gracefully closes the MongoDB connection.
 * @returns {Promise<void>}
 */
async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    if (!env.isTest) {
      console.log('[MongoDB] Connection closed gracefully.');
    }
  }
}

module.exports = { connectDB, disconnectDB };
