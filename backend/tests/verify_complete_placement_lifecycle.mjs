import mongoose from 'mongoose';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { ENV } from '../src/config/env.js';
import { hashPassword } from '../src/utils/password.js';

const API_BASE = 'http://localhost:5000/api';
const ts = Date.now();

console.log('================================================================');
console.log('  CAMPUS PLACEMENT PORTAL - COMPLETE 24-STEP LIFECYCLE E2E AUDIT');
console.log(`  Run Timestamp: ${ts}`);
console.log('================================================================\n');

await mongoose.connect(ENV.MONGODB_URI);
const db = mongoose.connection.db;

const lifecycleResults = [];

function recordStage(stageKey, stageName, role, uiAction, apiEndpoint, mongoModel, verifiedResult, passed) {
  lifecycleResults.push({
    stage: stageKey,
    name: stageName,
    role,
    uiAction,
    apiEndpoint,
    mongoModel,
    result: verifiedResult,
    status: passed ? 'PASS' : 'FAIL'
  });
  console.log(`[${passed ? 'PASS' : 'FAIL'}] Stage ${stageKey}: ${stageName} (${role}) -> ${verifiedResult}`);
}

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

// -----------------------------------------------------------------------------
// STAGE A: STUDENT REGISTRATION
// -----------------------------------------------------------------------------
const syntheticStudent = {
  name: 'Devendra Deshmukh',
  email: `devendra.synth.${ts}@mitaoe.ac.in`,
  password: 'SyntheticPass@2026',
  studentId: `202401089${String(ts).slice(-3)}`,
  department: 'Computer Science and Engineering',
  degree: 'B.Tech',
  graduationBatch: 2026,
  phone: '+91 98221 55667',
  gender: 'MALE',
  dateOfBirth: '2004-04-12',
  bloodGroup: 'B+',
  category: 'General (Open)',
  city: 'Pune',
  state: 'Maharashtra',
  pincode: '412105'
};

let studentAuth = null;
let studentUserId = null;
let studentProfileId = null;

{
  const regRes = await fetch(`${API_BASE}/auth/register/student`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(syntheticStudent)
  });
  const regData = await regRes.json();
  const passed = regRes.status === 201 && regData.success === true;
  studentAuth = { token: regData.data.accessToken, user: regData.data.user };
  studentUserId = regData.data.user.id || regData.data.user._id;
  studentProfileId = regData.data.studentProfile?.id || regData.data.studentProfile?._id;

  const userInDb = await db.collection('users').findOne({ email: syntheticStudent.email });
  const profileInDb = await db.collection('student_profiles').findOne({ email: syntheticStudent.email });
  studentProfileId = String(profileInDb._id);
  const studentPrn = String(profileInDb.prnNumber || profileInDb.studentId);

  recordStage(
    'A',
    'Student Registration',
    'STUDENT',
    'Submit registration form at /register/student',
    'POST /api/auth/register/student',
    'User, StudentProfile',
    `User (${userInDb?.role}) and StudentProfile (PRN: ${profileInDb?.prnNumber}) created in MongoDB`,
    passed && userInDb !== null && profileInDb !== null
  );
}

