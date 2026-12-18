import { initializeTestDatabase, disconnectTestDatabase, assertSafeTestDatabase, DEV_DB_NAME } from './test_db_guard.mjs';

async function main() {
  console.log('Testing DB Guard with DEV_DB_NAME to verify it throws...');
  try {
    assertSafeTestDatabase(DEV_DB_NAME);
    throw new Error('Guard failed to throw for DEV_DB_NAME!');
  } catch (err) {
    if (err.message.includes('FATAL DB GUARD VIOLATION')) {
      console.log('Guard successfully threw error for development database: PASS');
    } else {
      throw err;
    }
  }

  console.log('\nInitializing campus_placement_portal_test...');
  const counts = await initializeTestDatabase();
  console.log('Test DB seeded collections count:', Object.keys(counts).length);
  await disconnectTestDatabase();
  console.log('Test DB initialization complete: PASS');
}

main().catch(err => {
  console.error('Fatal initialization error:', err);
  process.exit(1);
});
