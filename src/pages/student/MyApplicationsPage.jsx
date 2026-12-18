import React, { useState, useMemo } from 'react';
import { usePlacement } from '../../context/PlacementContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { FileText, Clock, ShieldCheck, ChevronRight, Search, Filter } from 'lucide-react';

export const MyApplicationsPage = () => {
    const { applications, studentProfile, currentUser } = usePlacement();
    const [selectedApp, setSelectedApp] = useState(null);
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');

    // Canonical list of all student identifier representations to guarantee consistent matching
    const myIdList = useMemo(() => [
        studentProfile?._id,
        studentProfile?.id,
        studentProfile?.studentId,
        studentProfile?.prnNumber,
        studentProfile?.legacyId,
        currentUser?.id,
        currentUser?._id,
        currentUser?.studentProfileId,
        currentUser?.studentId
    ].filter(Boolean).map(String), [studentProfile, currentUser]);

    // All applications belonging to the authenticated student across all aliases
    const myApplications = useMemo(() => {
        return applications.filter(a => {
            if (!a) return false;
            return myIdList.includes(String(a.studentId)) ||
                myIdList.includes(String(a.userId)) ||
                (a.snapshot && myIdList.includes(String(a.snapshot?.studentId)));
        });
    }, [applications, myIdList]);

    // Define filter tabs and their counts
    const tabs = useMemo(() => [
        {
            key: 'ALL',
            label: 'All Applications',
            count: myApplications.length
        },
        {
            key: 'APPLIED',
            label: 'Applied & Screening',
            count: myApplications.filter(a => a.currentStage === 'APPLIED' || a.currentStage === 'ELIGIBILITY_CONFIRMED' || a.currentStage === 'ASSESSMENT_COMPLETED').length
        },
        {
            key: 'SHORTLISTED',
            label: 'Shortlisted',
            count: myApplications.filter(a => a.currentStage === 'SHORTLISTED').length
        },
        {
            key: 'INTERVIEW',
            label: 'Interview Stage',
            count: myApplications.filter(a => a.currentStage === 'INTERVIEW_SCHEDULED' || a.currentStage === 'INTERVIEW_COMPLETED').length
        },
        {
            key: 'OFFERED',
            label: 'Offers & Placed',
            count: myApplications.filter(a => a.currentStage === 'OFFERED' || a.currentStage === 'OFFER_ACCEPTED' || a.currentStage === 'PLACED').length
        },
        {
            key: 'REJECTED',
            label: 'Not Shortlisted',
            count: myApplications.filter(a => a.currentStage === 'REJECTED' || a.currentStage === 'NOT_SHORTLISTED').length
        }
    ], [myApplications]);

    // Apply active status filter and search query
    const filteredApplications = useMemo(() => {
        return myApplications.filter(app => {
            // Tab filter
            if (statusFilter === 'APPLIED') {
                if (app.currentStage !== 'APPLIED' && app.currentStage !== 'ELIGIBILITY_CONFIRMED' && app.currentStage !== 'ASSESSMENT_COMPLETED') return false;
            } else if (statusFilter === 'SHORTLISTED') {
                if (app.currentStage !== 'SHORTLISTED') return false;
            } else if (statusFilter === 'INTERVIEW') {
                if (app.currentStage !== 'INTERVIEW_SCHEDULED' && app.currentStage !== 'INTERVIEW_COMPLETED') return false;
            } else if (statusFilter === 'OFFERED') {
                if (app.currentStage !== 'OFFERED' && app.currentStage !== 'OFFER_ACCEPTED' && app.currentStage !== 'PLACED') return false;
            } else if (statusFilter === 'REJECTED') {
                if (app.currentStage !== 'REJECTED' && app.currentStage !== 'NOT_SHORTLISTED') return false;
            }

            // Search query
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const target = `${app.companyName || ''} ${app.driveTitle || ''} ${app.currentStage || ''} ${app.currentStageName || ''}`.toLowerCase();
                if (!target.includes(q)) return false;
            }

            return true;
        });
    }, [myApplications, statusFilter, searchQuery]);

    const activeTabObj = tabs.find(t => t.key === statusFilter) || tabs[0];

    return (
        <div className="space-y-6">
            {/* Top Header */}
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-[#182B32]">
                        My Application Pipelines
                    </h1>
                    <p className="text-xs text-[#697780] mt-1">
                        Track stage progress, assessment results, interview calls, and recruitment milestones.
                    </p>
                </div>
                <span className="text-xs font-semibold text-[#182B32] font-tabular bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                    {myApplications.length} applications tracked
                </span>
            </div>

            {/* Status Filter Tabs & Search Bar */}
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-4 shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Filter by company, role, or milestone status..."
                            className="w-full text-xs pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#3974C6] transition-all"
                        />
                    </div>
                </div>

                {/* Filter Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {tabs.map(tab => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setStatusFilter(tab.key)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                                statusFilter === tab.key
                                    ? 'bg-[#3974C6] text-white shadow-2xs'
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/80'
                            }`}
                        >
                            <span>{tab.label}</span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-tabular ${
                                statusFilter === tab.key ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-700'
                            }`}>
                                {tab.count}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Applications List */}
            {myApplications.length === 0 ? (
                /* Global Empty State: Student has never submitted an application */
                <div className="bg-white border border-[#E1E5E2] rounded-xl p-12 text-center">
                    <FileText className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-[#182B32]">No Applications Submitted Yet</h3>
                    <p className="text-xs text-[#697780] mt-1 max-w-sm mx-auto">
                        Browse active corporate placement drives on the Opportunities tab and apply to roles matching your eligibility.
                    </p>
                </div>
            ) : filteredApplications.length === 0 ? (
                /* Filter-specific Empty State: Student has applications, but none match current filter/search */
                <div className="bg-white border border-[#E1E5E2] rounded-xl p-10 text-center">
                    <Filter className="w-8 h-8 text-slate-400 mx-auto mb-2.5" />
                    <h3 className="text-sm font-bold text-[#182B32]">No Applications in this Category</h3>
                    <p className="text-xs text-[#697780] mt-1 max-w-md mx-auto">
                        You have {myApplications.length} application(s) in your pipeline, but none currently match the "{activeTabObj.label}" filter{searchQuery ? ` or search "${searchQuery}"` : ''}.
                    </p>
                    <button
                        type="button"
                        onClick={() => { setStatusFilter('ALL'); setSearchQuery(''); }}
                        className="mt-3.5 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                    >
                        Show All Applications ({myApplications.length})
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredApplications.map((app, idx) => {
                        const appKey = app._id || app.id || `app_${idx}`;
                        const cpcgpa = app.snapshot?.cgpa !== undefined
                            ? Number(app.snapshot.cgpa).toFixed(2)
                            : (app.studentCgpa !== undefined ? Number(app.studentCgpa).toFixed(2) : 'N/A');

                        return (
                            <div
                                key={appKey}
                                className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs hover:border-[#387A70] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                            >
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-[#182B32]">{app.companyName}</span>
                                        <span className="text-xs text-[#697780]">·</span>
                                        <span className="text-xs text-[#697780]">
                                            Applied {new Date(app.appliedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <h3 className="text-sm font-bold text-[#182B32]">{app.driveTitle}</h3>
                                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#697780]">
                                        <span>Resume Attached: <strong className="text-[#182B32]">{app.resumeFileName || app.snapshot?.resumeTitle || 'Standard ATS Resume'}</strong></span>
                                        <span>·</span>
                                        <span>CGPA at submission: <strong className="text-[#387A70] font-tabular">{cpcgpa}</strong></span>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                    <div className="text-left sm:text-right">
                                        <div className="text-[11px] font-bold text-[#697780] uppercase tracking-wider mb-1">
                                            Current Milestone
                                        </div>
                                        <StatusBadge status={app.currentStage} />
                                    </div>

                                    <button
                                        onClick={() => setSelectedApp(app)}
                                        className="px-4 py-2 bg-[#F7F6F2] hover:bg-[#E5EEE8] border border-[#E1E5E2] text-[#182B32] text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                                    >
                                        <span>View Details</span>
                                        <ChevronRight className="w-3.5 h-3.5 text-[#697780]" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Application Snapshot & Progress Detail Modal */}
            {selectedApp && (
                <Modal
                    isOpen={Boolean(selectedApp)}
                    onClose={() => setSelectedApp(null)}
                    title={`Application Details: ${selectedApp.companyName}`}
                    description={selectedApp.driveTitle}
                    maxWidth="2xl"
                >
                    <div className="space-y-6 text-xs">
                        {/* Stage Milestone Banner */}
                        <div className="p-4 rounded-lg bg-[#F7F6F2] border border-[#E1E5E2] flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#697780]">Current Stage</span>
                                <p className="text-base font-bold text-[#182B32] mt-0.5">{selectedApp.currentStageName || selectedApp.currentStage}</p>
                                <p className="text-[11px] text-[#697780]">Application ID: {selectedApp._id || selectedApp.id}</p>
                            </div>
                            <StatusBadge status={selectedApp.currentStage} />
                        </div>

                        {/* Assessment Score if applicable */}
                        {selectedApp.assessmentScore && (
                            <div className="p-3.5 rounded-lg bg-[#F0FDF9] border border-[#99F6E4] flex items-center justify-between">
                                <div>
                                    <h4 className="font-bold text-[#115E59]">Official Assessment Score</h4>
                                    <p className="text-[11px] text-[#0F766E] mt-0.5">
                                        Proctored MCQ Screening: {selectedApp.assessmentScore.score}/{selectedApp.assessmentScore.maxScore} marks ({selectedApp.assessmentScore.percentage}%)
                                    </p>
                                </div>
                                <span className="text-xs font-bold px-2 py-0.5 rounded bg-white text-[#0F766E] border border-[#99F6E4]">
                                    {selectedApp.assessmentScore.isQualified ? 'Passed Qualification' : 'Below Threshold'}
                                </span>
                            </div>
                        )}

                        {/* Submitted Snapshot Card */}
                        <div className="border border-[#E1E5E2] rounded-lg p-4 bg-white">
                            <div className="flex items-center gap-1.5 mb-2 font-bold text-[#182B32]">
                                <ShieldCheck className="w-4 h-4 text-[#387A70]" />
                                <span>Submitted Application Snapshot</span>
                            </div>
                            <p className="text-[#697780] mb-3 leading-relaxed">
                                Immutable record preserved exactly as it was when submitted on {new Date(selectedApp.snapshot?.appliedAt || selectedApp.appliedAt).toLocaleString()}:
                            </p>

                            <div className="grid grid-cols-2 gap-3 p-3 bg-[#F7F6F2] rounded-md text-[11px] mb-3">
                                <div>
                                    <span className="text-[#697780]">Applicant Name:</span>
                                    <p className="font-semibold text-[#182B32]">{selectedApp.snapshot?.studentName || selectedApp.studentName || 'Student'}</p>
                                </div>
                                <div>
                                    <span className="text-[#697780]">Department & CGPA:</span>
                                    <p className="font-semibold text-[#182B32]">
                                        {selectedApp.snapshot?.department || selectedApp.studentDepartment} ({selectedApp.snapshot?.cgpa !== undefined ? Number(selectedApp.snapshot.cgpa).toFixed(2) : (selectedApp.studentCgpa ? Number(selectedApp.studentCgpa).toFixed(2) : '8.00')})
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[#697780]">Resume Version:</span>
                                    <p className="font-semibold text-[#182B32]">{selectedApp.snapshot?.resumeTitle || selectedApp.resumeFileName || 'Default Resume'}</p>
                                </div>
                                <div>
                                    <span className="text-[#697780]">Eligibility Score:</span>
                                    <p className="font-semibold text-[#387A70]">{selectedApp.eligibilitySnapshot?.overallScore || '100'}% Met</p>
                                </div>
                            </div>

                            <div>
                                <span className="text-[11px] font-semibold text-[#182B32]">Skills Snapshot: </span>
                                <span className="text-[11px] text-[#697780]">
                                    {(selectedApp.snapshot?.skillsSnapshot || []).join(', ') || 'General Engineering Core'}
                                </span>
                            </div>
                        </div>

                        {/* Stage Transition History Timeline */}
                        <div>
                            <h4 className="font-bold text-[#182B32] mb-3 flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-[#3974C6]" />
                                <span>Recruitment Stage Milestones Timeline</span>
                            </h4>

                            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E1E5E2]">
                                {(selectedApp.stageHistory || [
                                    { stage: selectedApp.currentStage, changedAt: selectedApp.appliedAt, changedBy: 'Campus Placement System', note: 'Application submitted and acknowledged' }
                                ]).map((hist, idx) => (
                                    <div key={idx} className="relative">
                                        <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-[#3974C6] ring-4 ring-white" />
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-bold text-[#182B32]">{(hist.stage || selectedApp.currentStage).replace(/_/g, ' ')}</span>
                                            <span className="text-[11px] text-[#697780] font-tabular">
                                                {new Date(hist.changedAt || selectedApp.appliedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-[#697780] mt-0.5">Updated by {hist.changedBy || 'CRPC Office'}</p>
                                        {hist.note && (
                                            <p className="text-[11px] text-[#182B32] mt-1 bg-[#F7F6F2] p-2 rounded border border-[#E1E5E2]">
                                                {hist.note}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};