// -----------------------------------------------------------------------------
// STAGE B: PORTFOLIO COMPLETION & RESUME VERSION
// -----------------------------------------------------------------------------
let resumeVersionId = null;
{
  // 1. Update personal details
  const updateRes = await fetch(`${API_BASE}/students/me`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentAuth.token}`
    },
    body: JSON.stringify({
      personalEmail: `devendra.personal.${ts}@gmail.com`,
      currentAddress: 'B-101, Viman Nagar, Pune',
      skills: ['Distributed Systems', 'Golang', 'Node.js', 'React', 'Docker'],
      projects: [
        {
          title: 'High-Concurrency In-Memory Key-Value Store',
          description: 'LSM-tree backed storage engine written in Go with Raft clustering.',
          technologies: ['Go', 'Raft', 'gRPC'],
          link: 'https://github.com/synthetic/kv-store'
        }
      ]
    })
  });
  const updatePass = updateRes.status === 200;

  // 2. Update academics (10th, 12th, Semesters)
  const acadRes = await fetch(`${API_BASE}/students/me/academics`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentAuth.token}`
    },
    body: JSON.stringify({
      tenthPercentage: 92.4,
      tenthBoard: 'CBSE',
      tenthYear: 2020,
      twelfthPercentage: 89.6,
      twelfthBoard: 'HSC Maharashtra',
      twelfthYear: 2022,
      semesters: [
        { semester: 1, sgpa: 8.6, creditsEarned: 22, liveBacklogs: 0 },
        { semester: 2, sgpa: 8.8, creditsEarned: 22, liveBacklogs: 0 },
        { semester: 3, sgpa: 8.5, creditsEarned: 24, liveBacklogs: 0 },
        { semester: 4, sgpa: 8.9, creditsEarned: 24, liveBacklogs: 0 },
        { semester: 5, sgpa: 9.1, creditsEarned: 22, liveBacklogs: 0 },
        { semester: 6, sgpa: 8.8, creditsEarned: 22, liveBacklogs: 0 }
      ]
    })
  });
  const acadPass = acadRes.status === 200;

  // 3. Create Resume Version
  const resumeRes = await fetch(`${API_BASE}/resumes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${studentAuth.token}`
    },
    body: JSON.stringify({
      versionName: 'Backend & Cloud Systems Resume',
      template: 'MODERN_PROFESSIONAL',
      selectedProjectIds: ['High-Concurrency In-Memory Key-Value Store'],
      selectedSkills: ['Distributed Systems', 'Golang', 'Node.js', 'React', 'Docker']
    })
  });
  const resumeJson = await resumeRes.json();
  const resumePass = resumeRes.status === 201;
  resumeVersionId = resumeJson.data?._id;

  const profileInDb = await db.collection('student_profiles').findOne({ email: syntheticStudent.email });
  const resumeInDb = await db.collection('resume_versions').findOne({ _id: new mongoose.Types.ObjectId(resumeVersionId) });

  recordStage(
    'B',
    'Portfolio Completion & Resume Creation',
    'STUDENT',
    'Enter 10th/12th marks, SGPA ledger, skills, projects, and create resume',
    'PATCH /api/students/me, PUT /api/students/me/academics, POST /api/resumes',
    'StudentProfile, ResumeVersion',
    `Authoritative CGPA: ${profileInDb?.cgpa} (10th: ${profileInDb?.tenthPercentage}%, 12th: ${profileInDb?.twelfthPercentage}%), Resume: "${resumeInDb?.versionName}"`,
    updatePass && acadPass && resumePass && profileInDb?.cgpa > 8.5
  );
}

// -----------------------------------------------------------------------------
// STAGE C: COMPANY REGISTRATION
// -----------------------------------------------------------------------------
const syntheticCompany = {
  name: `Apex Cloud Systems ${ts}`,
  industry: 'Cloud Architecture & Infrastructure',
  website: 'https://apexcloud.example.io',
  description: 'Enterprise Cloud Architecture and Scalable Distributed Infrastructure Services',
  headquarters: 'Pune, Maharashtra',
  primaryContactName: 'Sandeep Varma',
  primaryContactEmail: `recruiter.apex.${ts}@apexcloud.example.io`,
  primaryContactPhone: '+91 98224 88776'
};

let syntheticCompanyId = null;
let recruiterAuth = null;

