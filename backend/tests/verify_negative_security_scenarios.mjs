import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { assertSafeTestDatabase, connectTestDatabase, disconnectTestDatabase, TEST_DB_NAME } from './test_db_guard.mjs';
import * as Models from '../src/models/index.js';
import { hashPassword } from '../src/utils/password.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_BASE = 'http://localhost:5000/api';

async function api(endpoint, options = {}) {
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

async function runNegativeSecurityScenarios() {
  console.log('================================================================');
  console.log('      EXECUTING NEGATIVE, SECURITY & RBAC ISOLATION SUITE       ');
  console.log('================================================================');

  await connectTestDatabase();
  assertSafeTestDatabase(TEST_DB_NAME);

  const results = [];
  function record(id, title, status, result, note = '') {
    results.push({ id, title, status, result, note });
    const mark = result === 'PASS' ? '✔' : '✖';
    console.log(`${mark} [${id}] ${title.padEnd(48)} => ${status} (${result}) ${note}`);
  }

  const timestamp = Date.now();

  // Create two distinct students: Student 1 (eligible) and Student 2 (ineligible)
  const student1 = {
    name: `Aman Verma ${timestamp}`,
    email: `aman.${timestamp}@mitaoe.ac.in`,
    password: 'Password@123',
    prnNumber: `2024${String(timestamp).slice(-8)}1`,
    department: 'Computer Science and Engineering',
    admissionYear: 2022,
    currentSemester: 7,
    gender: 'MALE',
    phone: '9811223344'
  };

  const student2 = {
    name: `Rohan Joshi ${timestamp}`,
    email: `rohan.${timestamp}@mitaoe.ac.in`,
    password: 'Password@123',
    prnNumber: `2024${String(timestamp).slice(-8)}2`,
    department: 'Mechanical Engineering',
    admissionYear: 2022,
    currentSemester: 7,
    gender: 'MALE',
    phone: '9855667788'
  };

  // Register both
  await api('/auth/register/student', { method: 'POST', body: JSON.stringify(student1) });
  await api('/auth/register/student', { method: 'POST', body: JSON.stringify(student2) });

  // Student 1 sets CGPA = 8.5
  const s1Login = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'student', identifier: student1.email, password: student1.password })
  });
  const s1Headers = { Authorization: `Bearer ${s1Login.data.data.accessToken}` };
  await api('/students/me/academics', {
    method: 'PUT',
    headers: s1Headers,
    body: JSON.stringify({
      semesters: [{ semester: 1, sgpa: 8.5, creditsEarned: 20, activeBacklogs: 0 }]
    })
  });

  // Student 2 sets low CGPA = 6.0 and branch = Mechanical Engineering
  const s2Login = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'student', identifier: student2.email, password: student2.password })
  });
  const s2Headers = { Authorization: `Bearer ${s2Login.data.data.accessToken}` };
  await api('/students/me/academics', {
    method: 'PUT',
    headers: s2Headers,
    body: JSON.stringify({
      semesters: [{ semester: 1, sgpa: 6.0, creditsEarned: 20, activeBacklogs: 2 }]
    })
  });

  // Log in as CRPC
  const crpcLogin = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'crpc', identifier: 'officer@mitaoe.ac.in', password: 'admin123' })
  });
  const crpcHeaders = { Authorization: `Bearer ${crpcLogin.data.data.accessToken}` };

  // Log in as Dept Coord (CSE)
  const coordLogin = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'crpc', identifier: 'coordinator@mitaoe.ac.in', password: 'coord123' })
  });
  const coordHeaders = { Authorization: `Bearer ${coordLogin.data.data.accessToken}` };

  // Log in as Recruiter (Google)
  const recruiterLogin = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'company', identifier: 'recruiter@google.com', password: 'recruiter123' })
  });
  const recHeaders = { Authorization: `Bearer ${recruiterLogin.data.data.accessToken}` };

  // Create an active drive with strict criteria: CSE only, CGPA >= 8.0, 0 Backlogs
  const activeDriveRes = await api('/drives', {
    method: 'POST',
    headers: recHeaders,
    body: JSON.stringify({
      companyId: 'comp_01',
      companyName: 'Google India',
      jobTitle: `Distributed SRE Lead ${timestamp}`,
      jobDescription: 'High-availability infrastructure systems.',
      ctcLpa: 28.0,
      positionsCount: 2,
      workLocation: 'Bengaluru',
      eligibleDepartments: ['Computer Science and Engineering'],
      eligibility: { minCgpa: 8.0, maxActiveBacklogs: 0 },
      applicationDeadline: '2028-12-31T23:59:59.000Z',
      selectionStages: [{ stageName: 'Round 1', stageType: 'TECHNICAL_INTERVIEW', sequence: 1 }]
    })
  });
  const activeDriveId = activeDriveRes.data.data._id || activeDriveRes.data.data.id;
  await api(`/drives/${activeDriveId}/publish`, { method: 'POST', headers: crpcHeaders });

  // Create an expired drive with deadline in the past
  const expiredDriveRes = await api('/drives', {
    method: 'POST',
    headers: recHeaders,
    body: JSON.stringify({
      companyId: 'comp_01',
      companyName: 'Google India',
      jobTitle: `Expired SRE Role ${timestamp}`,
      jobDescription: 'Historical role.',
      ctcLpa: 20.0,
      positionsCount: 1,
      workLocation: 'Pune',
      eligibleDepartments: ['Computer Science and Engineering'],
      eligibility: { minCgpa: 6.0, maxActiveBacklogs: 5 },
      applicationDeadline: '2020-01-01T00:00:00.000Z',
      selectionStages: [{ stageName: 'Round 1', stageType: 'TECHNICAL_INTERVIEW', sequence: 1 }]
    })
  });
  const expiredDriveId = expiredDriveRes.data.data._id || expiredDriveRes.data.data.id;
  await api(`/drives/${expiredDriveId}/publish`, { method: 'POST', headers: crpcHeaders });

  // SCENARIO 1: Ineligible student cannot apply
  const ineligApply = await api('/applications', {
    method: 'POST',
    headers: s2Headers,
    body: JSON.stringify({ driveId: activeDriveId, resumeVersionId: 'default' })
  });
  record('NEG-01', 'Ineligible student application rejection', ineligApply.status, ineligApply.status === 400 ? 'PASS' : 'FAIL', ineligApply.data?.message || ineligApply.data?.error);

  // SCENARIO 2 & 3: Eligible student applies, and duplicate is rejected
  const s1Apply1 = await api('/applications', {
    method: 'POST',
    headers: s1Headers,
    body: JSON.stringify({ driveId: activeDriveId, resumeVersionId: 'default' })
  });
  assert.equal(s1Apply1.status, 201);
  const s1AppId = s1Apply1.data.data._id || s1Apply1.data.data.id;

  const s1ApplyDup = await api('/applications', {
    method: 'POST',
    headers: s1Headers,
    body: JSON.stringify({ driveId: activeDriveId, resumeVersionId: 'default' })
  });
  record('NEG-02', 'Duplicate application rejected with HTTP 409', s1ApplyDup.status, s1ApplyDup.status === 409 ? 'PASS' : 'FAIL', 'Duplicate blocked cleanly');

  // SCENARIO 3: Another student can apply to the same role
  // Create Student 3 (eligible)
  const student3 = {
    name: `Kavita Sen ${timestamp}`,
    email: `kavita.${timestamp}@mitaoe.ac.in`,
    password: 'Password@123',
    prnNumber: `2024${String(timestamp).slice(-8)}3`,
    department: 'Computer Science and Engineering',
    admissionYear: 2022,
    currentSemester: 7,
    gender: 'FEMALE',
    phone: '9866778899'
  };
  await api('/auth/register/student', { method: 'POST', body: JSON.stringify(student3) });
  const s3Login = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'student', identifier: student3.email, password: student3.password })
  });
  const s3Headers = { Authorization: `Bearer ${s3Login.data.data.accessToken}` };
  await api('/students/me/academics', {
    method: 'PUT',
    headers: s3Headers,
    body: JSON.stringify({
      semesters: [{ semester: 1, sgpa: 8.8, creditsEarned: 20, activeBacklogs: 0 }]
    })
  });
  const s3Apply = await api('/applications', {
    method: 'POST',
    headers: s3Headers,
    body: JSON.stringify({ driveId: activeDriveId, resumeVersionId: 'default' })
  });
  record('NEG-03', 'Another independent student can apply to same drive', s3Apply.status, s3Apply.status === 201 ? 'PASS' : 'FAIL', 'Second applicant accepted');

  // SCENARIO 4: Expired drives reject applications
  const expiredApply = await api('/applications', {
    method: 'POST',
    headers: s1Headers,
    body: JSON.stringify({ driveId: expiredDriveId, resumeVersionId: 'default' })
  });
  record('NEG-04', 'Expired drive application rejected with HTTP 400', expiredApply.status, expiredApply.status === 400 ? 'PASS' : 'FAIL', 'Deadline expired check enforced');

  // SCENARIO 5: Recruiter cannot view other companies' candidates
  // Create another company and recruiter
  const otherComp = await Models.Company.create({
    name: `Other Tech Partner ${timestamp}`,
    website: 'https://other.example.com',
    industry: 'Automotive',
    description: 'Auto software',
    headquarters: 'Pune',
    registrationDate: '2026-11-24',
    primaryContactName: 'Other HR',
    primaryContactEmail: `other.hr.${timestamp}@other.example.com`,
    primaryContactPhone: '9800112233',
    verificationStatus: 'VERIFIED'
  });
  const otherRecruiterEmail = `other.recruiter.${timestamp}@other.example.com`;
  await Models.User.create({
    name: 'Other Recruiter',
    email: otherRecruiterEmail,
    normalizedEmail: otherRecruiterEmail,
    role: 'COMPANY_RECRUITER',
    companyId: String(otherComp._id),
    passwordHash: await hashPassword('recruiter123'),
    isActive: true,
    emailVerified: true
  });
  const otherRecLogin = await api('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ portal: 'company', identifier: otherRecruiterEmail, password: 'recruiter123' })
  });
  const otherRecHeaders = { Authorization: `Bearer ${otherRecLogin.data.data.accessToken}` };
  const otherCompApps = await api('/applications', { headers: otherRecHeaders });
  const hasGoogleCandidate = otherCompApps.data.data.some(a => String(a.companyId) === 'comp_01' || String(a._id) === String(s1AppId));
  record('NEG-05', 'Recruiter isolated from other companies candidates', otherCompApps.status, (!hasGoogleCandidate && otherCompApps.status === 200) ? 'PASS' : 'FAIL', 'Zero cross-company candidate leak');

  // SCENARIO 6: Department Coordinator cannot modify records
  const coordMutateDrive = await api(`/drives/${activeDriveId}/status`, {
    method: 'PATCH',
    headers: coordHeaders,
    body: JSON.stringify({ status: 'PAUSED' })
  });
  record('NEG-06', 'Dept Coord drive mutation rejected with HTTP 403', coordMutateDrive.status, coordMutateDrive.status === 403 ? 'PASS' : 'FAIL', 'Read-only role enforced server-side');

  // Issue an offer to Student 1
  const offerRes = await api('/offers', {
    method: 'POST',
    headers: recHeaders,
    body: JSON.stringify({
      applicationId: String(s1AppId),
      studentId: student1.prnNumber,
      studentName: student1.name,
      studentDepartment: student1.department,
      companyId: 'comp_01',
      companyName: 'Google India',
      driveId: String(activeDriveId),
      jobRole: 'Distributed SRE Lead',
      ctcLpa: 28.0,
      baseSalaryLpa: 20.0,
      acceptanceDeadline: '2028-12-31',
      expectedJoiningDate: '2028-07-01'
    })
  });
  assert.equal(offerRes.status, 201);
  const offerId1 = offerRes.data.data._id || offerRes.data.data.id;

  // SCENARIO 7: Student 2 cannot accept Student 1's offer
  const s2HijackOffer = await api(`/offers/${offerId1}/accept`, {
    method: 'POST',
    headers: s2Headers,
    body: JSON.stringify({ reason: 'Attempting to steal offer' })
  });
  record('NEG-07', 'Student cannot accept another students offer', s2HijackOffer.status, [400, 403, 404].includes(s2HijackOffer.status) ? 'PASS' : 'FAIL', s2HijackOffer.data?.message || 'Access blocked');

  // SCENARIO 8: Student can decline an offer
  // Create an offer to Student 3 and have Student 3 decline it
  const offerRes3 = await api('/offers', {
    method: 'POST',
    headers: recHeaders,
    body: JSON.stringify({
      applicationId: String(s3Apply.data.data._id || s3Apply.data.data.id),
      studentId: student3.prnNumber,
      studentName: student3.name,
      studentDepartment: student3.department,
      companyId: 'comp_01',
      companyName: 'Google India',
      driveId: String(activeDriveId),
      jobRole: 'Distributed SRE Lead',
      ctcLpa: 28.0,
      baseSalaryLpa: 20.0,
      acceptanceDeadline: '2028-12-31',
      expectedJoiningDate: '2028-07-01'
    })
  });
  assert.equal(offerRes3.status, 201);
  const offerId3 = offerRes3.data.data._id || offerRes3.data.data.id;

  const s3Decline = await api(`/offers/${offerId3}/decline`, {
    method: 'POST',
    headers: s3Headers,
    body: JSON.stringify({ reason: 'Pursuing higher studies.' })
  });
  const dbOffer3 = await Models.Offer.findById(offerId3);
  record('NEG-08', 'Student can decline an offer formally', s3Decline.status, (s3Decline.status === 200 && dbOffer3.status === 'DECLINED') ? 'PASS' : 'FAIL', `Offer status: ${dbOffer3.status}`);

  // SCENARIO 9: CRPC cannot confirm unaccepted offers
  // Attempt to confirm offer 3 which is DECLINED (not ACCEPTED)
  const crpcConfirmDeclined = await api(`/offers/${offerId3}/confirm`, {
    method: 'POST',
    headers: crpcHeaders
  });
  record('NEG-09', 'CRPC cannot confirm unaccepted/declined offer', crpcConfirmDeclined.status, crpcConfirmDeclined.status === 400 ? 'PASS' : 'FAIL', crpcConfirmDeclined.data?.message || 'Blocked');

  // Accept offer 1 legitimately by Student 1
  const s1Accept = await api(`/offers/${offerId1}/accept`, {
    method: 'POST',
    headers: s1Headers,
    body: JSON.stringify({ reason: 'Delighted to accept.' })
  });
  assert.equal(s1Accept.status, 200);

  // First legitimate confirmation by CRPC
  const crpcConfirm1 = await api(`/offers/${offerId1}/confirm`, {
    method: 'POST',
    headers: crpcHeaders
  });
  assert.equal(crpcConfirm1.status, 200);

  // SCENARIO 10: Duplicate placement confirmation does not duplicate records
  const crpcConfirmDup = await api(`/offers/${offerId1}/confirm`, {
    method: 'POST',
    headers: crpcHeaders
  });
  const placementRecordsCount = await Models.PlacementRecord.countDocuments({ offerId: String(offerId1) });
  record('NEG-10', 'Duplicate placement confirmation is idempotent', crpcConfirmDup.status, (placementRecordsCount === 1) ? 'PASS' : 'FAIL', `Placement records count: ${placementRecordsCount}`);

  // SCENARIO 11: Unauthenticated request returns 401
  const unauthRes = await api('/students/me');
  record('NEG-11', 'Unauthenticated request rejected with HTTP 401', unauthRes.status, unauthRes.status === 401 ? 'PASS' : 'FAIL', 'Bearer token requirement enforced');

  // SCENARIO 12: Student forbidden from admin routes (HTTP 403)
  const stuAdminAccess = await api('/coordinators', { headers: s1Headers });
  record('NEG-12', 'Student access to CRPC routes rejected with HTTP 403', stuAdminAccess.status, stuAdminAccess.status === 403 ? 'PASS' : 'FAIL', 'Role-based access control enforced');

  await disconnectTestDatabase();

  const total = results.length;
  const passed = results.filter(r => r.result === 'PASS').length;
  const failed = results.filter(r => r.result === 'FAIL').length;

  console.log('\n================================================================');
  console.log(`NEGATIVE & SECURITY SUITE: ${passed} / ${total} PASSED (${Math.round(passed / total * 100)}%)`);
  console.log('================================================================');

  const outputPath = path.join(__dirname, 'negative_security_results.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf8');

  return { total, passed, failed, results };
}

runNegativeSecurityScenarios()
  .then(s => {
    if (s.failed > 0) process.exit(1);
    process.exit(0);
  })
  .catch(err => {
    console.error('Fatal Negative Suite Failure:', err);
    process.exit(1);
  });
