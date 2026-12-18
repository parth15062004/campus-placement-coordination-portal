import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { ENV } from '../src/config/env.js';

const API_BASE = 'http://localhost:5000/api';

describe('My Applications Count & List Reconciliation Regression Test', () => {
  let studentToken = null;
  let studentUser = null;

  before(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(ENV.MONGODB_URI);
    }
    // Authenticate as student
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
    assert.equal(loginRes.status, 200);
    assert.equal(loginData.success, true);
    studentToken = loginData.data.accessToken;
    studentUser = loginData.data.user;
  });

  test('GET /api/applications returns all applications belonging to authenticated student', async () => {
    const res = await fetch(`${API_BASE}/applications`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
    assert.equal(json.data.length, 4, 'Student should have exactly 4 applications in MongoDB');

    // Verify all applications belong to this student
    const studentAliases = [
      studentUser._id,
      studentUser.id,
      studentUser.studentId,
      studentUser.email,
      '202401080062'
    ].filter(Boolean).map(String);

    for (const app of json.data) {
      assert.ok(
        studentAliases.includes(String(app.studentId)),
        `Application ${app._id} studentId (${app.studentId}) should match one of student aliases: ${studentAliases.join(', ')}`
      );
    }
  });

  test('Applications filter stages correctly without losing items', async () => {
    const res = await fetch(`${API_BASE}/applications`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const json = await res.json();
    const apps = json.data;

    const appliedOrScreening = apps.filter(a =>
      a.currentStage === 'APPLIED' || a.currentStage === 'ELIGIBILITY_CONFIRMED' || a.currentStage === 'ASSESSMENT_COMPLETED'
    );
    const offeredOrPlaced = apps.filter(a =>
      a.currentStage === 'OFFERED' || a.currentStage === 'OFFER_ACCEPTED' || a.currentStage === 'PLACED'
    );
    const shortlisted = apps.filter(a => a.currentStage === 'SHORTLISTED');
    const rejected = apps.filter(a => a.currentStage === 'REJECTED' || a.currentStage === 'NOT_SHORTLISTED');

    // Query direct MongoDB to verify reconciliation with actual database records
    const db = mongoose.connection.db;
    const mongoApps = await db.collection('applications').find({ studentId: '202401080062' }).toArray();

    const expectedApplied = mongoApps.filter(a => ['APPLIED', 'ELIGIBILITY_CONFIRMED', 'ASSESSMENT_COMPLETED'].includes(a.currentStage)).length;
    const expectedShortlisted = mongoApps.filter(a => a.currentStage === 'SHORTLISTED').length;
    const expectedOffered = mongoApps.filter(a => ['OFFERED', 'OFFER_ACCEPTED', 'PLACED'].includes(a.currentStage)).length;
    const expectedRejected = mongoApps.filter(a => ['REJECTED', 'NOT_SHORTLISTED'].includes(a.currentStage)).length;

    assert.equal(appliedOrScreening.length, expectedApplied, `Applied/Screening count (${appliedOrScreening.length}) matches MongoDB (${expectedApplied})`);
    assert.equal(shortlisted.length, expectedShortlisted, `Shortlisted count (${shortlisted.length}) matches MongoDB (${expectedShortlisted})`);
    assert.equal(offeredOrPlaced.length, expectedOffered, `Offered/Accepted count (${offeredOrPlaced.length}) matches MongoDB (${expectedOffered})`);
    assert.equal(rejected.length, expectedRejected, `Rejected count (${rejected.length}) matches MongoDB (${expectedRejected})`);

    const totalSum = appliedOrScreening.length + offeredOrPlaced.length + shortlisted.length + rejected.length;
    assert.equal(totalSum, apps.length, 'Sum of filtered categories must exactly equal total applications count');
  });

  test('Cross-student application isolation prevents leaking applications to another student', async () => {
    // Authenticate as Aarav Sharma
    const aaravRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'student',
        identifier: 'aarav.sharma@mitaoe.ac.in',
        password: 'student123'
      })
    });
    const aaravData = await aaravRes.json();
    assert.equal(aaravRes.status, 200);

    const res = await fetch(`${API_BASE}/applications`, {
      headers: { Authorization: `Bearer ${aaravData.data.accessToken}` }
    });
    const json = await res.json();
    assert.equal(res.status, 200);

    // Verify none of Parth's applications appear in Aarav's applications
    for (const app of json.data) {
      assert.notEqual(app.studentId, '202401080062', "Aarav must not see Parth's applications");
      assert.notEqual(app.studentName, 'Parth Isekar', "Aarav must not see Parth's name in applications");
    }
  });

  after(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
});
