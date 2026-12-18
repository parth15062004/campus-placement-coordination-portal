import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

const API_BASE = 'http://localhost:5000/api';

async function run() {
  console.log('=== STEP 1: AUTHENTICATE AS PARTH ISEKAR ===');
  const loginRes = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      portal: 'student',
      identifier: '202401080062@mitaoe.ac.in',
      password: 'Parth@123'
    })
  });

  const loginData = await loginRes.json();
  if (!loginRes.ok || !loginData.success) {
    throw new Error(`Login failed: ${JSON.stringify(loginData)}`);
  }
  const token = loginData.data.accessToken;
  console.log('Login successful for Parth Isekar. Token obtained.');

  console.log('\n=== STEP 2: UPDATE 10TH AND 12TH ACADEMIC DETAILS ===');
  const updateRes = await fetch(`${API_BASE}/students/me`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      tenthPercentage: 89.4,
      tenthBoard: 'CBSE',
      tenthYear: 2020,
      twelfthPercentage: 87.2,
      twelfthBoard: 'Maharashtra State Board',
      twelfthYear: 2022
    })
  });

  const updateData = await updateRes.json();
  console.log('PATCH /students/me status:', updateRes.status);
  console.log('Returned tenthPercentage:', updateData.data?.tenthPercentage);
  console.log('Returned twelfthPercentage:', updateData.data?.twelfthPercentage);
  console.log('Returned CGPA:', updateData.data?.cgpa);

  console.log('\n=== STEP 3: FETCH GET /students/me TO VERIFY PERSISTENCE ===');
  const getProfileRes = await fetch(`${API_BASE}/students/me`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const getProfileData = await getProfileRes.json();
  const prof = getProfileData.data;
  console.log('GET /students/me verification:');
  console.log('tenthPercentage:', prof.tenthPercentage, '-> Match:', prof.tenthPercentage === 89.4);
  console.log('tenthBoard:', prof.tenthBoard, '-> Match:', prof.tenthBoard === 'CBSE');
  console.log('tenthYear:', prof.tenthYear, '-> Match:', prof.tenthYear === 2020);
  console.log('twelfthPercentage:', prof.twelfthPercentage, '-> Match:', prof.twelfthPercentage === 87.2);
  console.log('twelfthBoard:', prof.twelfthBoard, '-> Match:', prof.twelfthBoard === 'Maharashtra State Board');
  console.log('twelfthYear:', prof.twelfthYear, '-> Match:', prof.twelfthYear === 2022);
  console.log('CGPA intact:', prof.cgpa, '-> Match:', prof.cgpa === 8);

  console.log('\n=== STEP 4: DIRECT MONGODB PERSISTENCE CHECK ===');
  await mongoose.connect('mongodb://127.0.0.1:27017/campus_placement_portal_final');
  const dbProf = await mongoose.connection.db.collection('student_profiles').findOne({ email: '202401080062@mitaoe.ac.in' });
  console.log('MongoDB tenthPercentage:', dbProf.tenthPercentage);
  console.log('MongoDB twelfthPercentage:', dbProf.twelfthPercentage);
  if (dbProf.tenthPercentage !== 89.4 || dbProf.twelfthPercentage !== 87.2) {
    throw new Error('Database persistence mismatch for academic fields!');
  }
  console.log('Direct MongoDB verification PASSED.');

  console.log('\n=== STEP 5: TEST PROFILE PHOTO UPLOAD (BUG B) ===');
  // Generate a test image buffer with Sharp
  const testImgBuffer = await sharp({
    create: {
      width: 250,
      height: 250,
      channels: 4,
      background: { r: 57, g: 116, b: 198, alpha: 1 }
    }
  }).png().toBuffer();

  const formData = new FormData();
  const blob = new Blob([testImgBuffer], { type: 'image/png' });
  formData.append('photo', blob, 'parth_formal_photo.png');

  const photoRes = await fetch(`${API_BASE}/students/me/photo`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  const photoData = await photoRes.json();
  console.log('POST /students/me/photo status:', photoRes.status);
  console.log('Photo upload result:', photoData);
  if (!photoRes.ok || !photoData.success) {
    throw new Error(`Photo upload failed: ${JSON.stringify(photoData)}`);
  }

  const storageKey = photoData.data.storageKey;
  const photoUrl = photoData.data.photoUrl;

  console.log('\n=== STEP 6: VERIFY PHOTO STORAGE ON DISK AND RETRIEVAL ===');
  const expectedDiskPath = path.resolve('storage/profile-photos', storageKey);
  const fileExistsOnDisk = fs.existsSync(expectedDiskPath);
  console.log(`Physical file exists at ${expectedDiskPath}:`, fileExistsOnDisk);
  if (!fileExistsOnDisk) {
    throw new Error('Physical WebP photo file was not saved to disk!');
  }

  const getPhotoRes = await fetch(`http://localhost:5000${photoUrl}`);
  console.log('GET photo HTTP status:', getPhotoRes.status);
  console.log('GET photo Content-Type:', getPhotoRes.headers.get('content-type'));
  if (getPhotoRes.status !== 200 || !getPhotoRes.headers.get('content-type').includes('webp')) {
    throw new Error('Photo retrieval failed or wrong content type!');
  }

  console.log('\n=== STEP 7: TEST JOB APPLICATION DUPLICATE AND NEW SUBMISSION (BUG C) ===');
  // 1. Try duplicate apply to drive 6b04684d86e1037a1f0d216d
  const dupRes = await fetch(`${API_BASE}/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      driveId: '6b04684d86e1037a1f0d216d',
      resumeVersionId: 'default'
    })
  });
  const dupData = await dupRes.json();
  console.log('Duplicate application response status:', dupRes.status);
  console.log('Duplicate application error message:', dupData.message);
  if (dupRes.status !== 409 || !dupData.message.toLowerCase().includes('already')) {
    throw new Error(`Expected 409 Already Applied, got ${dupRes.status}: ${JSON.stringify(dupData)}`);
  }
  console.log('Duplicate check PASSED: Genuine duplicate correctly rejected with 409.');

  // 2. Apply to an eligible second drive: TCS Digital (6b0449f11b8c4dc071203274, deadline Nov 30)
  const newApplyRes = await fetch(`${API_BASE}/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      driveId: '6b0449f11b8c4dc071203274',
      resumeVersionId: 'default'
    })
  });
  const newApplyData = await newApplyRes.json();
  console.log('New application status:', newApplyRes.status);
  console.log('New application message:', newApplyData.message);
  if (newApplyRes.status !== 201 || !newApplyData.success) {
    throw new Error(`New application failed: ${JSON.stringify(newApplyData)}`);
  }
  console.log('New application submission PASSED: Student successfully applied to new opportunity.');

  // 3. Verify student applications list
  const studentAppsRes = await fetch(`${API_BASE}/applications`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const studentAppsData = await studentAppsRes.json();
  console.log('Student applications count:', studentAppsData.data?.length);
  console.log('Student applications:', studentAppsData.data?.map(a => ({ driveId: a.driveId, driveTitle: a.driveTitle, stage: a.currentStage })));
  if (studentAppsData.data?.length < 2) {
    throw new Error('Student applications list should contain at least 2 applications!');
  }

  console.log('\n=== ALL TARGETED TESTS FOR BUGS A, B, C PASSED WITH 100% SUCCESS ===');
  await mongoose.disconnect();
}

run().catch(err => {
  console.error('FATAL ERROR:', err);
  process.exit(1);
});
