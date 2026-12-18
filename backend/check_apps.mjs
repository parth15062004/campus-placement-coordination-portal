import mongoose from 'mongoose';

async function checkApps() {
  await mongoose.connect('mongodb://127.0.0.1:27017/campus_placement_portal_final');
  const apps = await mongoose.connection.collection('applications').find({}).toArray();
  console.log('Total applications in DB:', apps.length);
  for (const a of apps) {
    console.log({
      _id: String(a._id),
      legacyId: a.legacyId,
      studentId: a.studentId,
      studentName: a.studentName,
      driveId: a.driveId,
      driveTitle: a.driveTitle
    });
  }

  const drives = await mongoose.connection.collection('placement_drives').find({}).toArray();
  console.log('\nTotal drives in DB:', drives.length);
  for (const d of drives) {
    console.log({
      _id: String(d._id),
      legacyId: d.legacyId,
      jobTitle: d.jobTitle,
      companyName: d.companyName,
      status: d.status
    });
  }
  await mongoose.disconnect();
}
checkApps();