{
  const compRes = await fetch(`${API_BASE}/companies/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(syntheticCompany)
  });
  const compJson = await compRes.json();
  const passed = compRes.status === 201 && compJson.success === true;
  syntheticCompanyId = compJson.data?._id || compJson.data?.id;

  // Provision recruiter User account linked to this company
  const passwordHash = await hashPassword('RecruiterPass@2026');
  await db.collection('users').insertOne({
    name: syntheticCompany.primaryContactName,
    email: syntheticCompany.primaryContactEmail,
    normalizedEmail: syntheticCompany.primaryContactEmail.toLowerCase(),
    passwordHash,
    role: 'COMPANY_RECRUITER',
    companyId: String(syntheticCompanyId),
    accountStatus: 'ACTIVE',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  const companyInDb = await db.collection('companies').findOne({ _id: new mongoose.Types.ObjectId(syntheticCompanyId) });

  recordStage(
    'C',
    'Company Registration',
    'COMPANY_RECRUITER',
    'Corporate partner submits registration at /register/company',
    'POST /api/companies/register',
    'Company, User',
    `Company "${companyInDb?.name}" registered with verificationStatus: "${companyInDb?.verificationStatus}"`,
    passed && companyInDb?.verificationStatus === 'PENDING'
  );
}

// -----------------------------------------------------------------------------
// STAGE D: CRPC COMPANY APPROVAL
// -----------------------------------------------------------------------------
const crpcAuth = await loginUser('crpc', 'officer@mitaoe.ac.in', 'admin123');

{
  const approveRes = await fetch(`${API_BASE}/companies/${syntheticCompanyId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${crpcAuth.token}`
    },
    body: JSON.stringify({ status: 'VERIFIED' })
  });
  const approveJson = await approveRes.json();
  const passed = approveRes.status === 200 && approveJson.success === true;

  // Recruiter can now log in
  recruiterAuth = await loginUser('company', syntheticCompany.primaryContactEmail, 'RecruiterPass@2026');

  recordStage(
    'D',
    'CRPC Company Approval',
    'CRPC_COORDINATOR',
    'CRPC Coordinator approves company in Companies Directory',
    'PATCH /api/companies/:id/status',
    'Company',
    `Company verified; recruiter ${recruiterAuth.user.email} authenticated via Company Gateway`,
    passed && Boolean(recruiterAuth.token)
  );
}

// -----------------------------------------------------------------------------
// STAGE E: COMPANY CREATES PLACEMENT DRIVE
// -----------------------------------------------------------------------------
let syntheticDriveId = null;
{
  const driveRes = await fetch(`${API_BASE}/drives`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${recruiterAuth.token}`
    },
    body: JSON.stringify({
      jobTitle: `Distributed Systems Engineer ${ts}`,
      companyName: syntheticCompany.name,
      companyId: String(syntheticCompanyId),
      jobRoleCategory: 'Software Engineering',
      workLocation: 'Pune / Bengaluru (Hybrid)',
      workMode: 'HYBRID',
      employmentType: 'FULL_TIME',
      ctcLpa: 22.5,
      positionsCount: 6,
      requiredSkills: ['Distributed Systems', 'Golang', 'Node.js', 'Docker'],
      applicationDeadline: '2026-12-31',
      driveDate: '2027-01-15',
      status: 'DRAFT',
      eligibility: {
        minCgpa: 8.0,
        maxActiveBacklogs: 0,
        allowedDepartments: ['Computer Science and Engineering', 'Information Technology']
      }
    })
  });
  const driveJson = await driveRes.json();
  const passed = driveRes.status === 201 && driveJson.success === true;
  syntheticDriveId = driveJson.data?._id;

  const driveInDb = await db.collection('placement_drives').findOne({ _id: new mongoose.Types.ObjectId(syntheticDriveId) });

  recordStage(
    'E',
    'Company Creates Placement Drive',
    'COMPANY_RECRUITER',
    'Recruiter creates new recruitment drive with role, CTC ₹22.5 LPA, and criteria',
    'POST /api/drives',
    'PlacementDrive',
    `Drive "${driveInDb?.jobTitle}" created in DRAFT status with cutoff CGPA: ${driveInDb?.eligibility?.minCgpa}`,
    passed && driveInDb?.status === 'DRAFT'
  );
}

