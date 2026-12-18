import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateStudentEligibility, calculatePlacementSummary, scoreAssessment } from './rules.js';
import {
    calculateCgpa,
    calculateSemesterCumulativeCgpa,
    calculateYearSummary,
    calculateTotalBacklogs,
    initializeProgramSemesters
} from './academicCalculations.js';
test('evaluateStudentEligibility returns true for fully compliant student', () => {
    const student = {
        id: 'std_01',
        name: 'Aarav Sharma',
        department: 'Computer Science and Engineering',
        degree: 'B.Tech',
        graduationBatch: 2026,
        cgpa: 8.85,
        tenthPercentage: 92.5,
        twelfthPercentage: 89.0,
        activeBacklogs: 0,
        historicalBacklogs: 0,
        isDocumentVerified: true
    };
    const criteria = {
        minCgpa: 7.5,
        minTenthPercentage: 70,
        minTwelfthPercentage: 70,
        maxActiveBacklogs: 0,
        allowedDepartments: ['Computer Science and Engineering', 'Information Technology'],
        allowedDegrees: ['B.Tech'],
        allowedBatches: [2026],
        requireVerifiedDocuments: true
    };
    const result = evaluateStudentEligibility(student, criteria);
    assert.equal(result.isEligible, true);
    assert.equal(result.status, 'ELIGIBLE');
    assert.equal(result.reasons.length, 0);
    assert.equal(result.overallScorePercentage, 100);
});
test('evaluateStudentEligibility catches low CGPA and active backlogs with detailed reasons', () => {
    const student = {
        id: 'std_02',
        name: 'Rohan Deshmukh',
        department: 'Mechanical Engineering',
        degree: 'B.Tech',
        graduationBatch: 2026,
        cgpa: 6.4,
        tenthPercentage: 80.0,
        twelfthPercentage: 75.0,
        activeBacklogs: 1,
        historicalBacklogs: 2,
        isDocumentVerified: true
    };
    const criteria = {
        minCgpa: 7.0,
        maxActiveBacklogs: 0,
        allowedDepartments: ['Mechanical Engineering'],
        allowedDegrees: ['B.Tech'],
        allowedBatches: [2026]
    };
    const result = evaluateStudentEligibility(student, criteria);
    assert.equal(result.isEligible, false);
    assert.equal(result.status, 'INELIGIBLE');
    assert.ok(result.reasons.some(r => r.includes('CGPA 6.40 is below minimum')));
    assert.ok(result.reasons.some(r => r.includes('Has 1 active backlogs')));
});
test('calculatePlacementSummary accurately calculates unique placed students and metrics', () => {
    const offers = [
        // Student 1 has 2 accepted offers (e.g. Dream & Super Dream) -> Must count as 1 placed student!
        { id: 'off_1', studentId: 'std_01', companyName: 'Google', jobRole: 'SWE', ctcLpa: 32, status: 'ACCEPTED' },
        { id: 'off_2', studentId: 'std_01', companyName: 'Microsoft', jobRole: 'SDE', ctcLpa: 28, status: 'ACCEPTED' },
        // Student 2 has 1 accepted offer
        { id: 'off_3', studentId: 'std_02', companyName: 'TCS', jobRole: 'Innovator', ctcLpa: 9, status: 'ACCEPTED' },
        // Student 3 declined an offer
        { id: 'off_4', studentId: 'std_03', companyName: 'Bajaj', jobRole: 'Graduate Engineer', ctcLpa: 11, status: 'DECLINED' },
        // Student 4 has a pending issued offer
        { id: 'off_5', studentId: 'std_04', companyName: 'Rakuten', jobRole: 'Software Engineer', ctcLpa: 14, status: 'ISSUED' },
    ];
    const summary = calculatePlacementSummary(100, 80, offers);
    // Total accepted offers = 3 (std_01 x 2, std_02 x 1)
    assert.equal(summary.totalOffersAccepted, 3);
    // CRITICAL: unique placed students count must be 2, NOT 3!
    assert.equal(summary.uniquePlacedStudentsCount, 2);
    // Placed percentage = (2 / 80) * 100 = 2.5%
    assert.equal(summary.placementPercentage, 2.5);
    // Seeking placement = 80 - 2 = 78
    assert.equal(summary.seekingPlacementCount, 78);
    // Highest CTC amongst accepted offers = 32
    assert.equal(summary.highestCtcLpa, 32);
});
test('scoreAssessment scores attempted answers, applies negative marking, and computes qualification', () => {
    const questions = [
        { id: 'q1', correctOption: 'A', marks: 4, negativeMarks: 1 },
        { id: 'q2', correctOption: 'B', marks: 4, negativeMarks: 1 },
        { id: 'q3', correctOption: 'C', marks: 4, negativeMarks: 1 },
        { id: 'q4', correctOption: 'D', marks: 4, negativeMarks: 1 },
    ];
    // User answers q1 correctly (A), q2 incorrectly (C), leaves q3 and q4 unattempted
    const userAnswers = {
        q1: 'A',
        q2: 'C'
    };
    const result = scoreAssessment(userAnswers, questions);
    // Score: 4 (from q1) - 1 (from q2) = 3
    assert.equal(result.score, 3);
    assert.equal(result.maxScore, 16);
    assert.equal(result.attemptedCount, 2);
    assert.equal(result.correctCount, 1);
    assert.equal(result.incorrectCount, 1);
    assert.equal(result.percentage, Math.round((3 / 16) * 100)); // 19%
    assert.equal(result.isQualified, false); // Below 60%
});

