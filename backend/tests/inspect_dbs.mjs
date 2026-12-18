import mongoose from 'mongoose';

async function main() {
  const conn = await mongoose.connect('mongodb://127.0.0.1:27017/campus_placement_portal_final');
  const admin = conn.connection.db.admin();
  const dbs = await admin.listDatabases();
  console.log('Available MongoDB Databases:', dbs.databases.map(d => d.name));
  await mongoose.disconnect();
}

main().catch(console.error);