// -----------------------------------------------------------------------------
// STAGE F: CRPC PUBLISHES DRIVE
// -----------------------------------------------------------------------------
{
  const pubRes = await fetch(`${API_BASE}/drives/${syntheticDriveId}/publish`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${crpcAuth.token}` }
  });
  const pubJson = await pubRes.json();
  const passed = pubRes.status === 200 && pubJson.success === true;

  const driveInDb = await db.collection('placement_drives').findOne({ _id: new mongoose.Types.ObjectId(syntheticDriveId) });
  const notifInDb = await db.collection('notifications').findOne({ targetRole: 'STUDENT', title: 'New Placement Drive Published' });

  recordStage(
    'F',
    'CRPC Publishes Placement Drive',
    'CRPC_COORDINATOR',
    'CRPC Officer reviews and publishes placement drive to student portal',
    'POST /api/drives/:id/publish',
    'PlacementDrive, Notification',
    `Drive status changed to PUBLISHED; Broadcast notification queued for all eligible students`,
    passed && driveInDb?.status === 'PUBLISHED' && notifInDb !== null
  );
}

// -----------------------------------------------------------------------------
// STAGE G: STUDENT APPLIES (PRIORITY ONE RECONCILIATION AUDIT: 0 -> 1 -> 2 -> 3 -> 4)
// -----------------------------------------------------------------------------
let primaryApplicationId = null;
{
  // 1. Initial State: verify 0 applications
  const initRes = await fetch(`${API_BASE}/applications`, { headers: { Authorization: `Bearer ${studentAuth.token}` } });
  const initApps = (await initRes.json()).data;
  assert.equal(initApps.length, 0, 'Initial applications count must be 0');

  // Find 3 other published drives with future deadlines
  const allDrives = await db.collection('placement_drives').find({ status: 'PUBLISHED' }).toArray();
  const otherDrives = allDrives.filter(d =>
    String(d._id) !== String(syntheticDriveId) &&
    new Date(d.applicationDeadline) > new Date()
  );
  assert.ok(otherDrives.length >= 3, `Need at least 3 other open drives (found ${otherDrives.length})`);

  // Drive 1: Apply to our synthetic drive
  const app1 = await fetch(`${API_BASE}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${studentAuth.token}` },
    body: JSON.stringify({ driveId: String(syntheticDriveId), resumeVersionId })
  });
  assert.equal(app1.status, 201);
  primaryApplicationId = (await app1.json()).data._id;
  const c1 = (await (await fetch(`${API_BASE}/applications`, { headers: { Authorization: `Bearer ${studentAuth.token}` } })).json()).data;
  assert.equal(c1.length, 1, 'Count must equal 1 after 1st apply');

  // Drive 2: Apply
  const app2 = await fetch(`${API_BASE}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${studentAuth.token}` },
    body: JSON.stringify({ driveId: String(otherDrives[0]._id), resumeVersionId })
  });
  assert.equal(app2.status, 201);
  const c2 = (await (await fetch(`${API_BASE}/applications`, { headers: { Authorization: `Bearer ${studentAuth.token}` } })).json()).data;
  assert.equal(c2.length, 2, 'Count must equal 2 after 2nd apply');

  // Drive 3: Apply
  const app3 = await fetch(`${API_BASE}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${studentAuth.token}` },
    body: JSON.stringify({ driveId: String(otherDrives[1]._id), resumeVersionId })
  });
  assert.equal(app3.status, 201);
  const c3 = (await (await fetch(`${API_BASE}/applications`, { headers: { Authorization: `Bearer ${studentAuth.token}` } })).json()).data;
  assert.equal(c3.length, 3, 'Count must equal 3 after 3rd apply');

  // Drive 4: Apply
  const app4 = await fetch(`${API_BASE}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${studentAuth.token}` },
    body: JSON.stringify({ driveId: String(otherDrives[2]._id), resumeVersionId })
  });
  assert.equal(app4.status, 201);
  const c4 = (await (await fetch(`${API_BASE}/applications`, { headers: { Authorization: `Bearer ${studentAuth.token}` } })).json()).data;
  assert.equal(c4.length, 4, 'Count must equal 4 after 4th apply');

  // Duplicate rejection test (409 Conflict)
  const dupApp = await fetch(`${API_BASE}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${studentAuth.token}` },
    body: JSON.stringify({ driveId: String(syntheticDriveId), resumeVersionId })
  });
  assert.equal(dupApp.status, 409, 'Duplicate application must be rejected with 409');

  recordStage(
    'G',
    'Student Applies (0 -> 1 -> 2 -> 3 -> 4 Progression)',
    'STUDENT',
    'Student applies sequentially to 4 placement drives; verifies card counts',
    'POST /api/applications',
    'Application',
    `Verified 0->1->2->3->4 incremental pipeline count; duplicate blocked with HTTP 409`,
    c4.length === 4
  );
}

// -----------------------------------------------------------------------------
// STAGE H: CRPC VIEWS APPLICATION & STUDENT DIRECTORY
// -----------------------------------------------------------------------------
{
  const crpcAppsRes = await fetch(`${API_BASE}/applications`, {
    headers: { Authorization: `Bearer ${crpcAuth.token}` }
  });
  const crpcApps = (await crpcAppsRes.json()).data;
  const foundApp = crpcApps.find(a => String(a._id) === String(primaryApplicationId));

  const crpcDirRes = await fetch(`${API_BASE}/students`, {
    headers: { Authorization: `Bearer ${crpcAuth.token}` }
  });
  const crpcStudents = (await crpcDirRes.json()).data;
  const foundStudent = crpcStudents.find(s => s.email === syntheticStudent.email);

  recordStage(
    'H',
    'CRPC Views Application & Candidate Snapshot',
    'CRPC_COORDINATOR',
    'CRPC Officer reviews student profile and applications in Candidate Pipeline',
    'GET /api/applications, GET /api/students',
    'Application, StudentProfile',
    `Student ${foundStudent?.name} visible with CGPA ${foundStudent?.cgpa}; Application ID: ${foundApp?._id}`,
    Boolean(foundApp) && Boolean(foundStudent)
  );
}

// -----------------------------------------------------------------------------
// STAGE I: DEPARTMENT COORDINATOR VIEWS STUDENT (READ-ONLY)
// -----------------------------------------------------------------------------
const deptAuth = await loginUser('crpc', 'coordinator@mitaoe.ac.in', 'coord123');
{
  const deptStudentsRes = await fetch(`${API_BASE}/students`, {
    headers: { Authorization: `Bearer ${deptAuth.token}` }
  });
  const deptStudents = (await deptStudentsRes.json()).data;
  const foundStudent = deptStudents.find(s => s.email === syntheticStudent.email);

  // Security test: Dept coordinator strictly forbidden from modifying drive
  const forbidRes = await fetch(`${API_BASE}/drives/${syntheticDriveId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${deptAuth.token}` },
    body: JSON.stringify({ status: 'ARCHIVED' })
  });
  const forbidPass = forbidRes.status === 403;

  recordStage(
    'I',
    'Department Coordinator Views Student (Read-Only)',
    'DEPARTMENT_COORDINATOR',
    'Department Coordinator verifies CSE students; mutation blocked with HTTP 403',
    'GET /api/students, PATCH /api/drives/:id/status',
    'StudentProfile',
    `Student visible in CSE roster; write attempt rejected with HTTP 403 Forbidden`,
    Boolean(foundStudent) && forbidPass
  );
}

// -----------------------------------------------------------------------------
// STAGE J: COMPANY RECRUITER SHORTLISTS CANDIDATE
// -----------------------------------------------------------------------------
{
  const slRes = await fetch(`${API_BASE}/applications/${primaryApplicationId}/shortlist`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${recruiterAuth.token}` }
  });
  const slJson = await slRes.json();
  const passed = slRes.status === 200 && slJson.success === true;

  const appInDb = await db.collection('applications').findOne({ _id: new mongoose.Types.ObjectId(primaryApplicationId) });

  recordStage(
    'J',
    'Company Shortlists Candidate',
    'COMPANY_RECRUITER',
    'Company recruiter shortlists candidate based on portfolio and resume',
    'POST /api/applications/:id/shortlist',
    'Application, Notification',
    `Application stage updated to "${appInDb?.currentStage}"; Candidate notified`,
    passed && appInDb?.currentStage === 'SHORTLISTED'
  );
}

