import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

const API_BASE = 'http://localhost:5000/api';

describe('Recruitment Pipeline & Placement Workflows', () => {
  let crpcToken = null;
  let studentToken = null;
  let recruiterToken = null;
  let createdDriveId = null;

  test('Pre-test: Acquire access tokens', async () => {
    const crpcRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'crpc', identifier: 'officer@mitaoe.ac.in', password: 'admin123' })
    });
    crpcToken = (await crpcRes.json()).data.accessToken;

    const stuRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'student', identifier: 'aarav.sharma@mitaoe.ac.in', password: 'student123' })
    });
    studentToken = (await stuRes.json()).data.accessToken;

    const recRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'company', identifier: 'recruiter@google.com', password: 'recruiter123' })
    });
    recruiterToken = (await recRes.json()).data.accessToken;

    assert.ok(crpcToken && studentToken && recruiterToken);
  });

  test('CRPC Coordinator creates a new campus placement drive', async () => {
    const res = await fetch(`${API_BASE}/drives`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${crpcToken}`
      },
      body: JSON.stringify({
        jobTitle: 'Senior Cloud Infrastructure Engineer',
        companyName: 'Google India',
        companyId: 'comp_01',
        jobRoleCategory: 'Software Engineering',
        workLocation: 'Bengaluru / Pune',
        workMode: 'HYBRID',
        employmentType: 'FULL_TIME',
        ctcLpa: 28.5,
        positionsCount: 8,
        requiredSkills: ['Distributed Systems', 'Golang', 'Kubernetes'],
        applicationDeadline: '2026-12-15',
        driveDate: '2026-12-20',
        status: 'DRAFT',
        eligibility: {
          minCgpa: 7.5,
          maxActiveBacklogs: 0,
          allowedDepartments: ['Computer Science and Engineering', 'Information Technology']
        }
      })
    });
    const json = await res.json();
    assert.equal(res.status, 201);
    assert.equal(json.success, true);
    assert.ok(json.data._id);
    createdDriveId = String(json.data._id);
  });

  test('CRPC Coordinator publishes the created placement drive', async () => {
    const res = await fetch(`${API_BASE}/drives/${createdDriveId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${crpcToken}`
      },
      body: JSON.stringify({ status: 'PUBLISHED' })
    });
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.data.status, 'PUBLISHED');
  });

  test('Eligible student applies to the published drive', async () => {
    const res = await fetch(`${API_BASE}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        driveId: createdDriveId
      })
    });
    const json = await res.json();
    assert.equal(res.status, 201);
    assert.equal(json.success, true);
    assert.equal(json.data.currentStage, 'APPLIED');
  });

  test('Duplicate application attempt by same student is rejected', async () => {
    const res = await fetch(`${API_BASE}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        driveId: createdDriveId
      })
    });
    assert.equal(res.status, 409);
  });

  test('Company Recruiter updates candidate application stage', async () => {
    // 1. Fetch applications for this drive
    const appsRes = await fetch(`${API_BASE}/applications?driveId=${createdDriveId}`, {
      headers: { 'Authorization': `Bearer ${recruiterToken}` }
    });
    const appsData = await appsRes.json();
    assert.ok(appsData.data.length > 0);
    const appId = String(appsData.data[0]._id);

    // 2. Advance stage to SHORTLISTED
    const stageRes = await fetch(`${API_BASE}/applications/${appId}/stage`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${recruiterToken}`
      },
      body: JSON.stringify({
        stage: 'SHORTLISTED',
        comment: 'Candidate portfolio and GitHub projects approved by engineering team.'
      })
    });
    const stageJson = await stageRes.json();
    assert.equal(stageRes.status, 200);
    assert.equal(stageJson.data.currentStage, 'SHORTLISTED');
  });
});