test('calculateCgpa correctly calculates credit-weighted CGPA matching specification', () => {
    // Specification example:
    // Sem 1: 8.00, 20 credits -> 160
    // Sem 2: 8.50, 20 credits -> 170
    // Sem 3: 9.00, 22 credits -> 198
    // Sem 4: 7.50, 22 credits -> 165
    // Sum = 693 / 84 = 8.25
    const semesters = [
        { semester: 1, sgpa: 8.00, creditsEarned: 20 },
        { semester: 2, sgpa: 8.50, creditsEarned: 20 },
        { semester: 3, sgpa: 9.00, creditsEarned: 22 },
        { semester: 4, sgpa: 7.50, creditsEarned: 22 },
        { semester: 5, sgpa: '', creditsEarned: 22 }, // Unentered future sem
        { semester: 6, sgpa: '', creditsEarned: 22 },
        { semester: 7, sgpa: '', creditsEarned: 20 },
        { semester: 8, sgpa: '', creditsEarned: 20 }
    ];
    const result = calculateCgpa(semesters);
    assert.equal(result.cgpaDisplay, '8.25');
    assert.equal(result.completedSemestersCount, 4);
    assert.equal(result.totalCredits, 84);
    assert.equal(result.calculationMethod, 'CREDIT_WEIGHTED');
});

test('calculateCgpa uses equal-weight arithmetic mean when credits are not specified', () => {
    const semesters = [
        { semester: 1, sgpa: 8.0 },
        { semester: 2, sgpa: 9.0 },
        { semester: 3, sgpa: 7.0 }
    ];
    const result = calculateCgpa(semesters, { forceEqualWeight: true });
    assert.equal(result.cgpaDisplay, '8.00');
    assert.equal(result.calculationMethod, 'EQUAL_WEIGHT');
});

test('calculateCgpa returns Not Available when no valid semesters are completed', () => {
    const semesters = [
        { semester: 1, sgpa: '', creditsEarned: 22 },
        { semester: 2, sgpa: null, creditsEarned: 22 }
    ];
    const result = calculateCgpa(semesters);
    assert.equal(result.cgpa, null);
    assert.equal(result.cgpaDisplay, 'Not Available');
    assert.equal(result.completedSemestersCount, 0);
});

test('calculateTotalBacklogs sums live and closed backlogs across all semesters', () => {
    const semesters = [
        { semester: 1, sgpa: 8.0, liveBacklogs: 0, closedBacklogs: 1 },
        { semester: 2, sgpa: 7.5, liveBacklogs: 1, closedBacklogs: 0 },
        { semester: 3, sgpa: 8.2, liveBacklogs: 0, closedBacklogs: 2 },
        { semester: 4, sgpa: 8.0, liveBacklogs: 1, closedBacklogs: 0 }
    ];
    const backlogs = calculateTotalBacklogs(semesters);
    assert.equal(backlogs.live, 2);
    assert.equal(backlogs.closed, 3);
});

test('calculateYearSummary aggregates semesters by academic year', () => {
    const semesters = [
        { semester: 1, sgpa: 8.00, creditsEarned: 20, liveBacklogs: 0, closedBacklogs: 0 },
        { semester: 2, sgpa: 9.00, creditsEarned: 20, liveBacklogs: 0, closedBacklogs: 0 },
        { semester: 3, sgpa: 8.50, creditsEarned: 22, liveBacklogs: 1, closedBacklogs: 0 },
        { semester: 4, sgpa: 7.50, creditsEarned: 22, liveBacklogs: 0, closedBacklogs: 1 }
    ];
    const year1 = calculateYearSummary(semesters, 1);
    assert.equal(year1.yearGpa, '8.50');
    assert.equal(year1.totalCredits, 40);
    assert.equal(year1.liveBacklogs, 0);

    const year2 = calculateYearSummary(semesters, 2);
    assert.equal(year2.yearGpa, '8.00');
    assert.equal(year2.totalCredits, 44);
    assert.equal(year2.liveBacklogs, 1);
});

test('evaluateStudentEligibility flags INCOMPLETE_ACADEMICS when student marks are missing', () => {
    const incompleteStudent = {
        id: 'std_incomplete',
        name: 'New Student',
        department: 'Computer Science and Engineering',
        degree: 'B.Tech',
        graduationBatch: 2026,
        cgpa: null,
        isIncompleteAcademics: true
    };
    const criteria = {
        minCgpa: 7.5,
        allowedDepartments: ['Computer Science and Engineering'],
        allowedDegrees: ['B.Tech'],
        allowedBatches: [2026]
    };
    const result = evaluateStudentEligibility(incompleteStudent, criteria);
    assert.equal(result.isEligible, false);
    assert.equal(result.status, 'INCOMPLETE_ACADEMICS');
    assert.ok(result.reasons[0].includes('incomplete'));
});