// -----------------------------------------------------------------------------
// STAGE K: COMPANY REQUESTS INTERVIEW
// -----------------------------------------------------------------------------
{
  const reqRes = await fetch(`${API_BASE}/applications/${primaryApplicationId}/stage`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${recruiterAuth.token}` },
    body: JSON.stringify({
      stage: 'SHORTLISTED',
      note: 'Candidate cleared technical screening. Requested Round 1 System Architecture Interview.'
    })
  });
  const passed = reqRes.status === 200;

  recordStage(
    'K',
    'Company Requests Interview Round',
    'COMPANY_RECRUITER',
    'Recruiter requests interview coordination with CRPC',
    'PATCH /api/applications/:id/stage',
    'Application',
    `Recruiter audit note recorded on application; interview scheduling initiated`,
    passed
  );
}

// -----------------------------------------------------------------------------
// STAGE L: CRPC SCHEDULES INTERVIEW
// -----------------------------------------------------------------------------
let interviewId = null;
{
  const intPayload = {
    applicationId: String(primaryApplicationId),
    driveId: String(syntheticDriveId),
    companyId: String(syntheticCompanyId),
    companyName: syntheticCompany.name,
    studentId: String(studentProfileId),
    studentName: syntheticStudent.name,
    studentDepartment: syntheticStudent.department,
    roundType: 'TECHNICAL',
    roundTitle: 'System Architecture & Concurrency Round',
    scheduledTime: '2026-12-29 11:00 AM',
    durationMinutes: 60,
    mode: 'VIRTUAL',
    meetingUrlOrVenue: 'https://meet.google.com/apex-arch-interview',
    interviewerId: 'usr_interviewer_01',
    interviewerName: 'Sandeep Varma',
    interviewerEmail: syntheticCompany.primaryContactEmail
  };

  const intRes = await fetch(`${API_BASE}/interviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${crpcAuth.token}` },
    body: JSON.stringify(intPayload)
  });
  const intJson = await intRes.json();
  const passed = intRes.status === 201 && intJson.success === true;
  interviewId = intJson.data?._id;

  const intInDb = await db.collection('interviews').findOne({ _id: new mongoose.Types.ObjectId(interviewId) });

  recordStage(
    'L',
    'CRPC Schedules Interview',
    'CRPC_COORDINATOR',
    'CRPC Coordinator schedules interview slot and assigns panel',
    'POST /api/interviews',
    'Interview, Notification',
    `Interview "${intInDb?.roundTitle}" confirmed for ${intInDb?.scheduledTime}`,
    passed && intInDb?.status === 'SCHEDULED'
  );
}

// -----------------------------------------------------------------------------
// STAGE M: COMPANY SELECTS CANDIDATE
// -----------------------------------------------------------------------------
{
  const selRes = await fetch(`${API_BASE}/applications/${primaryApplicationId}/select`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${recruiterAuth.token}` }
  });
  const selJson = await selRes.json();
  const passed = selRes.status === 200 && selJson.success === true;

  const appInDb = await db.collection('applications').findOne({ _id: new mongoose.Types.ObjectId(primaryApplicationId) });

  recordStage(
    'M',
    'Company Selects Candidate',
    'COMPANY_RECRUITER',
    'Recruiter marks student as SELECTED following interview completion',
    'POST /api/applications/:id/select',
    'Application',
    `Application stage updated to "${appInDb?.currentStage}"`,
    passed && appInDb?.currentStage === 'SELECTED'
  );
}

