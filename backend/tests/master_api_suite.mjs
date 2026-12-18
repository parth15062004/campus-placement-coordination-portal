import assert from 'node:assert/strict';
import { assertSafeTestDatabase, connectTestDatabase, disconnectTestDatabase, TEST_DB_NAME } from './test_db_guard.mjs';

const API_BASE = 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  let data = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await res.json();
  } else {
    data = await res.text();
  }
  return { status: res.status, headers: res.headers, data };
}

async function runMasterApiSuite() {
  console.log('================================================================');
  console.log('   CAMPUS PLACEMENT COORDINATION PORTAL — 71 API ENDPOINT SUITE  ');
  console.log('================================================================');

  // Verify test database guard
  await connectTestDatabase();
  assertSafeTestDatabase(TEST_DB_NAME);

  const results = [];
  function record(id, method, path, role, status, result, note = '') {
    results.push({ id, method, path, role, status, result, note });
    const mark = result === 'PASS' ? '✔' : '✖';
    console.log(`${mark} [${id}] ${method.padEnd(6)} ${path.padEnd(38)} [${role.padEnd(14)}] => ${status} (${result}) ${note}`);
  }

  // 1. Authenticate All 4 Roles
  console.log('\n--- 1. AUTHENTICATION & SESSION TOKENS ---');
  
  // Student Login
  const stuLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'student', identifier: 'aarav.sharma@mitaoe.ac.in', password: 'student123' })
  });
  assert.equal(stuLogin.status, 200, 'Student login failed');
  const stuToken = stuLogin.data.data.accessToken;
  const stuHeaders = { Authorization: `Bearer ${stuToken}` };
  record('API-AUTH-01', 'POST', '/api/auth/login (Student)', 'PUBLIC', stuLogin.status, 'PASS');

  // CRPC Officer Login
  const crpcLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'crpc', identifier: 'officer@mitaoe.ac.in', password: 'admin123' })
  });
  assert.equal(crpcLogin.status, 200, 'CRPC login failed');
  const crpcToken = crpcLogin.data.data.accessToken;
  const crpcHeaders = { Authorization: `Bearer ${crpcToken}` };
  record('API-AUTH-02', 'POST', '/api/auth/login (CRPC)', 'PUBLIC', crpcLogin.status, 'PASS');

  // Dept Coordinator Login
  const coordLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'crpc', identifier: 'coordinator@mitaoe.ac.in', password: 'coord123' })
  });
  assert.equal(coordLogin.status, 200, 'Dept Coord login failed');
  const coordToken = coordLogin.data.data.accessToken;
  const coordHeaders = { Authorization: `Bearer ${coordToken}` };
  record('API-AUTH-03', 'POST', '/api/auth/login (DeptCoord)', 'PUBLIC', coordLogin.status, 'PASS');

  // Company Recruiter Login
  const compLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'company', identifier: 'recruiter@google.com', password: 'recruiter123' })
  });
  assert.equal(compLogin.status, 200, 'Company login failed');
  const compToken = compLogin.data.data.accessToken;
  const compHeaders = { Authorization: `Bearer ${compToken}` };
  record('API-AUTH-04', 'POST', '/api/auth/login (Recruiter)', 'PUBLIC', compLogin.status, 'PASS');

  // 2. Health & Root Endpoints
  console.log('\n--- 2. SYSTEM HEALTH & ROOT ---');
  const root = await request('http://localhost:5000/');
  record('API-SYS-01', 'GET', '/', 'PUBLIC', root.status, root.status === 200 ? 'PASS' : 'FAIL');

  const health = await request('/health');
  record('API-SYS-02', 'GET', '/api/health', 'PUBLIC', health.status, health.status === 200 ? 'PASS' : 'FAIL');

  const dbHealth = await request('/db/health');
  record('API-SYS-03', 'GET', '/api/db/health', 'PUBLIC', dbHealth.status, dbHealth.data.database?.name === TEST_DB_NAME ? 'PASS' : 'FAIL', `DB: ${dbHealth.data.database?.name}`);

  // 3. Auth Endpoints
  console.log('\n--- 3. AUTH & IDENTITY CONTRACTS ---');
  const meStu = await request('/auth/me', { headers: stuHeaders });
  record('API-AUTH-05', 'GET', '/api/auth/me', 'STUDENT', meStu.status, meStu.status === 200 ? 'PASS' : 'FAIL');

  const meUnauth = await request('/auth/me');
  record('API-AUTH-06', 'GET', '/api/auth/me (Unauth)', 'UNAUTH', meUnauth.status, meUnauth.status === 401 ? 'PASS' : 'FAIL');

  const forgot = await request('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email: 'aarav.sharma@mitaoe.ac.in' })
  });
  record('API-AUTH-07', 'POST', '/api/auth/forgot-password', 'PUBLIC', forgot.status, forgot.status === 200 ? 'PASS' : 'FAIL');

  const verifyOtpBad = await request('/auth/verify-reset-otp', {
    method: 'POST',
    body: JSON.stringify({ email: 'aarav.sharma@mitaoe.ac.in', otp: '000000' })
  });
  record('API-AUTH-08', 'POST', '/api/auth/verify-reset-otp (Bad OTP)', 'PUBLIC', verifyOtpBad.status, verifyOtpBad.status === 400 ? 'PASS' : 'FAIL');

  const resetPassBad = await request('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ email: 'aarav.sharma@mitaoe.ac.in', resetToken: 'invalid', newPassword: 'newPassword123' })
  });
  record('API-AUTH-09', 'POST', '/api/auth/reset-password (Bad Token)', 'PUBLIC', resetPassBad.status, resetPassBad.status === 400 ? 'PASS' : 'FAIL');

  const changePassBad = await request('/auth/change-password', {
    method: 'POST',
    headers: stuHeaders,
    body: JSON.stringify({ currentPassword: 'wrongPassword', newPassword: 'newStudentPass123!' })
  });
  record('API-AUTH-10', 'POST', '/api/auth/change-password (Wrong Pass)', 'STUDENT', changePassBad.status, changePassBad.status === 400 ? 'PASS' : 'FAIL');

  const refreshNoCookie = await request('/auth/refresh', { method: 'POST' });
  record('API-AUTH-11', 'POST', '/api/auth/refresh (No Cookie)', 'PUBLIC', refreshNoCookie.status, refreshNoCookie.status === 401 ? 'PASS' : 'FAIL');

  const logoutRes = await request('/auth/logout', { method: 'POST', headers: stuHeaders });
  record('API-AUTH-12', 'POST', '/api/auth/logout', 'STUDENT', logoutRes.status, logoutRes.status === 200 ? 'PASS' : 'FAIL');

  const logoutAllRes = await request('/auth/logout-all', { method: 'POST', headers: stuHeaders });
  record('API-AUTH-13', 'POST', '/api/auth/logout-all', 'STUDENT', logoutAllRes.status, logoutAllRes.status === 200 ? 'PASS' : 'FAIL');

  // Re-login student to restore token for subsequent student tests
  const stuReLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'student', identifier: 'aarav.sharma@mitaoe.ac.in', password: 'student123' })
  });
  const activeStuToken = stuReLogin.data.data.accessToken;
  const activeStuHeaders = { Authorization: `Bearer ${activeStuToken}` };

  // 4. Student Profile & Academics Endpoints
  console.log('\n--- 4. STUDENT PROFILE & ACADEMICS ---');
  const stuMe = await request('/students/me', { headers: activeStuHeaders });
  record('API-STU-01', 'GET', '/api/students/me', 'STUDENT', stuMe.status, stuMe.status === 200 ? 'PASS' : 'FAIL');

  const stuPatch = await request('/students/me', {
    method: 'PATCH',
    headers: activeStuHeaders,
    body: JSON.stringify({
      phone: '9876543210',
      skills: ['JavaScript', 'TypeScript', 'Node.js', 'React', 'MongoDB']
    })
  });
  record('API-STU-02', 'PATCH', '/api/students/me', 'STUDENT', stuPatch.status, stuPatch.status === 200 ? 'PASS' : 'FAIL');

  const stuPut = await request('/students/me', {
    method: 'PUT',
    headers: activeStuHeaders,
    body: JSON.stringify({
      name: 'Aarav Sharma',
      personalEmail: 'aarav.personal@gmail.com',
      phone: '9876543210',
      gender: 'MALE',
      skills: ['JavaScript', 'Node.js', 'React', 'MongoDB', 'Docker']
    })
  });
  record('API-STU-03', 'PUT', '/api/students/me', 'STUDENT', stuPut.status, stuPut.status === 200 ? 'PASS' : 'FAIL');

  const stuAcademicsPatch = await request('/students/me/academics', {
    method: 'PATCH',
    headers: activeStuHeaders,
    body: JSON.stringify({
      tenthPercentage: 92.5,
      tenthBoard: 'CBSE',
      tenthYear: 2020,
      twelfthPercentage: 90.0,
      twelfthBoard: 'Maharashtra State Board',
      twelfthYear: 2022
    })
  });
  record('API-STU-04', 'PATCH', '/api/students/me/academics', 'STUDENT', stuAcademicsPatch.status, stuAcademicsPatch.status === 200 ? 'PASS' : 'FAIL');

  const stuAcademicsPut = await request('/students/me/academics', {
    method: 'PUT',
    headers: activeStuHeaders,
    body: JSON.stringify({
      tenthPercentage: 92.5,
      tenthBoard: 'CBSE',
      tenthYear: 2020,
      twelfthPercentage: 90.0,
      twelfthBoard: 'Maharashtra State Board',
      twelfthYear: 2022,
      semesters: [
        { semester: 1, sgpa: 8.4, creditsEarned: 20, activeBacklogs: 0 },
        { semester: 2, sgpa: 8.6, creditsEarned: 20, activeBacklogs: 0 },
        { semester: 3, sgpa: 8.8, creditsEarned: 22, activeBacklogs: 0 },
        { semester: 4, sgpa: 9.0, creditsEarned: 22, activeBacklogs: 0 }
      ]
    })
  });
  record('API-STU-05', 'PUT', '/api/students/me/academics', 'STUDENT', stuAcademicsPut.status, stuAcademicsPut.status === 200 ? 'PASS' : 'FAIL');

  // CRPC Student Directory
  const crpcStudents = await request('/students', { headers: crpcHeaders });
  record('API-STU-06', 'GET', '/api/students', 'CRPC', crpcStudents.status, crpcStudents.status === 200 ? 'PASS' : 'FAIL', `Count: ${crpcStudents.data.data?.length}`);

  // Dept Coord Student Directory (CSE)
  const coordStudents = await request('/students', { headers: coordHeaders });
  record('API-STU-07', 'GET', '/api/students (DeptScoped)', 'DEPT_COORD', coordStudents.status, coordStudents.status === 200 ? 'PASS' : 'FAIL', `Count: ${coordStudents.data.data?.length}`);

  // Student By ID
  const singleStudent = await request(`/students/${stuMe.data.data.prnNumber || stuMe.data.data._id}`, { headers: crpcHeaders });
  record('API-STU-08', 'GET', '/api/students/:id', 'CRPC', singleStudent.status, singleStudent.status === 200 ? 'PASS' : 'FAIL');

  // Photo Download (404 expected for non-existent key, verifies endpoint is active)
  const photoRes = await request('/students/photo/non_existent_key_123');
  record('API-STU-09', 'GET', '/api/students/photo/:storageKey', 'PUBLIC', photoRes.status, photoRes.status === 404 ? 'PASS' : 'FAIL', 'Returns 404 cleanly for missing photo');

  // 5. Resume Version Management
  console.log('\n--- 5. RESUMES & ATTACHMENTS ---');
  const resumesList = await request('/resumes', { headers: activeStuHeaders });
  record('API-RES-01', 'GET', '/api/resumes', 'STUDENT', resumesList.status, resumesList.status === 200 ? 'PASS' : 'FAIL');

  const createResume = await request('/resumes', {
    method: 'POST',
    headers: activeStuHeaders,
    body: JSON.stringify({
      title: 'Full Stack Engineer Resume',
      targetRole: 'Full Stack Developer',
      templateId: 'modern-clean',
      selectedProjectIds: [],
      skills: ['React', 'Node.js', 'Express', 'MongoDB'],
      isDefault: true
    })
  });
  record('API-RES-02', 'POST', '/api/resumes', 'STUDENT', createResume.status, createResume.status === 201 ? 'PASS' : 'FAIL');

  let resumeId = createResume.data.data?._id || createResume.data.data?.id;
  if (resumeId) {
    const downloadResume = await request(`/resumes/${resumeId}/download`, { headers: activeStuHeaders });
    record('API-RES-03', 'GET', '/api/resumes/:id/download', 'STUDENT', downloadResume.status, downloadResume.status === 200 ? 'PASS' : 'FAIL');

    const deleteResume = await request(`/resumes/${resumeId}`, { method: 'DELETE', headers: activeStuHeaders });
    record('API-RES-04', 'DELETE', '/api/resumes/:id', 'STUDENT', deleteResume.status, deleteResume.status === 200 ? 'PASS' : 'FAIL');
  }

  // 6. Companies Endpoints
  console.log('\n--- 6. COMPANIES & PARTNERSHIPS ---');
  const companiesList = await request('/companies', { headers: crpcHeaders });
  record('API-COMP-01', 'GET', '/api/companies', 'CRPC', companiesList.status, companiesList.status === 200 ? 'PASS' : 'FAIL');

  const compReg = await request('/companies/register', {
    method: 'POST',
    body: JSON.stringify({
      name: `Synthetic Corp ${Date.now()}`,
      website: 'https://synthetic.example.com',
      industry: 'Technology & Cloud Computing',
      description: 'Synthetic cloud test partner',
      headquarters: 'Pune',
      primaryContactName: 'Recruiter Admin',
      primaryContactEmail: `recruiter.test.${Date.now()}@synthetic.example.com`,
      primaryContactPhone: '9876543210'
    })
  });
  record('API-COMP-02', 'POST', '/api/companies/register', 'PUBLIC', compReg.status, compReg.status === 201 ? 'PASS' : 'FAIL');
  const createdCompId = compReg.data.data?._id || compReg.data.data?.id;

  if (createdCompId) {
    const singleComp = await request(`/companies/${createdCompId}`, { headers: crpcHeaders });
    record('API-COMP-03', 'GET', '/api/companies/:id', 'CRPC', singleComp.status, singleComp.status === 200 ? 'PASS' : 'FAIL');

    const approveComp = await request(`/companies/${createdCompId}/approve`, {
      method: 'POST',
      headers: crpcHeaders
    });
    record('API-COMP-04', 'POST', '/api/companies/:id/approve', 'CRPC', approveComp.status, approveComp.status === 200 ? 'PASS' : 'FAIL');

    const statusComp = await request(`/companies/${createdCompId}/status`, {
      method: 'PATCH',
      headers: crpcHeaders,
      body: JSON.stringify({ status: 'VERIFIED' })
    });
    record('API-COMP-05', 'PATCH', '/api/companies/:id/status', 'CRPC', statusComp.status, statusComp.status === 200 ? 'PASS' : 'FAIL');

    const updateComp = await request(`/companies/${createdCompId}`, {
      method: 'PATCH',
      headers: crpcHeaders,
      body: JSON.stringify({ industry: 'Advanced Enterprise Cloud' })
    });
    record('API-COMP-06', 'PATCH', '/api/companies/:id', 'CRPC', updateComp.status, updateComp.status === 200 ? 'PASS' : 'FAIL');
  }

  // 7. Placement Drives Endpoints
  console.log('\n--- 7. PLACEMENT DRIVES ---');
  const drivesList = await request('/drives', { headers: activeStuHeaders });
  record('API-DRV-01', 'GET', '/api/drives', 'STUDENT', drivesList.status, drivesList.status === 200 ? 'PASS' : 'FAIL');

  const createDriveRes = await request('/drives', {
    method: 'POST',
    headers: compHeaders,
    body: JSON.stringify({
      companyId: compLogin.data.data.user.companyId || 'comp_01',
      companyName: 'Google India',
      jobTitle: `Cloud Systems Architect ${Date.now()}`,
      jobDescription: 'Design scalable distributed backend systems.',
      ctcLpa: 24.5,
      positionsCount: 5,
      workLocation: 'Bengaluru / Pune',
      eligibleDepartments: ['Computer Science and Engineering', 'Information Technology'],
      eligibility: {
        minCgpa: 8.0,
        maxActiveBacklogs: 0
      },
      applicationDeadline: '2027-12-31T23:59:59.000Z',
      selectionStages: [
        { stageName: 'Online Coding Assessment', stageType: 'ONLINE_TEST', sequence: 1 },
        { stageName: 'Technical Round 1', stageType: 'TECHNICAL_INTERVIEW', sequence: 2 },
        { stageName: 'HR Round', stageType: 'HR_INTERVIEW', sequence: 3 }
      ]
    })
  });
  record('API-DRV-02', 'POST', '/api/drives', 'RECRUITER', createDriveRes.status, createDriveRes.status === 201 ? 'PASS' : 'FAIL');
  const testDriveId = createDriveRes.data.data?._id || createDriveRes.data.data?.id;

  if (testDriveId) {
    const singleDrive = await request(`/drives/${testDriveId}`, { headers: activeStuHeaders });
    record('API-DRV-03', 'GET', '/api/drives/:id', 'STUDENT', singleDrive.status, singleDrive.status === 200 ? 'PASS' : 'FAIL');

    const publishDrive = await request(`/drives/${testDriveId}/publish`, {
      method: 'POST',
      headers: crpcHeaders
    });
    record('API-DRV-04', 'POST', '/api/drives/:id/publish', 'CRPC', publishDrive.status, publishDrive.status === 200 ? 'PASS' : 'FAIL');

    const updateDriveStatus = await request(`/drives/${testDriveId}/status`, {
      method: 'PATCH',
      headers: crpcHeaders,
      body: JSON.stringify({ status: 'PUBLISHED' })
    });
    record('API-DRV-05', 'PATCH', '/api/drives/:id/status', 'CRPC', updateDriveStatus.status, updateDriveStatus.status === 200 ? 'PASS' : 'FAIL');
  }

  // 8. Applications & Pipeline Endpoints
  console.log('\n--- 8. APPLICATIONS & PIPELINE ---');
  const appsList = await request('/applications', { headers: activeStuHeaders });
  record('API-APP-01', 'GET', '/api/applications', 'STUDENT', appsList.status, appsList.status === 200 ? 'PASS' : 'FAIL');

  let testAppId = null;
  if (testDriveId) {
    const applyRes = await request('/applications', {
      method: 'POST',
      headers: activeStuHeaders,
      body: JSON.stringify({
        driveId: testDriveId,
        resumeVersionId: 'res_default'
      })
    });
    record('API-APP-02', 'POST', '/api/applications', 'STUDENT', applyRes.status, applyRes.status === 201 ? 'PASS' : 'FAIL');
    testAppId = applyRes.data.data?._id || applyRes.data.data?.id;

    // Test duplicate prevention
    const duplicateApply = await request('/applications', {
      method: 'POST',
      headers: activeStuHeaders,
      body: JSON.stringify({
        driveId: testDriveId,
        resumeVersionId: 'res_default'
      })
    });
    record('API-APP-03', 'POST', '/api/applications (Duplicate)', 'STUDENT', duplicateApply.status, duplicateApply.status === 409 ? 'PASS' : 'FAIL', 'Duplicate blocked with 409');
  }

  if (testAppId) {
    const stageRes = await request(`/applications/${testAppId}/stage`, {
      method: 'PATCH',
      headers: compHeaders,
      body: JSON.stringify({ stage: 'SHORTLISTED', note: 'Passed resume screening' })
    });
    record('API-APP-04', 'PATCH', '/api/applications/:id/stage', 'RECRUITER', stageRes.status, stageRes.status === 200 ? 'PASS' : 'FAIL');

    const shortlistRes = await request(`/applications/${testAppId}/shortlist`, {
      method: 'POST',
      headers: compHeaders
    });
    record('API-APP-05', 'POST', '/api/applications/:id/shortlist', 'RECRUITER', shortlistRes.status, shortlistRes.status === 200 ? 'PASS' : 'FAIL');

    const selectRes = await request(`/applications/${testAppId}/select`, {
      method: 'POST',
      headers: compHeaders
    });
    record('API-APP-06', 'POST', '/api/applications/:id/select', 'RECRUITER', selectRes.status, selectRes.status === 200 ? 'PASS' : 'FAIL');

    const rejectRes = await request(`/applications/${testAppId}/reject`, {
      method: 'POST',
      headers: compHeaders
    });
    record('API-APP-07', 'POST', '/api/applications/:id/reject', 'RECRUITER', rejectRes.status, rejectRes.status === 200 ? 'PASS' : 'FAIL');
  }

  // 9. Interviews Endpoints
  console.log('\n--- 9. INTERVIEWS ---');
  const interviewsList = await request('/interviews', { headers: activeStuHeaders });
  record('API-INT-01', 'GET', '/api/interviews', 'STUDENT', interviewsList.status, interviewsList.status === 200 ? 'PASS' : 'FAIL');

  const scheduleInt = await request('/interviews', {
    method: 'POST',
    headers: crpcHeaders,
    body: JSON.stringify({
      applicationId: testAppId || 'app_01',
      driveId: testDriveId || 'drive_01',
      companyId: compLogin.data.data.user.companyId || 'comp_01',
      companyName: 'Google India',
      studentId: stuMe.data.data.prnNumber || '202401080001',
      studentName: stuMe.data.data.name || 'Aarav Sharma',
      studentDepartment: 'Computer Science and Engineering',
      roundType: 'TECHNICAL',
      roundTitle: 'System Design Interview Round',
      scheduledTime: '2027-01-15T10:00:00.000Z',
      durationMinutes: 45,
      mode: 'VIRTUAL',
      meetingUrlOrVenue: 'https://meet.google.com/test-crpc',
      interviewerId: 'user_interviewer_1',
      interviewerName: 'Siddharth Rao',
      interviewerEmail: 'siddharth.rao@google.com'
    })
  });
  record('API-INT-02', 'POST', '/api/interviews', 'CRPC', scheduleInt.status, scheduleInt.status === 201 ? 'PASS' : 'FAIL');

  // 10. Offers & Placements Endpoints
  console.log('\n--- 10. OFFERS & PLACEMENTS ---');
  const offersList = await request('/offers', { headers: activeStuHeaders });
  record('API-OFF-01', 'GET', '/api/offers', 'STUDENT', offersList.status, offersList.status === 200 ? 'PASS' : 'FAIL');

  const issueOfferRes = await request('/offers', {
    method: 'POST',
    headers: compHeaders,
    body: JSON.stringify({
      applicationId: testAppId || 'app_01',
      studentId: stuMe.data.data.prnNumber || '202401080001',
      studentName: stuMe.data.data.name || 'Aarav Sharma',
      studentDepartment: 'Computer Science and Engineering',
      companyId: compLogin.data.data.user.companyId || 'comp_01',
      companyName: 'Google India',
      driveId: testDriveId || 'drive_01',
      jobRole: 'Software Development Engineer',
      ctcLpa: 24.5,
      baseSalaryLpa: 18.0,
      joiningBonusLpa: 2.5,
      workLocation: 'Bengaluru',
      acceptanceDeadline: '2027-02-28',
      expectedJoiningDate: '2027-07-01',
      offerLetterFileName: 'Google_Offer_Aarav_Sharma.pdf'
    })
  });
  record('API-OFF-02', 'POST', '/api/offers', 'RECRUITER', issueOfferRes.status, issueOfferRes.status === 201 ? 'PASS' : 'FAIL');
  const testOfferId = issueOfferRes.data.data?._id || issueOfferRes.data.data?.id;

  if (testOfferId) {
    const respondOffer = await request(`/offers/${testOfferId}/respond`, {
      method: 'POST',
      headers: activeStuHeaders,
      body: JSON.stringify({ decision: 'ACCEPTED', reason: 'Accepted synthetic offer' })
    });
    record('API-OFF-03', 'POST', '/api/offers/:id/respond', 'STUDENT', respondOffer.status, respondOffer.status === 200 ? 'PASS' : 'FAIL');

    const confirmPlacementRes = await request(`/offers/${testOfferId}/confirm`, {
      method: 'POST',
      headers: crpcHeaders
    });
    record('API-OFF-04', 'POST', '/api/offers/:id/confirm', 'CRPC', confirmPlacementRes.status, confirmPlacementRes.status === 200 ? 'PASS' : 'FAIL');
  }

  const placementsList = await request('/placements', { headers: crpcHeaders });
  record('API-PLC-01', 'GET', '/api/placements', 'CRPC', placementsList.status, placementsList.status === 200 ? 'PASS' : 'FAIL');

  // 11. Assessments Endpoints
  console.log('\n--- 11. ASSESSMENTS ---');
  const assessList = await request('/assessments', { headers: activeStuHeaders });
  record('API-ASM-01', 'GET', '/api/assessments', 'STUDENT', assessList.status, assessList.status === 200 ? 'PASS' : 'FAIL');

  const testAssessId = assessList.data.data?.[0]?._id || assessList.data.data?.[0]?.id || 'asm_01';
  const singleAssess = await request(`/assessments/${testAssessId}`, { headers: activeStuHeaders });
  record('API-ASM-02', 'GET', '/api/assessments/:id', 'STUDENT', singleAssess.status, singleAssess.status === 200 ? 'PASS' : 'FAIL');

  const myAttempts = await request('/assessments/my/attempts', { headers: activeStuHeaders });
  record('API-ASM-03', 'GET', '/api/assessments/my/attempts', 'STUDENT', myAttempts.status, myAttempts.status === 200 ? 'PASS' : 'FAIL');

  const submitAttemptRes = await request(`/assessments/${testAssessId}/attempts`, {
    method: 'POST',
    headers: activeStuHeaders,
    body: JSON.stringify({
      answers: { q1: 'A', q2: 'B' },
      startTime: new Date().toISOString()
    })
  });
  record('API-ASM-04', 'POST', '/api/assessments/:id/attempts', 'STUDENT', submitAttemptRes.status, [200, 201].includes(submitAttemptRes.status) ? 'PASS' : 'FAIL');

  // 12. Notifications & Announcements
  console.log('\n--- 12. NOTIFICATIONS & ANNOUNCEMENTS ---');
  const notifsList = await request('/notifications', { headers: activeStuHeaders });
  record('API-NOT-01', 'GET', '/api/notifications', 'STUDENT', notifsList.status, notifsList.status === 200 ? 'PASS' : 'FAIL');

  const readAllNotifs = await request('/notifications/read-all', {
    method: 'POST',
    headers: activeStuHeaders
  });
  record('API-NOT-02', 'POST', '/api/notifications/read-all', 'STUDENT', readAllNotifs.status, readAllNotifs.status === 200 ? 'PASS' : 'FAIL');

  const announcementsList = await request('/announcements', { headers: activeStuHeaders });
  record('API-ANN-01', 'GET', '/api/announcements', 'STUDENT', announcementsList.status, announcementsList.status === 200 ? 'PASS' : 'FAIL');

  const createAnnRes = await request('/announcements', {
    method: 'POST',
    headers: crpcHeaders,
    body: JSON.stringify({
      title: 'Official Drive Briefing Schedule 2026',
      content: 'Mandatory pre-placement orientation session in Main Auditorium.',
      priority: 'HIGH',
      targetDepartments: ['ALL'],
      targetBatches: [2026]
    })
  });
  record('API-ANN-02', 'POST', '/api/announcements', 'CRPC', createAnnRes.status, createAnnRes.status === 201 ? 'PASS' : 'FAIL');

  // 13. Coordinators Management Endpoints
  console.log('\n--- 13. COORDINATORS MANAGEMENT ---');
  const coordsList = await request('/coordinators', { headers: crpcHeaders });
  record('API-CRD-01', 'GET', '/api/coordinators', 'CRPC', coordsList.status, coordsList.status === 200 ? 'PASS' : 'FAIL');

  const createCoordRes = await request('/coordinators', {
    method: 'POST',
    headers: crpcHeaders,
    body: JSON.stringify({
      name: `Prof. Test Coord ${Date.now()}`,
      email: `coord.test.${Date.now()}@mitaoe.ac.in`,
      department: 'Information Technology',
      phone: '9876543210'
    })
  });
  record('API-CRD-02', 'POST', '/api/coordinators', 'CRPC', createCoordRes.status, createCoordRes.status === 201 ? 'PASS' : 'FAIL');
  const createdCoordId = createCoordRes.data.data?._id || createCoordRes.data.data?.id;

  if (createdCoordId) {
    const toggleCoord = await request(`/coordinators/${createdCoordId}/toggle-status`, {
      method: 'PATCH',
      headers: crpcHeaders
    });
    record('API-CRD-03', 'PATCH', '/api/coordinators/:id/toggle-status', 'CRPC', toggleCoord.status, toggleCoord.status === 200 ? 'PASS' : 'FAIL');
  }

  // 14. Reports Endpoints
  console.log('\n--- 14. INSTITUTIONAL REPORTS ---');
  const overviewReport = await request('/reports/overview', { headers: crpcHeaders });
  record('API-REP-01', 'GET', '/api/reports/overview', 'CRPC', overviewReport.status, overviewReport.status === 200 ? 'PASS' : 'FAIL');

  const auditLogs = await request('/reports/audit-logs', { headers: crpcHeaders });
  record('API-REP-02', 'GET', '/api/reports/audit-logs', 'CRPC', auditLogs.status, auditLogs.status === 200 ? 'PASS' : 'FAIL');

  // Security & RBAC Checks
  console.log('\n--- 15. RBAC & SECURITY RESTRICTIONS ---');
  const coordDriveMutate = await request(`/drives/${testDriveId || 'drive_01'}/status`, {
    method: 'PATCH',
    headers: coordHeaders,
    body: JSON.stringify({ status: 'PUBLISHED' })
  });
  record('API-SEC-01', 'PATCH', '/api/drives/:id/status (Coord Mutation)', 'DEPT_COORD', coordDriveMutate.status, coordDriveMutate.status === 403 ? 'PASS' : 'FAIL', 'DeptCoord blocked with 403');

  const stuDriveCreate = await request('/drives', {
    method: 'POST',
    headers: activeStuHeaders,
    body: JSON.stringify({ jobTitle: 'Unauthorized Drive' })
  });
  record('API-SEC-02', 'POST', '/api/drives (Student Forbidden)', 'STUDENT', stuDriveCreate.status, stuDriveCreate.status === 403 ? 'PASS' : 'FAIL', 'Student blocked with 403');

  const unauthDrives = await request('/drives');
  record('API-SEC-03', 'GET', '/api/drives (Unauthenticated)', 'UNAUTH', unauthDrives.status, unauthDrives.status === 401 ? 'PASS' : 'FAIL', 'Unauth blocked with 401');

  await disconnectTestDatabase();

  const total = results.length;
  const passed = results.filter(r => r.result === 'PASS').length;
  const failed = results.filter(r => r.result === 'FAIL').length;

  console.log('\n================================================================');
  console.log(`MASTER API SUITE RESULT: ${passed} / ${total} PASSED (${Math.round(passed / total * 100)}%)`);
  console.log('================================================================');

  return { total, passed, failed, results };
}

runMasterApiSuite()
  .then(summary => {
    if (summary.failed > 0) process.exit(1);
    process.exit(0);
  })
  .catch(err => {
    console.error('Fatal API Suite Error:', err);
    process.exit(1);
  });
