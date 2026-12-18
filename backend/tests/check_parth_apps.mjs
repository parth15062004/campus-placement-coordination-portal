import mongoose from 'mongoose';

await mongoose.connect('mongodb://127.0.0.1:27017/campus_placement_portal_final');
const apps = await mongoose.connection.db.collection('applications').find({
  $or: [
    { studentId: '202401080062' },
    { studentId: '6b046f6e86e1037a1f0d22a1' },
    { studentId: '6b046f6e86e1037a1f0d22a3' }
  ]
}).toArray();

console.log('PARTH APPLICATIONS COUNT IN DB:', apps.length);
console.log(JSON.stringify(apps.map(a => ({ id: a._id, driveId: a.driveId, driveTitle: a.driveTitle, companyName: a.companyName, stage: a.currentStage })), null, 2));

await mongoose.disconnect();
