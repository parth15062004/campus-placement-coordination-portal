import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { User } from '../src/models/User.js';
import { StudentProfile } from '../src/models/StudentProfile.js';
import { ResumeVersion } from '../src/models/ResumeVersion.js';
import { ENV } from '../src/config/env.js';

const API_BASE = 'http://localhost:5000/api';

describe('Registration, Session Identity & Multi-Account Isolation Test Suite', () => {
  const timestamp = Date.now();
  const studentAData = {
    name: 'Abhay Gaikwad',
    email: `abhay.gaikwad.${timestamp}@mitaoe.ac.in`,
    password: 'AbhaySecurePassword@2026',
    studentId: `PRNABHAY${timestamp}`,
    department: 'Computer Science and Engineering',
    degree: 'B.Tech',
    graduationBatch: 2026,
    phone: '+91 98220 55441',
    gender: 'MALE',
    dateOfBirth: '2004-03-21',
    bloodGroup: 'B+',
    category: 'General (Open)',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '412105'
  };

  const studentBData = {
    name: 'Bhavna Kulkarni',
    email: `bhavna.kulkarni.${timestamp}@mitaoe.ac.in`,
    password: 'BhavnaPassword@2026',
    studentId: `PRNBHAVNA${timestamp}`,
    department: 'Information Technology',
    degree: 'B.Tech',
    graduationBatch: 2026,
    phone: '+91 98220 77882'
  };

  let tokenA = null;
  let refreshCookieA = null;
  let userAId = null;
  let profileAId = null;

  let tokenB = null;
  let userBId = null;

  let crpcToken = null;
  let resumeVersionAId = null;

  before(async () => {
    // Ensure mongoose connection to verify direct MongoDB collections
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(ENV.MONGODB_URI);
    }
  });

  after(async () => {
    // Clean up created synthetic test records
    try {
      if (userAId) await User.findByIdAndDelete(userAId);
      if (profileAId) await StudentProfile.findByIdAndDelete(profileAId);
      if (userBId) await User.findByIdAndDelete(userBId);
      if (studentBData.studentId) await StudentProfile.deleteOne({ prnNumber: studentBData.studentId });
      if (resumeVersionAId) await ResumeVersion.findByIdAndDelete(resumeVersionAId);
    } catch (e) {
      // Ignore cleanup error
    } finally {
      await mongoose.disconnect();
    }
  });

  // TEST A: New student registration creates User + StudentProfile in MongoDB
  test('Test A: New student registration persists User + StudentProfile with Argon2id hash', async () => {
    const res = await fetch(`${API_BASE}/auth/register/student`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentAData)
    });

    const json = await res.json();
    assert.equal(res.status, 201, `Expected HTTP 201 Created but got ${res.status}: ${JSON.stringify(json)}`);
    assert.equal(json.success, true);
    assert.ok(json.data.accessToken, 'Access token must be returned');
    assert.equal(json.data.user.name, 'Abhay Gaikwad');
    assert.equal(json.data.user.email, studentAData.email.toLowerCase());
    assert.equal(json.data.user.role, 'STUDENT');

    tokenA = json.data.accessToken;
    userAId = json.data.user._id || json.data.user.id;

    // Capture refresh token cookie if present
    const rawCookies = res.headers.get('set-cookie');
    if (rawCookies) {
      const match = rawCookies.match(/refreshToken=([^;]+)/);
      if (match) refreshCookieA = match[1];
    }

    // Direct MongoDB verification
    const dbUser = await User.findOne({ normalizedEmail: studentAData.email.toLowerCase() }).select('+passwordHash');
    assert.ok(dbUser, 'User document must exist in MongoDB');
    assert.equal(dbUser.role, 'STUDENT');
    assert.equal(dbUser.accountStatus, 'ACTIVE');
    assert.ok(dbUser.passwordHash.startsWith('$argon2id$'), 'Password must be hashed with Argon2id');

    const dbProfile = await StudentProfile.findOne({ prnNumber: studentAData.studentId });
    assert.ok(dbProfile, 'StudentProfile document must exist in MongoDB');
    assert.equal(String(dbProfile.userId), String(dbUser._id), 'Profile must reference User _id');
    assert.equal(String(dbUser.studentProfileId), String(dbProfile._id), 'User must reference Profile _id');
    assert.equal(dbProfile.department, studentAData.department);
    assert.equal(dbProfile.cgpa, 0); // Academic marks not mandatory at registration

    profileAId = dbProfile._id;
  });

  // TEST B: Login identity strictly resolves the registered student
  test('Test B: Login identity authenticates registered student with correct JWT claims', async () => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'student',
        identifier: studentAData.email,
        password: studentAData.password
      })
    });

    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.success, true);
    assert.equal(json.data.user.name, 'Abhay Gaikwad');
    assert.equal(json.data.user.email, studentAData.email.toLowerCase());
    assert.notEqual(json.data.user.name, 'Aarav Sharma', 'Must not fall back to Aarav Sharma');

    const token = json.data.accessToken;
    tokenA = token;

    // Decode JWT payload
    const decoded = jwt.decode(token);
    assert.equal(decoded.sub, String(userAId), 'JWT subject must match user _id');
    assert.equal(decoded.role, 'STUDENT');

    // Verify GET /api/auth/me
    const meRes = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const meJson = await meRes.json();
    assert.equal(meRes.status, 200);
    const resolvedUser = meJson.data.user || meJson.data;
    assert.equal(resolvedUser.name, 'Abhay Gaikwad');
    assert.equal(resolvedUser.email, studentAData.email.toLowerCase());

    // Verify GET /api/students/me
    const profRes = await fetch(`${API_BASE}/students/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const profJson = await profRes.json();
    assert.equal(profRes.status, 200);
    assert.equal(profJson.data.name, 'Abhay Gaikwad');
    assert.equal(profJson.data.prnNumber, studentAData.studentId);
    assert.notEqual(profJson.data.name, 'Aarav Sharma');
  });

  // TEST C: Invalid login returns 401 without mock fallback
  test('Test C: Invalid credentials reject with HTTP 401 without mock fallback', async () => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'student',
        identifier: `unregistered.ghost.${timestamp}@mitaoe.ac.in`,
        password: 'RandomFakePassword123'
      })
    });

    const json = await res.json();
    assert.equal(res.status, 401);
    assert.equal(json.success, false);
    assert.ok(json.message.includes('Invalid credentials') || json.message.includes('Access denied'));
  });

  // TEST D: Portfolio updates for student persist in MongoDB
  test('Test D: Portfolio updates for registered student persist in MongoDB', async () => {
    const updatePayload = {
      personalEmail: `abhay.personal.${timestamp}@gmail.com`,
      skills: ['Go', 'Docker', 'Kubernetes', 'React.js'],
      semesters: [
        { semester: 1, sgpa: 8.8, creditsEarned: 22, liveBacklogs: 0, closedBacklogs: 0 },
        { semester: 2, sgpa: 9.0, creditsEarned: 22, liveBacklogs: 0, closedBacklogs: 0 }
      ]
    };

    const patchRes = await fetch(`${API_BASE}/students/me`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`
      },
      body: JSON.stringify(updatePayload)
    });

    const patchJson = await patchRes.json();
    assert.equal(patchRes.status, 200);
    assert.equal(patchJson.success, true);

    // Verify through GET /api/students/me
    const getRes = await fetch(`${API_BASE}/students/me`, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    const getJson = await getRes.json();
    assert.equal(getRes.status, 200);
    assert.deepEqual(getJson.data.skills, ['Go', 'Docker', 'Kubernetes', 'React.js']);
    assert.equal(getJson.data.personalEmail, updatePayload.personalEmail);
    assert.equal(getJson.data.cgpa, 8.9); // (8.8 * 22 + 9.0 * 22) / 44 = 8.9
  });

  // TEST E: Cross-account isolation between Student A and Student B
  test('Test E: Cross-account isolation preserves independent data between students', async () => {
    // Register Student B
    const regBRes = await fetch(`${API_BASE}/auth/register/student`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(studentBData)
    });
    const regBJson = await regBRes.json();
    assert.equal(regBRes.status, 201);
    tokenB = regBJson.data.accessToken;
    userBId = regBJson.data.user._id || regBJson.data.user.id;

    // Verify Student B profile is completely independent
    const profBRes = await fetch(`${API_BASE}/students/me`, {
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    const profBJson = await profBRes.json();
    assert.equal(profBJson.data.name, 'Bhavna Kulkarni');
    assert.equal(profBJson.data.prnNumber, studentBData.studentId);
    assert.equal(profBJson.data.department, 'Information Technology');

    // Verify Student A profile remains unchanged
    const profARes = await fetch(`${API_BASE}/students/me`, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    const profAJson = await profARes.json();
    assert.equal(profAJson.data.name, 'Abhay Gaikwad');
    assert.equal(profAJson.data.department, 'Computer Science and Engineering');
  });

  // TEST F: CRPC directory lists newly registered students
  test('Test F: CRPC coordinator directory query lists newly registered students from MongoDB', async () => {
    // Authenticate as CRPC
    const loginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'crpc',
        identifier: 'officer@mitaoe.ac.in',
        password: 'admin123'
      })
    });
    const loginJson = await loginRes.json();
    assert.equal(loginRes.status, 200);
    crpcToken = loginJson.data.accessToken;

    // Query CRPC students directory
    const listRes = await fetch(`${API_BASE}/students`, {
      headers: { Authorization: `Bearer ${crpcToken}` }
    });
    const listJson = await listRes.json();
    assert.equal(listRes.status, 200);
    assert.ok(Array.isArray(listJson.data));

    const foundAbhay = listJson.data.find(s => s.prnNumber === studentAData.studentId || s.email === studentAData.email.toLowerCase());
    assert.ok(foundAbhay, 'Abhay Gaikwad must appear in the CRPC student directory');
    assert.equal(foundAbhay.name, 'Abhay Gaikwad');
    assert.equal(foundAbhay.department, 'Computer Science and Engineering');

    const foundBhavna = listJson.data.find(s => s.prnNumber === studentBData.studentId || s.email === studentBData.email.toLowerCase());
    assert.ok(foundBhavna, 'Bhavna Kulkarni must appear in the CRPC student directory');
  });

  // TEST G: Resume ownership and permission enforcement
  test('Test G: Resume version creation and strict student ownership checks', async () => {
    // Create resume version as Student A
    const createRes = await fetch(`${API_BASE}/resumes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`
      },
      body: JSON.stringify({
        versionName: 'Abhay_SDE_Resume.pdf',
        targetRole: 'Software Development Engineer',
        selectedProjectIds: []
      })
    });

    const createJson = await createRes.json();
    assert.equal(createRes.status, 201);
    resumeVersionAId = createJson.data._id || createJson.data.id;

    // Student A can download own resume
    const downloadARes = await fetch(`${API_BASE}/resumes/${resumeVersionAId}/download`, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    assert.equal(downloadARes.status, 200);
    assert.equal(downloadARes.headers.get('content-type'), 'application/pdf');

    // Student B attempts to download Student A's resume -> 403 Forbidden
    const downloadBRes = await fetch(`${API_BASE}/resumes/${resumeVersionAId}/download`, {
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    assert.equal(downloadBRes.status, 403, 'Student B must be forbidden from downloading Student A resume');

    // Student B attempts to delete Student A's resume -> 403 Forbidden
    const deleteBRes = await fetch(`${API_BASE}/resumes/${resumeVersionAId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenB}` }
    });
    assert.equal(deleteBRes.status, 403, 'Student B must be forbidden from deleting Student A resume');
  });

  // TEST H: Session switching isolation
  test('Test H: Session switching cleanses previous account context completely', async () => {
    // Login as Aarav Sharma
    const aaravRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'student',
        identifier: 'aarav.sharma@mitaoe.ac.in',
        password: 'student123'
      })
    });
    const aaravJson = await aaravRes.json();
    assert.equal(aaravJson.data.user.name, 'Aarav Sharma');

    // Login as Abhay
    const abhayRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'student',
        identifier: studentAData.email,
        password: studentAData.password
      })
    });
    const abhayJson = await abhayRes.json();
    assert.equal(abhayJson.data.user.name, 'Abhay Gaikwad');
    assert.notEqual(abhayJson.data.user.name, 'Aarav Sharma');

    // Fetch /api/auth/me for Abhay
    const meRes = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${abhayJson.data.accessToken}` }
    });
    const meJson = await meRes.json();
    const activeUser = meJson.data.user || meJson.data;
    assert.equal(activeUser.name, 'Abhay Gaikwad');
    assert.equal(activeUser.email, studentAData.email.toLowerCase());
  });

  // TEST I: Session token refresh maintains identity
  test('Test I: Refresh session maintains authenticated student identity', async () => {
    if (!refreshCookieA) {
      // Login again to obtain fresh cookie
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portal: 'student',
          identifier: studentAData.email,
          password: studentAData.password
        })
      });
      const cookieHeader = res.headers.get('set-cookie');
      if (cookieHeader) {
        const match = cookieHeader.match(/refreshToken=([^;]+)/);
        if (match) refreshCookieA = match[1];
      }
    }

    if (refreshCookieA) {
      const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: `refreshToken=${refreshCookieA}`
        },
        body: JSON.stringify({ refreshToken: refreshCookieA })
      });

      const refreshJson = await refreshRes.json();
      assert.equal(refreshRes.status, 200);
      assert.equal(refreshJson.success, true);
      assert.equal(refreshJson.data.user.name, 'Abhay Gaikwad');
      assert.equal(refreshJson.data.user.email, studentAData.email.toLowerCase());
    }
  });

  // TEST J: Direct MongoDB verification
  test('Test J: Direct MongoDB verification in campus_placement_portal_final', async () => {
    const userDoc = await User.findOne({ normalizedEmail: studentAData.email.toLowerCase() });
    assert.ok(userDoc, 'User record must exist in MongoDB');
    assert.equal(userDoc.name, 'Abhay Gaikwad');
    assert.equal(userDoc.role, 'STUDENT');

    const profileDoc = await StudentProfile.findOne({ userId: String(userDoc._id) });
    assert.ok(profileDoc, 'StudentProfile record must exist and reference user._id');
    assert.equal(profileDoc.prnNumber, studentAData.studentId);
    assert.equal(profileDoc.name, 'Abhay Gaikwad');
    assert.equal(String(userDoc.studentProfileId), String(profileDoc._id));
  });
});
