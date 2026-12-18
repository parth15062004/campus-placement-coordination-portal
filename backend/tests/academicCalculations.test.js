import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCgpa,
  calculateTotalBacklogs,
  calculateSemesterCumulativeCgpa
} from '../src/utils/academicCalculations.js';

describe('Authoritative Academic Calculations', () => {
  test('calculates credit-weighted CGPA correctly for completed semesters', () => {
    const semesters = [
      { semester: 1, sgpa: 8.5, creditsEarned: 20 },
      { semester: 2, sgpa: 9.0, creditsEarned: 20 }
    ];
    // Formula: (8.5*20 + 9.0*20) / 40 = 350 / 40 = 8.75
    const result = calculateCgpa(semesters);
    assert.equal(result.cgpa, 8.75);
    assert.equal(result.cgpaDisplay, '8.75');
    assert.equal(result.completedSemestersCount, 2);
    assert.equal(result.totalCredits, 40);
    assert.equal(result.calculationMethod, 'CREDIT_WEIGHTED');
  });

  test('strictly excludes unentered, blank, or null semesters from CGPA', () => {
    const semesters = [
      { semester: 1, sgpa: 8.0, creditsEarned: 22 },
      { semester: 2, sgpa: 9.0, creditsEarned: 22 },
      { semester: 3, sgpa: '', creditsEarned: 24 },
      { semester: 4, sgpa: null, creditsEarned: 24 },
      { semester: 5, sgpa: undefined, creditsEarned: 22 },
      { semester: 6, sgpa: '', creditsEarned: 22 },
      { semester: 7, sgpa: '', creditsEarned: 20 },
      { semester: 8, sgpa: '', creditsEarned: 20 }
    ];
    // Completed are only Sem 1 and Sem 2: (8.0*22 + 9.0*22)/44 = 8.5
    const result = calculateCgpa(semesters);
    assert.equal(result.cgpa, 8.5);
    assert.equal(result.cgpaDisplay, '8.50');
    assert.equal(result.completedSemestersCount, 2);
    assert.equal(result.totalCredits, 44);
  });

  test('falls back to arithmetic mean when credits are not available', () => {
    const semesters = [
      { semester: 1, sgpa: 7.5, creditsEarned: 0 },
      { semester: 2, sgpa: 8.5, creditsEarned: 0 }
    ];
    // Mean: (7.5 + 8.5) / 2 = 8.0
    const result = calculateCgpa(semesters);
    assert.equal(result.cgpa, 8.0);
    assert.equal(result.cgpaDisplay, '8.00');
    assert.equal(result.calculationMethod, 'EQUAL_WEIGHT');
  });

  test('returns null and "Not Available" when zero semesters completed', () => {
    const semesters = [
      { semester: 1, sgpa: '', creditsEarned: 20 },
      { semester: 2, sgpa: '', creditsEarned: 20 }
    ];
    const result = calculateCgpa(semesters);
    assert.equal(result.cgpa, null);
    assert.equal(result.cgpaDisplay, 'Not Available');
    assert.equal(result.completedSemestersCount, 0);
  });

  test('calculates cumulative CGPA up to a given semester number', () => {
    const semesters = [
      { semester: 1, sgpa: 8.0, creditsEarned: 20 },
      { semester: 2, sgpa: 9.0, creditsEarned: 20 },
      { semester: 3, sgpa: 7.0, creditsEarned: 20 }
    ];
    const upToSem2 = calculateSemesterCumulativeCgpa(semesters, 2);
    assert.equal(upToSem2, '8.50');
    const upToSem3 = calculateSemesterCumulativeCgpa(semesters, 3);
    assert.equal(upToSem3, '8.00');
  });

  test('correctly tallies live and closed backlogs', () => {
    const semesters = [
      { semester: 1, sgpa: 8.0, liveBacklogs: 0, closedBacklogs: 1 },
      { semester: 2, sgpa: 8.5, liveBacklogs: 1, closedBacklogs: 0 },
      { semester: 3, sgpa: 8.2, liveBacklogs: 1, closedBacklogs: 2 }
    ];
    const result = calculateTotalBacklogs(semesters);
    assert.equal(result.liveBacklogs, 2);
    assert.equal(result.closedBacklogs, 3);
  });
});
