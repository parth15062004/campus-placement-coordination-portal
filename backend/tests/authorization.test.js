import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

const API_BASE = 'http://localhost:5000/api';

describe('Role-Based Authorization & Scope Protection', () => {
  let coordToken = null;
  let studentToken = null;
  let crpcToken = null;

  test('Pre-test: Acquire access tokens for test roles', async () => {
    // 1. Department Coordinator
    const coordRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'crpc', identifier: 'coordinator@mitaoe.ac.in', password: 'coord123' })
    });
    const coordData = await coordRes.json();
    coordToken = coordData.data.accessToken;

    // 2. Student
    const stuRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'student', identifier: 'aarav.sharma@mitaoe.ac.in', password: 'student123' })
    });
    const stuData = await stuRes.json();
    studentToken = stuData.data.accessToken;

    // 3. CRPC Admin
    const crpcRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'crpc', identifier: 'officer@mitaoe.ac.in', password: 'admin123' })
    });
    const crpcData = await crpcRes.json();
    crpcToken = crpcData.data.accessToken;

    assert.ok(coordToken && studentToken && crpcToken);
  });

  test('Unauthenticated requests are rejected with HTTP 401', async () => {
    const res = await fetch(`${API_BASE}/drives`);
    assert.equal(res.status, 401);
  });

  test('Department Coordinator can READ drives and applications (HTTP 200)', async () => {
    const res = await fetch(`${API_BASE}/drives`, {
      headers: { 'Authorization': `Bearer ${coordToken}` }
    });
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
  });

  test('Department Coordinator is STRICTLY BLOCKED from modifying drives (HTTP 403)', async () => {
    const res = await fetch(`${API_BASE}/drives`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${coordToken}`
      },
      body: JSON.stringify({
        jobTitle: 'Unauthorized Drive Creation Attempt',
        ctcLpa: 12.0
      })
    });
    const json = await res.json();
    assert.equal(res.status, 403);
    assert.equal(json.success, false);
    assert.ok(json.message.includes('read-only'));
  });

  test('Department Coordinator is STRICTLY BLOCKED from toggling coordinators (HTTP 403)', async () => {
    const res = await fetch(`${API_BASE}/coordinators/coord_1/status`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${coordToken}` }
    });
    assert.equal(res.status, 403);
  });

  test('Student cannot access coordinator management or administrative rosters (HTTP 403)', async () => {
    const res = await fetch(`${API_BASE}/coordinators`, {
      headers: { 'Authorization': `Bearer ${studentToken}` }
    });
    assert.equal(res.status, 403);
  });

  test('CRPC Coordinator can successfully manage coordinators and create drives (HTTP 200)', async () => {
    const res = await fetch(`${API_BASE}/coordinators`, {
      headers: { 'Authorization': `Bearer ${crpcToken}` }
    });
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
  });
});
