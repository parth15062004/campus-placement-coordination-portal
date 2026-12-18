import mongoose from 'mongoose';
import { seedDatabase } from '../src/database/seedDatabase.js';

export const TEST_DB_NAME = 'campus_placement_portal_test';
export const TEST_MONGODB_URI = `mongodb://127.0.0.1:27017/${TEST_DB_NAME}`;
export const DEV_DB_NAME = 'campus_placement_portal_final';

/**
 * Strict safety guard that prevents destructive test scripts from running
 * against the production/development database 'campus_placement_portal_final'.
 */
export function assertSafeTestDatabase(connectionNameOrUri) {
  const target = String(connectionNameOrUri || mongoose.connection.name || process.env.MONGODB_URI || '');
  if (target.includes(DEV_DB_NAME)) {
    const errorMsg = `[FATAL DB GUARD VIOLATION] Refusing to execute mutable test operations against development database '${DEV_DB_NAME}'! Mutable tests MUST target '${TEST_DB_NAME}'.`;
    console.error(errorMsg);
    throw new Error(errorMsg);
  }
}

/**
 * Connects specifically to the isolated test database.
 */
export async function connectTestDatabase() {
  process.env.MONGODB_URI = TEST_MONGODB_URI;
  assertSafeTestDatabase(TEST_MONGODB_URI);

  if (mongoose.connection.readyState !== 0) {
    if (mongoose.connection.name === TEST_DB_NAME) {
      return mongoose.connection;
    }
    await mongoose.disconnect();
  }

  await mongoose.connect(TEST_MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
    autoIndex: true
  });

  assertSafeTestDatabase(mongoose.connection.name);
  console.info(`[Test DB Guard] Successfully connected to isolated test database: ${mongoose.connection.name}`);
  return mongoose.connection;
}

/**
 * Cleanly initializes and seeds the isolated test database.
 */
export async function initializeTestDatabase() {
  await connectTestDatabase();
  assertSafeTestDatabase(mongoose.connection.name);

  console.info(`[Test DB Guard] Initializing and seeding baseline records in '${TEST_DB_NAME}'...`);
  const counts = await seedDatabase();
  console.info(`[Test DB Guard] Test database seeded with baseline records.`);
  return counts;
}

/**
 * Disconnects from test database.
 */
export async function disconnectTestDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.info('[Test DB Guard] Test database disconnected.');
  }
}
