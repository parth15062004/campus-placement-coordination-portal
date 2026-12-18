import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';

const API_BASE = 'http://localhost:5000/api';

describe('Authentication & Identity Services', () => {
  let studentToken = null;
  let crpcToken = null;
  let coordToken = null;
  let recruiterToken = null;

  test('POST /api/auth/login allows student via student gateway', async () => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'student',
        identifier: 'aarav.sharma@mitaoe.ac.in',
        password: 'student123'
      })
    });
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.success, true);
    assert.equal(json.data.user.role, 'STUDENT');
    assert.ok(json.data.accessToken);
    studentToken = json.data.accessToken;
  });

  test('POST /api/auth/login allows CRPC coordinator via CRPC gateway', async () => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'crpc',
        identifier: 'officer@mitaoe.ac.in',
        password: 'admin123'
      })
    });
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.success, true);
    assert.equal(json.data.user.role, 'CRPC_COORDINATOR');
    crpcToken = json.data.accessToken;
  });

  test('POST /api/auth/login allows Department Coordinator via CRPC gateway', async () => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'crpc',
        identifier: 'coordinator@mitaoe.ac.in',
        password: 'coord123'
      })
    });
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.success, true);
    assert.equal(json.data.user.role, 'DEPARTMENT_COORDINATOR');
    coordToken = json.data.accessToken;
  });

  test('POST /api/auth/login allows recruiter via company gateway', async () => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'company',
        identifier: 'recruiter@google.com',
        password: 'recruiter123'
      })
    });
    const json = await res.json();
    assert.equal(res.status, 200);
    assert.equal(json.success, true);
    assert.equal(json.data.user.role, 'COMPANY_RECRUITER');
    recruiterToken = json.data.accessToken;
  });

  test('POST /api/auth/login blocks student attempting to enter CRPC gateway', async () => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'crpc',
        identifier: 'aarav.sharma@mitaoe.ac.in',
        password: 'student123'
      })
    });
    const json = await res.json();
    assert.equal(res.status, 401);
    assert.equal(json.success, false);
    assert.ok(json.message.includes('gateway'));
  });

  test('POST /api/auth/login rejects incorrect passwords with 401', async () => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: 'student',
        identifier: 'aarav.sharma@mitaoe.ac.in',
        password: 'WrongPassword999!'
      })
    });
    assert.equal(res.status, 401);
  });

  test('Forgot Password Demo OTP generates challenge and verifies correctly', async () => {
    // 1. Request OTP
    const reqRes = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'aarav.sharma@mitaoe.ac.in' })
    });
    const reqJson = await reqRes.json();
    assert.equal(reqRes.status, 200);
    assert.ok(reqJson.data.demoOtp);
    const otp = reqJson.data.demoOtp;
    assert.equal(otp.length, 6);

    // 2. Verify OTP
    const verifyRes = await fetch(`${API_BASE}/auth/verify-reset-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'aarav.sharma@mitaoe.ac.in', otp })
    });
    const verifyJson = await verifyRes.json();
    assert.equal(verifyRes.status, 200);
    assert.ok(verifyJson.data.resetToken);
    const resetToken = verifyJson.data.resetToken;

    // 3. Reset password
    const resetRes = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'aarav.sharma@mitaoe.ac.in',
        resetToken,
        newPassword: 'student123' // Keep as student123 for other tests
      })
    });
    const resetJson = await resetRes.json();
    assert.equal(resetRes.status, 200);
    assert.equal(resetJson.success, true);
  });
});