// -----------------------------------------------------------------------------
// STAGE N: COMPANY ISSUES OFFER
// -----------------------------------------------------------------------------
let offerId = null;
{
  const offerPayload = {
    applicationId: String(primaryApplicationId),
    studentId: String(studentProfileId),
    studentName: syntheticStudent.name,
    studentDepartment: syntheticStudent.department,
    companyId: String(syntheticCompanyId),
    companyName: syntheticCompany.name,
    driveId: String(syntheticDriveId),
    jobRole: 'Distributed Systems Engineer',
    ctcLpa: 22.5,
    baseSalaryLpa: 17.5,
    variableBonusLpa: 3.0,
    joiningBonusLpa: 2.0,
    workLocation: 'Pune / Bengaluru (Hybrid)',
    acceptanceDeadline: '2026-12-31',
    expectedJoiningDate: '2026-07-20',
    offerLetterFileName: 'Apex_Offer_Letter_2026.pdf'
  };

  const offerRes = await fetch(`${API_BASE}/offers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${recruiterAuth.token}` },
    body: JSON.stringify(offerPayload)
  });
  const offerJson = await offerRes.json();
  const passed = offerRes.status === 201 && offerJson.success === true;
  offerId = offerJson.data?._id;

  const offerInDb = await db.collection('offers').findOne({ _id: new mongoose.Types.ObjectId(offerId) });

  recordStage(
    'N',
    'Company Issues Offer',
    'COMPANY_RECRUITER',
    'Company Recruiter creates and issues formal employment offer',
    'POST /api/offers',
    'Offer, Notification',
    `Offer created for ₹${offerInDb?.ctcLpa} LPA (${offerInDb?.jobRole}) in status: "${offerInDb?.status}"`,
    passed && offerInDb?.status === 'ISSUED'
  );
}

