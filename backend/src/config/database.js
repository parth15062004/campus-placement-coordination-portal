import mongoose from 'mongoose';
import { ENV } from './env.js';

const MONGODB_URI = ENV.MONGODB_URI;

/**
 * Connects to MongoDB with standard production settings and event listeners.
 */
export async function connectDatabase() {
  try {
    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }

    mongoose.connection.on('connected', () => {
      console.info(`[Database] Connected to MongoDB: ${mongoose.connection.name} @ ${mongoose.connection.host}:${mongoose.connection.port}`);
    });

    mongoose.connection.on('error', (err) => {
      console.error('[Database] Connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[Database] Disconnected from MongoDB');
    });

    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: true
    });

    return mongoose.connection;
  } catch (error) {
    console.error(`[Database] Failed to connect to MongoDB at ${MONGODB_URI}:`, error.message);
    throw error;
  }
}

/**
 * Disconnects from MongoDB gracefully.
 */
export async function disconnectDatabase() {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.info('[Database] MongoDB connection closed gracefully.');
    }
  } catch (error) {
    console.error('[Database] Error closing MongoDB connection:', error);
    throw error;
  }
}
