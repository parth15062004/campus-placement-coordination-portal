import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import * as Models from '../models/index.js';

/**
 * Initializes all 29 collections and builds their schema indexes.
 * Completely idempotent: does not drop or alter existing collections or data.
 */
export async function initializeDatabase() {
  await connectDatabase();
  console.info('\n[DB Initialization] Starting safe initialization of 29 collections...');

  const results = [];
  const modelEntries = Object.entries(Models);

  for (const [modelName, Model] of modelEntries) {
    try {
      const collectionName = Model.collection.name;

      // 1. Create collection if it does not already exist
      await Model.createCollection();

      // 2. Build indexes declared on the schema
      await Model.createIndexes();

      // 3. Inspect existing indexes
      const indexes = await Model.collection.indexes();

      results.push({
        Model: modelName,
        Collection: collectionName,
        IndexesCount: indexes.length,
        Status: 'Ready'
      });
    } catch (err) {
      console.error(`[DB Initialization] Error initializing ${modelName}:`, err.message);
      results.push({
        Model: modelName,
        Collection: Model.collection ? Model.collection.name : 'Unknown',
        IndexesCount: 0,
        Status: `Error: ${err.message}`
      });
    }
  }

  console.info('\n--- Database Initialization Summary ---');
  console.table(results);
  console.info(`[DB Initialization] Total collections verified: ${results.length}/29\n`);

  return results;
}

// Allow standalone execution via `npm run db:init` or `node src/database/initializeCollections.js`
if (process.argv[1] && process.argv[1].endsWith('initializeCollections.js')) {
  (async () => {
    try {
      await initializeDatabase();
      await disconnectDatabase();
      process.exit(0);
    } catch (error) {
      console.error('[DB Initialization] Fatal initialization failure:', error);
      process.exit(1);
    }
  })();
}

