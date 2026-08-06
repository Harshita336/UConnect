const mongoose = require('mongoose');

/**
 * Connect to MongoDB database
 * Uses MONGO_URI from environment variables. In development, if no MONGO_URI
 * is provided, automatically spin up an in-memory MongoDB using
 * mongodb-memory-server for quick local runs.
 */
const connectDB = async (mongoUri = process.env.MONGO_URI) => {
  try {
    // If no URI provided, and we're in development, start an in-memory server
    if (!mongoUri) {
      if (process.env.NODE_ENV === 'development' || process.env.DEV === 'true') {
        console.log('No MONGO_URI provided — starting in-memory MongoDB for development.');
        // Lazy-require to avoid loading this in production when not needed
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongod = await MongoMemoryServer.create();
        mongoUri = mongod.getUri();
        // Keep reference so the server isn't garbage-collected
        connectDB.__mongod = mongod;
      } else {
        throw new Error('MONGO_URI is not defined');
      }
    }

    const conn = await mongoose.connect(mongoUri, {
      // Use recommended mongoose options; explicit options avoided for modern mongoose
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Exit process with failure for non-dev environments
    if (process.env.NODE_ENV === 'development' || process.env.DEV === 'true') {
      console.warn('Continuing without MongoDB in development may cause runtime errors.');
      return null;
    }
    process.exit(1);
  }
};

module.exports = connectDB;
