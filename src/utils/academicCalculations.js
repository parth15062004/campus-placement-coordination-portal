/**
 * Academic calculations for Campus Placement Coordination Portal
 * Pure functions for deterministic calculation and testing.
 */

/**
 * Calculates cumulative CGPA from completed semester records.
 * Supports credit-weighted calculation as default when semester credits are provided,
 * and arithmetic mean (equal-weight) fallback when credits are absent or uniform.
 *
 * Blank/unentered semesters are strictly excluded from calculation.
 * If no valid completed semester exists, returns cgpa: null and cgpaDisplay: 'Not Available'.
 *
 * @param {Array} semesters - Array of semester objects: [{ semester, sgpa, creditsEarned, ... }]
 * @param {Object} options - { forceEqualWeight: boolean }
 * @returns {Object} { cgpa, cgpaDisplay, completedSemestersCount, totalCredits, calculationMethod }
 */
export function calculateCgpa(semesters, options = {}) {
    if (!semesters || !Array.isArray(semesters) || semesters.length === 0) {
        return {
            cgpa: null,
            cgpaDisplay: 'Not Available',
            completedSemestersCount: 0,
            totalCredits: 0,
            calculationMethod: 'NONE'
        };
    }

    // Filter to only completed semesters with valid, explicitly entered SGPA (> 0 and <= 10)
    const completed = semesters.filter(s => {
        if (s.sgpa === null || s.sgpa === undefined || s.sgpa === '') return false;
        const num = Number(s.sgpa);
        return !isNaN(num) && num > 0 && num <= 10;
    });

    if (completed.length === 0) {
        return {
            cgpa: null,
            cgpaDisplay: 'Not Available',
            completedSemestersCount: 0,
            totalCredits: 0,
            calculationMethod: 'NONE'
        };
    }

    // Check if credits are available on completed semesters
    const hasValidCredits = completed.every(s => {
        const c = Number(s.creditsEarned);
        return !isNaN(c) && c > 0;
    });

    if (hasValidCredits && !options.forceEqualWeight) {
        // Credit-weighted formula: SUM(SGPA * Credits) / SUM(Credits)
        const totalWeightedScore = completed.reduce((sum, s) => sum + (Number(s.sgpa) * Number(s.creditsEarned)), 0);
        const totalCredits = completed.reduce((sum, s) => sum + Number(s.creditsEarned), 0);
        const rawCgpa = totalCredits > 0 ? totalWeightedScore / totalCredits : 0;
        return {
            cgpa: Number(rawCgpa.toFixed(4)),
            cgpaDisplay: rawCgpa.toFixed(2),
            completedSemestersCount: completed.length,
            totalCredits,
            calculationMethod: 'CREDIT_WEIGHTED'
        };
    } else {
        // Equal-weight fallback: SUM(SGPA) / Count
        const totalSgpa = completed.reduce((sum, s) => sum + Number(s.sgpa), 0);
        const rawCgpa = totalSgpa / completed.length;
        return {
            cgpa: Number(rawCgpa.toFixed(4)),
            cgpaDisplay: rawCgpa.toFixed(2),
            completedSemestersCount: completed.length,
            totalCredits: completed.reduce((sum, s) => sum + (Number(s.creditsEarned) || 0), 0),
            calculationMethod: 'EQUAL_WEIGHT'
        };
    }
}

/**
 * Calculates cumulative CGPA up to a given semester index.
 * Useful for showing semester-wise progressive cumulative CGPA in academic ledgers.
 */
export function calculateSemesterCumulativeCgpa(semesters, semesterIndex) {
    if (!semesters || !Array.isArray(semesters)) return 'Not Available';
    const upToSemester = semesters.slice(0, semesterIndex + 1);
    const result = calculateCgpa(upToSemester);
    return result.cgpaDisplay;
}

/**
 * Summarizes an academic year (Year 1 to Year 4 for 8-semester programs)
 */
export function calculateYearSummary(semesters, yearNumber) {
    if (!semesters || !Array.isArray(semesters)) {
        return { year: yearNumber, completedCount: 0, totalSemesters: 2, yearGpa: 'Not Available', totalCredits: 0, liveBacklogs: 0, closedBacklogs: 0 };
    }
    const startSem = (yearNumber - 1) * 2 + 1;
    const endSem = startSem + 1;
    const yearSemesters = semesters.filter(s => s.semester === startSem || s.semester === endSem);
    const completed = yearSemesters.filter(s => s.sgpa !== null && s.sgpa !== undefined && s.sgpa !== '' && Number(s.sgpa) > 0);
    const yearCgpa = calculateCgpa(yearSemesters);
    const liveBacklogs = yearSemesters.reduce((sum, s) => sum + (Math.max(0, parseInt(s.liveBacklogs, 10) || 0)), 0);
    const closedBacklogs = yearSemesters.reduce((sum, s) => sum + (Math.max(0, parseInt(s.closedBacklogs, 10) || 0)), 0);
    return {
        year: yearNumber,
        completedCount: completed.length,
        totalSemesters: 2,
        yearGpa: yearCgpa.cgpaDisplay,
        totalCredits: yearCgpa.totalCredits,
        liveBacklogs,
        closedBacklogs
    };
}

/**
 * Derives total live and closed backlogs from semester records.
 */
export function calculateTotalBacklogs(semesters) {
    if (!semesters || !Array.isArray(semesters)) {
        return { live: 0, closed: 0 };
    }
    const live = semesters.reduce((sum, s) => sum + (Math.max(0, parseInt(s.liveBacklogs, 10) || 0)), 0);
    const closed = semesters.reduce((sum, s) => sum + (Math.max(0, parseInt(s.closedBacklogs, 10) || 0)), 0);
    return { live, closed };
}

/**
 * Standard 8-semester initialization for a 4-year B.Tech program.
 * Merges existing semester entries with defaults so unentered semesters exist cleanly.
 */
export function initializeProgramSemesters(existingSemesters = [], degree = 'B.Tech') {
    const totalSemesters = degree === 'M.Tech' || degree === 'MBA' ? 4 : 8;
    const standardCredits = [22, 22, 24, 24, 22, 22, 20, 20];
    const result = [];

    for (let semNum = 1; semNum <= totalSemesters; semNum++) {
        const found = existingSemesters.find(s => s.semester === semNum);
        if (found) {
            result.push({
                semester: semNum,
                academicYear: `Year ${Math.ceil(semNum / 2)}`,
                sgpa: found.sgpa ?? '',
                creditsEarned: found.creditsEarned ?? standardCredits[semNum - 1] ?? 20,
                liveBacklogs: found.liveBacklogs ?? 0,
                closedBacklogs: found.closedBacklogs ?? 0
            });
        } else {
            result.push({
                semester: semNum,
                academicYear: `Year ${Math.ceil(semNum / 2)}`,
                sgpa: '',
                creditsEarned: standardCredits[semNum - 1] ?? 20,
                liveBacklogs: 0,
                closedBacklogs: 0
            });
        }
    }
    return result;
}
