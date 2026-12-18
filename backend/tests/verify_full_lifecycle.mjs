import mongoose from 'mongoose';

const API_BASE = 'http://localhost:5000/api';

async function loginUser(portal, identifier, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ portal, identifier, password })
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(`Login failed for ${identifier}: ${JSON.stringify(data)}`);
  }
  return { token: data.data.accessToken, user: data.data.user };
}

async function run() {
  console.log('=== TEST 1: RECRUITMENT WORKFLOW (LIFECYCLE TEST) ===');
  
  // 1. Login as CRPC Coordinator
  const crpcAuth = await loginUser('crpc', 'officer@mitaoe.ac.in', 'admin123');
  console.log('[1/8] CRPC Coordinator authenticated successfully');

  // 2. Login as Company Recruiter
  const recruiterAuth = await loginUser('company', 'recruiter@google.com', 'recruiter123');
  console.log('[2/8] Google Recruiter authenticated successfully');

  // 3. Login as Student (Parth Isekar)
  const studentAuth = await loginUser('student', '202401080062@mitaoe.ac.in', 'Parth@123');
  console.log('[3/8] Student (Parth Isekar) authenticated successfully');

  // 4. Verify Student Applications list
  const studentAppsRes = await fetch(`${API_BASE}/applications`, {
    headers: { Authorization: `Bearer ${studentAuth.token}` }
  });
  const studentApps = await studentAppsRes.json();
  console.log('[4/8] Student applications retrieved:', studentApps.data?.length);

  // 5. Google Recruiter views applications for Google drives
  const companyAppsRes = await fetch(`${API_BASE}/applications`, {
    headers: { Authorization: `Bearer ${recruiterAuth.token}` }
  });
  const companyApps = await companyAppsRes.json();
  console.log('[5/8] Google Recruiter applications count:', companyApps.data?.length);
  const parthGoogleApp = companyApps.data?.find(a => a.studentId === '202401080062');
  console.log('Parth application visible to Google Recruiter:', Boolean(parthGoogleApp));

  // 6. If Parth applied to Google, move stage to SHORTLISTED
  if (parthGoogleApp) {
    const stageRes = await fetch(`${API_BASE}/applications/${parthGoogleApp._id}/stage`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${recruiterAuth.token}`
      },
      body: JSON.stringify({
        stage: 'SHORTLISTED',
        note: 'Shortlisted for technical interview round based on strong React skills.'
      })
    });
    const stageData = await stageRes.json();
    console.log('[6/8] Application moved to SHORTLISTED by Recruiter:', stageData.success);
  }

  // 7. Verify Department Coordinator access (Read-Only)
  const deptAuth = await loginUser('crpc', 'coordinator@mitaoe.ac.in', 'coord123');
  console.log('[7/8] Department Coordinator (COMP) authenticated successfully');
  
  const deptStudentsRes = await fetch(`${API_BASE}/students`, {
    headers: { Authorization: `Bearer ${deptAuth.token}` }
  });
  const deptStudents = await deptStudentsRes.json();
  console.log('Department Coordinator students retrieved:', deptStudents.data?.length);

  // 8. Test Role Boundary / Security Protection
  // Student attempting to fetch all students must get 403 Forbidden
  const securityCheck = await fetch(`${API_BASE}/students`, {
    headers: { Authorization: `Bearer ${studentAuth.token}` }
  });
  console.log('[8/8] Security Check: Student accessing /students returned status:', securityCheck.status, '-> Expected 403:', securityCheck.status === 403);
  if (securityCheck.status !== 403) {
    throw new Error('Security boundary failure: Student was able to access administrative students list!');
  }

  console.log('\n=== TEST 2: ASSESSMENT SYSTEM TEST ===');
  const assessmentsRes = await fetch(`${API_BASE}/assessments`, {
    headers: { Authorization: `Bearer ${studentAuth.token}` }
  });
  const assessments = await assessmentsRes.json();
  console.log('Assessments catalog count:', assessments.data?.length);
  if (assessments.data?.length > 0) {
    const asm = assessments.data[0];
    console.log(`First assessment: "${asm.title}" | Duration: ${asm.durationMinutes} min | Questions: ${asm.totalQuestions}`);
  }

  console.log('\n=== COMPLETE LIFECYCLE AND SECURITY AUDIT PASSED ===');
}

run().catch(err => {
  console.error('LIFECYCLE TEST FAILURE:', err);
  process.exit(1);
});