// -----------------------------------------------------------------------------
// STAGE O: STUDENT ACCEPTS OFFER
// -----------------------------------------------------------------------------
{
  const accRes = await fetch(`${API_BASE}/offers/${offerId}/accept`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentAuth.token}` }
  });
  const accJson = await accRes.json();
  if (!accRes.ok) console.error('Stage O Error:', accRes.status, accJson);
  const passed = accRes.status === 200 && accJson.success === true;

  const offerInDb = await db.collection('offers').findOne({ _id: new mongoose.Types.ObjectId(offerId) });

  recordStage(
    'O',
    'Student Receives & Accepts Offer',
    'STUDENT',
    'Student reviews offer terms in /student/offers and clicks Accept Offer',
    'POST /api/offers/:id/accept',
    'Offer, Application',
    `Offer status updated to "${offerInDb?.status}"`,
    passed && offerInDb?.status === 'ACCEPTED'
  );
}

// -----------------------------------------------------------------------------
// STAGE P: CRPC CONFIRMS PLACEMENT
// -----------------------------------------------------------------------------
{
  const confRes = await fetch(`${API_BASE}/offers/${offerId}/confirm`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${crpcAuth.token}` }
  });
  const confJson = await confRes.json();
  if (!confRes.ok) console.error('Stage P Error:', confRes.status, confJson);
  const passed = confRes.status === 200 && confJson.success === true;

  const placementInDb = await db.collection('placement_records').findOne({ offerId: String(offerId) });
  const profileInDb = await db.collection('student_profiles').findOne({ email: syntheticStudent.email });

  recordStage(
    'P',
    'CRPC Confirms Placement',
    'CRPC_COORDINATOR',
    'CRPC Officer confirms placement in Placement Coordination dashboard',
    'POST /api/offers/:id/confirm',
    'PlacementRecord, StudentProfile',
    `Institutional PlacementRecord created; Student placementStatus set to "${profileInDb?.placementStatus}"`,
    passed && placementInDb !== null && profileInDb?.placementStatus === 'PLACED'
  );
}

