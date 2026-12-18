import React, { useState, useEffect } from 'react';
import { Edit3, Check, X, GraduationCap, Lock, AlertCircle, BookOpen, Calculator, Layers, Award } from 'lucide-react';
import {
    calculateCgpa,
    calculateSemesterCumulativeCgpa,
    calculateYearSummary,
    calculateTotalBacklogs,
    initializeProgramSemesters
} from '../../../utils/academicCalculations';

export const AcademicHistoryTab = ({
    profile,
    setProfile,
    updateStudentProfile,
    showToast
}) => {
    const [isEditing, setIsEditing] = useState(false);

    // Ensure 8-semester standard structure with existing data merged
    const initialSemesters = initializeProgramSemesters(profile?.semesters || [], profile?.degree || 'B.Tech');

    // Initial draft state
    const [draftAcademic, setDraftAcademic] = useState({
        tenthPercentage: profile.tenthPercentage ?? 0,
        tenthBoard: profile.tenthBoard || 'CBSE',
        tenthYear: profile.tenthYear || 2020,
        twelfthPercentage: profile.twelfthPercentage ?? 0,
        twelfthBoard: profile.twelfthBoard || 'Maharashtra State Board',
        twelfthYear: profile.twelfthYear || 2022,
        semesters: initialSemesters
    });

    // Synchronize draft when profile loads or is updated from server
    useEffect(() => {
        if (!isEditing && profile) {
            setDraftAcademic({
                tenthPercentage: profile.tenthPercentage ?? 0,
                tenthBoard: profile.tenthBoard || 'CBSE',
                tenthYear: profile.tenthYear || 2020,
                twelfthPercentage: profile.twelfthPercentage ?? 0,
                twelfthBoard: profile.twelfthBoard || 'Maharashtra State Board',
                twelfthYear: profile.twelfthYear || 2022,
                semesters: initializeProgramSemesters(profile?.semesters || [], profile?.degree || 'B.Tech')
            });
        }
    }, [profile, isEditing]);

    const handleStartEdit = () => {
        setDraftAcademic({
            tenthPercentage: profile.tenthPercentage ?? 0,
            tenthBoard: profile.tenthBoard || 'CBSE',
            tenthYear: profile.tenthYear || 2020,
            twelfthPercentage: profile.twelfthPercentage ?? 0,
            twelfthBoard: profile.twelfthBoard || 'Maharashtra State Board',
            twelfthYear: profile.twelfthYear || 2022,
            semesters: initializeProgramSemesters(profile?.semesters || [], profile?.degree || 'B.Tech')
        });
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
    };

    const handleSemesterChange = (index, field, value) => {
        setDraftAcademic(prev => {
            const updatedSemesters = [...prev.semesters];
            let val = value;
            if (field === 'sgpa') {
                val = value === '' ? '' : value;
            } else if (field === 'creditsEarned' || field === 'liveBacklogs' || field === 'closedBacklogs') {
                val = value === '' ? '' : Math.max(0, parseInt(value, 10) || 0);
            }
            updatedSemesters[index] = {
                ...updatedSemesters[index],
                [field]: val
            };
            return {
                ...prev,
                semesters: updatedSemesters
            };
        });
    };

    const handleSave = async () => {
        // Validation
        const numTenth = Number(draftAcademic.tenthPercentage);
        if (isNaN(numTenth) || numTenth < 0 || numTenth > 100) {
            showToast?.({
                type: 'warning',
                title: 'Invalid 10th Percentage',
                message: 'Class 10th percentage must be between 0 and 100%.'
            });
            return;
        }

        const numTwelfth = Number(draftAcademic.twelfthPercentage);
        if (isNaN(numTwelfth) || numTwelfth < 0 || numTwelfth > 100) {
            showToast?.({
                type: 'warning',
                title: 'Invalid 12th Percentage',
                message: 'Class 12th / Diploma percentage must be between 0 and 100%.'
            });
            return;
        }

        // Validate SGPAs and backlogs
        for (const sem of draftAcademic.semesters) {
            if (sem.sgpa !== '' && sem.sgpa !== null && sem.sgpa !== undefined) {
                const s = Number(sem.sgpa);
                if (isNaN(s) || s < 0 || s > 10) {
                    showToast?.({
                        type: 'warning',
                        title: 'Invalid SGPA',
                        message: `Semester ${sem.semester} SGPA must be between 0.00 and 10.00.`
                    });
                    return;
                }
            }
            const credits = Number(sem.creditsEarned);
            if (isNaN(credits) || credits <= 0) {
                showToast?.({
                    type: 'warning',
                    title: 'Invalid Credits',
                    message: `Semester ${sem.semester} credits must be greater than 0.`
                });
                return;
            }
        }

        // Derived calculations
        const cgpaCalc = calculateCgpa(draftAcademic.semesters);
        const backlogsCalc = calculateTotalBacklogs(draftAcademic.semesters);

        const updatedProfile = {
            ...profile,
            cgpa: cgpaCalc.cgpa !== null ? cgpaCalc.cgpa : (profile.cgpa ?? 0),
            tenthPercentage: numTenth,
            tenthBoard: draftAcademic.tenthBoard?.trim() || 'CBSE',
            tenthYear: Number(draftAcademic.tenthYear) || 2020,
            twelfthPercentage: numTwelfth,
            twelfthBoard: draftAcademic.twelfthBoard?.trim() || 'Maharashtra State Board',
            twelfthYear: Number(draftAcademic.twelfthYear) || 2022,
            activeBacklogs: backlogsCalc.live,
            historicalBacklogs: backlogsCalc.closed,
            semesters: draftAcademic.semesters
        };

        if (setProfile) setProfile(updatedProfile);
        if (updateStudentProfile) {
            await updateStudentProfile(updatedProfile);
        }

        setIsEditing(false);
        showToast?.({
            type: 'success',
            title: 'Academic Details Saved',
            message: `Academic performance updated. Cumulative CGPA: ${cgpaCalc.cgpaDisplay}.`
        });
    };

    // Calculate current display values based on view or edit state
    const currentSemesters = isEditing
        ? draftAcademic.semesters
        : initializeProgramSemesters(profile?.semesters || [], profile?.degree || 'B.Tech');

    const calculatedCgpa = calculateCgpa(currentSemesters);
    const calculatedBacklogs = calculateTotalBacklogs(currentSemesters);

    const cgpaDisplay = calculatedCgpa.cgpaDisplay;
    const tenthVal = isEditing ? draftAcademic.tenthPercentage : profile?.tenthPercentage;
    const tenthDisplay = (tenthVal !== undefined && tenthVal !== null && tenthVal !== '' && Number(tenthVal) > 0)
        ? `${tenthVal}%`
        : 'Not Entered';
    const twelfthVal = isEditing ? draftAcademic.twelfthPercentage : profile?.twelfthPercentage;
    const twelfthDisplay = (twelfthVal !== undefined && twelfthVal !== null && twelfthVal !== '' && Number(twelfthVal) > 0)
        ? `${twelfthVal}%`
        : 'Not Entered';

    const activeBacklogsCount = isEditing ? calculatedBacklogs.live : (profile.activeBacklogs ?? calculatedBacklogs.live);
    const historicalBacklogsCount = isEditing ? calculatedBacklogs.closed : (profile.historicalBacklogs ?? calculatedBacklogs.closed);

    // 4-year summaries for standard undergraduate degree
    const yearSummaries = [1, 2, 3, 4].map(y => calculateYearSummary(currentSemesters, y));

    return (
        <div className="space-y-6">
            {/* Top Section Header with Edit / Save / Cancel */}
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-base font-bold tracking-tight text-[#182B32] flex items-center gap-2">
                        <GraduationCap className="w-5 h-5 text-[#3974C6]" />
                        Academic History & Marks
                    </h2>
                    <p className="text-xs text-[#697780] mt-0.5">
                        Automatic Cumulative CGPA calculation, secondary school marks, and 8-semester examination ledger
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                    {!isEditing ? (
                        <button
                            type="button"
                            onClick={handleStartEdit}
                            className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                            <Edit3 className="w-3.5 h-3.5 text-[#3974C6]" />
                            <span>Edit Academic Details</span>
                        </button>
                    ) : (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSave}
                                className="px-4 py-1.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Check className="w-4 h-4" />
                                <span>Save Changes</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Key Academic Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 shadow-2xs relative overflow-hidden">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#697780]">Overall CGPA</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-[#3974C6] rounded-full border border-blue-100 flex items-center gap-1">
                            <Calculator className="w-3 h-3" />
                            {isEditing ? 'Live Preview' : 'Auto'}
                        </span>
                    </div>
                    <p className="text-2xl font-bold text-[#3974C6] font-tabular mt-1">{cgpaDisplay}</p>
                    <p className="text-[11px] text-[#697780] mt-1">
                        {calculatedCgpa.completedSemestersCount > 0
                            ? `Computed across ${calculatedCgpa.completedSemestersCount} completed sem (${calculatedCgpa.totalCredits} credits)`
                            : 'No completed semesters entered'}
                    </p>
                </div>

                <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 shadow-2xs">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#697780]">Class 10th (SSC)</span>
                    <p className="text-2xl font-bold text-[#182B32] font-tabular mt-1">{tenthDisplay}</p>
                    <p className="text-[11px] text-[#697780] mt-1">{draftAcademic.tenthBoard || profile.tenthBoard || 'CBSE / State Board'}</p>
                </div>

                <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 shadow-2xs">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#697780]">Class 12th / Diploma</span>
                    <p className="text-2xl font-bold text-[#182B32] font-tabular mt-1">{twelfthDisplay}</p>
                    <p className="text-[11px] text-[#697780] mt-1">{draftAcademic.twelfthBoard || profile.twelfthBoard || 'HSC / State Board'}</p>
                </div>

                <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 shadow-2xs">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#697780]">Active Backlogs</span>
                    <p className={`text-2xl font-bold font-tabular mt-1 ${activeBacklogsCount === 0 ? 'text-[#2E7D32]' : 'text-[#B94C45]'}`}>
                        {activeBacklogsCount}
                    </p>
                    <p className="text-[11px] text-[#697780] mt-1">Historical Cleared: {historicalBacklogsCount}</p>
                </div>
            </div>

            {/* Institutional Degree & Program Details (PROTECTED FIELDS) */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-[#3974C6]" />
                            Institution & Program Enrollment
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            Official college registration details (managed by College ERP / Registrar Office)
                        </p>
                    </div>
                    <span className="text-[11px] text-amber-700 font-semibold bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1">
                        <Lock className="w-3 h-3 text-amber-600" />
                        Institution Controlled
                    </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">Department</label>
                        <input
                            type="text"
                            value={profile.department || 'Computer Engineering'}
                            disabled
                            className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-medium cursor-not-allowed select-none"
                            title="Department is managed by the institutional administrator"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">Permanent Student PRN / ID</label>
                        <input
                            type="text"
                            value={profile.studentId || profile.prn || 'PRN2022001'}
                            disabled
                            className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-mono font-medium cursor-not-allowed select-none"
                            title="PRN cannot be changed by students"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">Degree Program</label>
                        <input
                            type="text"
                            value={profile.degree || 'B.Tech'}
                            disabled
                            className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-medium cursor-not-allowed select-none"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">Graduation Batch</label>
                        <input
                            type="text"
                            value={`Class of ${profile.graduationBatch || 2026}`}
                            disabled
                            className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-medium cursor-not-allowed select-none"
                        />
                    </div>
                </div>
            </div>

            {/* Editable Secondary & Higher Secondary Education */}
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs">
                <div className="pb-3 border-b border-[#E1E5E2] mb-4">
                    <h3 className="text-sm font-bold text-[#182B32]">
                        Secondary & Higher Secondary Education
                    </h3>
                    <p className="text-xs text-[#697780] mt-0.5">
                        Class 10th and 12th/Diploma examination board scores and completion years
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                    {/* Class 10th Percentage */}
                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Class 10th (SSC) Percentage (%) *
                        </label>
                        {isEditing ? (
                            <input
                                type="number"
                                step="0.1"
                                min="0"
                                max="100"
                                value={draftAcademic.tenthPercentage}
                                onChange={e => setDraftAcademic({ ...draftAcademic, tenthPercentage: e.target.value })}
                                placeholder="85.0"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-900 font-tabular focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-[#F7F6F2] border border-[#E1E5E2] rounded-xl text-[#182B32] font-tabular">
                                {tenthDisplay}
                            </div>
                        )}
                    </div>

                    {/* Class 10th Board */}
                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Class 10th Board
                        </label>
                        {isEditing ? (
                            <input
                                type="text"
                                value={draftAcademic.tenthBoard}
                                onChange={e => setDraftAcademic({ ...draftAcademic, tenthBoard: e.target.value })}
                                placeholder="e.g. CBSE / ICSE / State Board"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-[#F7F6F2] border border-[#E1E5E2] rounded-xl text-[#182B32]">
                                {profile.tenthBoard || 'CBSE'}
                            </div>
                        )}
                    </div>

                    {/* Class 10th Year */}
                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Class 10th Passing Year
                        </label>
                        {isEditing ? (
                            <input
                                type="number"
                                value={draftAcademic.tenthYear}
                                onChange={e => setDraftAcademic({ ...draftAcademic, tenthYear: e.target.value })}
                                placeholder="2020"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-900 font-tabular focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-[#F7F6F2] border border-[#E1E5E2] rounded-xl text-[#182B32] font-tabular">
                                {profile.tenthYear || 2020}
                            </div>
                        )}
                    </div>

                    {/* Class 12th / Diploma Percentage */}
                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Class 12th / Diploma Percentage (%) *
                        </label>
                        {isEditing ? (
                            <input
                                type="number"
                                step="0.1"
                                min="0"
                                max="100"
                                value={draftAcademic.twelfthPercentage}
                                onChange={e => setDraftAcademic({ ...draftAcademic, twelfthPercentage: e.target.value })}
                                placeholder="82.0"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-900 font-tabular focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-[#F7F6F2] border border-[#E1E5E2] rounded-xl text-[#182B32] font-tabular">
                                {twelfthDisplay}
                            </div>
                        )}
                    </div>

                    {/* Class 12th Board */}
                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Class 12th Board / Diploma Institute
                        </label>
                        {isEditing ? (
                            <input
                                type="text"
                                value={draftAcademic.twelfthBoard}
                                onChange={e => setDraftAcademic({ ...draftAcademic, twelfthBoard: e.target.value })}
                                placeholder="e.g. Maharashtra State Board / MSBTE"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-[#F7F6F2] border border-[#E1E5E2] rounded-xl text-[#182B32]">
                                {profile.twelfthBoard || 'Maharashtra State Board'}
                            </div>
                        )}
                    </div>

                    {/* Class 12th Year */}
                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Class 12th Passing Year
                        </label>
                        {isEditing ? (
                            <input
                                type="number"
                                value={draftAcademic.twelfthYear}
                                onChange={e => setDraftAcademic({ ...draftAcademic, twelfthYear: e.target.value })}
                                placeholder="2022"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-900 font-tabular focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-[#F7F6F2] border border-[#E1E5E2] rounded-xl text-[#182B32] font-tabular">
                                {profile.twelfthYear || 2022}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Academic Year Summary (Section 17: Year 1 to Year 4) */}
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs">
                <div className="pb-3 border-b border-[#E1E5E2] mb-4 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-[#182B32] flex items-center gap-2">
                            <Layers className="w-4 h-4 text-[#3974C6]" />
                            Academic Year Progression Summary
                        </h3>
                        <p className="text-xs text-[#697780] mt-0.5">
                            Year-wise performance aggregation across the standard 4-year degree curriculum
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {yearSummaries.map(ys => (
                        <div key={ys.year} className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-xs font-bold text-slate-800">Year {ys.year}</span>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                                    Sem { (ys.year - 1) * 2 + 1 } & { (ys.year - 1) * 2 + 2 }
                                </span>
                            </div>
                            <div className="flex items-baseline justify-between mt-2">
                                <span className="text-[11px] text-slate-500 font-medium">Year GPA</span>
                                <span className="text-base font-bold text-slate-900 font-tabular">
                                    {ys.yearGpa}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                                <span>Credits: <strong className="text-slate-700">{ys.totalCredits}</strong></span>
                                <span>Live Backlogs: <strong className={ys.liveBacklogs > 0 ? 'text-red-600' : 'text-emerald-700'}>{ys.liveBacklogs}</strong></span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 8-Semester Examination Ledger Table (Section 14 & 15) */}
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E1E5E2] mb-4 gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-[#182B32] flex items-center gap-2">
                            <Award className="w-4 h-4 text-[#3974C6]" />
                            Semester-wise Examination Scores & Backlogs (8 Semesters)
                        </h3>
                        <p className="text-xs text-[#697780]">
                            SGPA (0.00-10.00), live & closed backlogs, credits earned, and automatic progressive cumulative CGPA
                        </p>
                    </div>
                    {isEditing && (
                        <div className="text-[11px] text-blue-700 bg-blue-50 px-3 py-1 rounded-lg border border-blue-100 font-medium">
                            Leave future or in-progress semesters blank. Blank semesters are excluded from CGPA.
                        </div>
                    )}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-[#182B32]">
                        <thead className="bg-[#F0EFEA] text-[#697780] font-semibold border-b border-[#E1E5E2] text-[11px]">
                            <tr>
                                <th className="px-3.5 py-2.5">Academic Year</th>
                                <th className="px-3.5 py-2.5">Semester</th>
                                <th className="px-3.5 py-2.5">SGPA (0.00 - 10.00)</th>
                                <th className="px-3.5 py-2.5">Live Backlogs</th>
                                <th className="px-3.5 py-2.5">Closed Backlogs</th>
                                <th className="px-3.5 py-2.5">Course Credits</th>
                                <th className="px-3.5 py-2.5 bg-blue-50/50 text-[#3974C6]">Cumulative CGPA</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E1E5E2]">
                            {currentSemesters.map((sem, index) => {
                                const progressiveCgpa = calculateSemesterCumulativeCgpa(currentSemesters, index);
                                const hasSgpa = sem.sgpa !== null && sem.sgpa !== undefined && sem.sgpa !== '' && Number(sem.sgpa) > 0;

                                return (
                                    <tr key={sem.semester || index} className="hover:bg-[#F7F6F2] transition-colors">
                                        <td className="px-3.5 py-3 text-slate-500 font-medium">
                                            {sem.academicYear || `Year ${Math.ceil(sem.semester / 2)}`}
                                        </td>
                                        <td className="px-3.5 py-3 font-bold text-slate-900">
                                            Semester {sem.semester}
                                        </td>
                                        <td className="px-3.5 py-3 font-tabular">
                                            {isEditing ? (
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    max="10"
                                                    value={sem.sgpa}
                                                    onChange={e => handleSemesterChange(index, 'sgpa', e.target.value)}
                                                    placeholder="e.g. 8.50"
                                                    className="w-24 px-2.5 py-1 bg-white border border-[#3974C6] rounded-lg text-slate-900 font-tabular font-bold focus:outline-hidden"
                                                />
                                            ) : (
                                                <span className={`font-bold ${hasSgpa ? 'text-slate-900' : 'text-slate-400 italic'}`}>
                                                    {hasSgpa ? Number(sem.sgpa).toFixed(2) : 'Not Completed'}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3.5 py-3 font-tabular">
                                            {isEditing ? (
                                                <input
                                                    type="number"
                                                    step="1"
                                                    min="0"
                                                    max="15"
                                                    value={sem.liveBacklogs ?? 0}
                                                    onChange={e => handleSemesterChange(index, 'liveBacklogs', e.target.value)}
                                                    className="w-20 px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-900 font-tabular focus:outline-hidden"
                                                />
                                            ) : (
                                                <span className={`font-semibold px-2 py-0.5 rounded-md text-[11px] ${
                                                    (sem.liveBacklogs || 0) > 0
                                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                                        : 'text-slate-600'
                                                }`}>
                                                    {sem.liveBacklogs || 0}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3.5 py-3 font-tabular">
                                            {isEditing ? (
                                                <input
                                                    type="number"
                                                    step="1"
                                                    min="0"
                                                    max="20"
                                                    value={sem.closedBacklogs ?? 0}
                                                    onChange={e => handleSemesterChange(index, 'closedBacklogs', e.target.value)}
                                                    className="w-20 px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-900 font-tabular focus:outline-hidden"
                                                />
                                            ) : (
                                                <span className="text-slate-600 font-medium">
                                                    {sem.closedBacklogs || 0}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3.5 py-3 font-tabular">
                                            {isEditing ? (
                                                <input
                                                    type="number"
                                                    step="1"
                                                    min="1"
                                                    max="35"
                                                    value={sem.creditsEarned ?? 22}
                                                    onChange={e => handleSemesterChange(index, 'creditsEarned', e.target.value)}
                                                    className="w-20 px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-900 font-tabular focus:outline-hidden"
                                                />
                                            ) : (
                                                <span className="text-slate-700 font-medium">
                                                    {sem.creditsEarned ?? 22} Credits
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3.5 py-3 font-tabular bg-blue-50/30">
                                            <span className={`font-bold ${progressiveCgpa !== 'Not Available' ? 'text-[#3974C6]' : 'text-slate-400 italic'}`}>
                                                {progressiveCgpa}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-slate-400 gap-2">
                    <span>
                        CGPA is automatically computed using credit weighting: Σ(SGPA × Credits) / Σ(Credits). Blank semesters are excluded.
                    </span>
                    {isEditing && (
                        <span className="text-[#3974C6] font-semibold">
                            Click "Save Changes" above to persist your academic records.
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};