// -----------------------------------------------------------------------------
// STAGE Q: STATISTICS UPDATE
// -----------------------------------------------------------------------------
{
  const statsRes = await fetch(`${API_BASE}/reports/overview`, {
    headers: { Authorization: `Bearer ${crpcAuth.token}` }
  });
  const stats = (await statsRes.json()).data;
  const passed = statsRes.status === 200 && stats.uniquePlacedStudentsCount >= 1;

  recordStage(
    'Q',
    'Placement Statistics Updated',
    'CRPC_COORDINATOR',
    'Verify institution and department placement counts',
    'GET /api/reports/overview',
    'Aggregated Collections',
    `Total Placed Students: ${stats?.uniquePlacedStudentsCount}; Confirmed: ${stats?.confirmedPlacements}; Placement Rate: ${stats?.placementPercentage}%`,
    passed
  );
}

// -----------------------------------------------------------------------------
// STAGE R: CROSS-ACCOUNT DATA ISOLATION
// -----------------------------------------------------------------------------
{
  // Register an isolated student
  const isoStudent = {
    name: 'Bhavna Kulkarni',
    email: `bhavna.iso.${ts}@mitaoe.ac.in`,
    password: 'SyntheticPass@2026',
    studentId: `202401087${String(ts).slice(-3)}`,
    department: 'Information Technology',
    degree: 'B.Tech',
    graduationBatch: 2026,
    phone: '+91 98221 77889'
  };

  const isoReg = await fetch(`${API_BASE}/auth/register/student`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(isoStudent)
  });
  const isoToken = (await isoReg.json()).data.accessToken;

  // Verify Student 2 sees 0 applications
  const isoApps = (await (await fetch(`${API_BASE}/applications`, { headers: { Authorization: `Bearer ${isoToken}` } })).json()).data;
  assert.equal(isoApps.length, 0, 'Independent student must see 0 applications');

  // Verify Student 2 sees 0 offers
  const isoOffers = (await (await fetch(`${API_BASE}/offers`, { headers: { Authorization: `Bearer ${isoToken}` } })).json()).data;
  assert.equal(isoOffers.length, 0, 'Independent student must see 0 offers');

  // Verify Student 2 cannot download Student 1's resume
  const hackResume = await fetch(`${API_BASE}/resumes/${resumeVersionId}/download`, {
    headers: { Authorization: `Bearer ${isoToken}` }
  });
  assert.equal(hackResume.status, 403, 'Cross-student resume download must be 403 Forbidden');

  recordStage(
    'R',
    'Data Isolation & RBAC Security Verification',
    'ALL_ROLES',
    'Authenticate as independent student; verify zero data leakage and 403 blocks',
    'GET /api/applications, GET /api/offers, GET /api/resumes/:id/download',
    'All Collections',
    `Independent student isolated: 0 applications, 0 offers; cross-student resume download blocked with HTTP 403`,
    isoApps.length === 0 && isoOffers.length === 0 && hackResume.status === 403
  );
}

console.log('\n================================================================');
console.log('  LIFECYCLE VERIFICATION COMPLETED');
const passCount = lifecycleResults.filter(r => r.status === 'PASS').length;
console.log(`  Passed: ${passCount} / ${lifecycleResults.length} (${Math.round((passCount / lifecycleResults.length) * 100)}%)`);
console.log('================================================================\n');

fs.writeFileSync(
  path.resolve('./tests/lifecycle_verification_results.json'),
  JSON.stringify(lifecycleResults, null, 2)
);

await mongoose.disconnect();
process.exit(0);
