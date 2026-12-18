import React, { useState, useMemo } from 'react';
import { usePlacement } from '../../context/PlacementContext';
import { Modal } from '../../components/ui/Modal';
import { mockService } from '../../services/mockService';
import { Search, CheckCircle2, XCircle } from 'lucide-react';
import { DriveCard } from '../../features/student/opportunities/DriveCard';
import { ApplyDriveModal } from '../../features/student/opportunities/ApplyDriveModal';
export const OpportunitiesPage = () => {
    const { currentUser, drives, studentProfile, applications, applyToDrive, showToast } = usePlacement();
    const [search, setSearch] = useState('');
    const [selectedDept, setSelectedDept] = useState('ALL');
    const [minCtc, setMinCtc] = useState(0);
    const [selectedDrive, setSelectedDrive] = useState(null);
    const [applyModalOpen, setApplyModalOpen] = useState(false);
    const [selectedResumeId, setSelectedResumeId] = useState('');
    const activeStudent = studentProfile || currentUser || {};
    const filteredDrives = useMemo(() => {
        return drives.filter(d => {
            if (d.status !== 'PUBLISHED')
                return false;
            if (selectedDept !== 'ALL') {
                const matches = d.eligibility.allowedDepartments.includes(selectedDept) || d.eligibility.allowedDepartments.includes('ALL');
                if (!matches)
                    return false;
            }
            if (d.ctcLpa < minCtc)
                return false;
            if (search.trim()) {
                const q = search.toLowerCase();
                const str = `${d.companyName} ${d.jobTitle} ${d.workLocation} ${d.requiredSkills.join(' ')}`.toLowerCase();
                if (!str.includes(q))
                    return false;
            }
            return true;
        });
    }, [drives, selectedDept, minCtc, search]);
    const handleOpenDetails = (drive) => {
        setSelectedDrive(drive);
    };
    const handleOpenApply = (drive) => {
        setSelectedDrive(drive);
        setSelectedResumeId(activeStudent?.resumes?.find(r => r.isDefault)?.id || activeStudent?.resumes?.[0]?.id || 'default');
        setApplyModalOpen(true);
    };
    const handleConfirmApply = async () => {
        if (!selectedDrive)
            return;
        const driveId = selectedDrive._id || selectedDrive.id;
        const res = await applyToDrive(driveId, selectedResumeId);
        if (res?.success) {
            setApplyModalOpen(false);
        }
    };
    const handleToggleBookmark = (driveId) => {
        const bookmarks = activeStudent.bookmarkedDriveIds || [];
        const isBookmarked = bookmarks.includes(driveId);
        const updatedIds = isBookmarked
            ? bookmarks.filter(id => id !== driveId)
            : [...bookmarks, driveId];
        activeStudent.bookmarkedDriveIds = updatedIds;
        mockService.updateStudentProfile(activeStudent);
        showToast({
            type: 'info',
            title: isBookmarked ? 'Bookmark Removed' : 'Drive Bookmarked',
            message: isBookmarked ? 'Removed from saved drives' : 'Saved to your bookmarks'
        });
    };
    return (<div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
            Campus Placement Drives & Opportunities
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            Explore approved corporate campus drives for the 2026 Graduating Batch.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#1E40AF] bg-[#EFF5FF] border border-[#BDD5F8] px-3 py-1 rounded-xl font-tabular">
            {filteredDrives.length} active opportunities
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4.5 shadow-2xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none"/>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by company, role, location, or skills..." className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#3974C6] focus:ring-2 focus:ring-[#DCE9FC] transition-all"/>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select value={selectedDept} onChange={e => setSelectedDept(e.target.value)} className="text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:bg-white focus:outline-hidden focus:border-[#3974C6]">
            <option value="ALL">All Departments</option>
            <option value="Computer Science and Engineering">CSE</option>
            <option value="Information Technology">IT</option>
            <option value="Electronics and Telecommunication Engineering">ENTC</option>
            <option value="Mechanical Engineering">MECH</option>
          </select>

          <select value={minCtc} onChange={e => setMinCtc(Number(e.target.value))} className="text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:bg-white focus:outline-hidden focus:border-[#3974C6]">
            <option value={0}>Any CTC</option>
            <option value={8}>≥ ₹8 LPA (Dream)</option>
            <option value={15}>≥ ₹15 LPA (High Dream)</option>
            <option value={20}>≥ ₹20 LPA (Super Dream)</option>
          </select>
        </div>
      </div>

      {/* Drives List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDrives.map(drive => {
            const currentStudentIds = [
                studentProfile?._id,
                studentProfile?.id,
                studentProfile?.studentId,
                studentProfile?.prnNumber,
                currentUser?._id,
                currentUser?.id,
                currentUser?.studentId
            ].filter(Boolean).map(String);

            const driveIds = [
                drive._id,
                drive.id,
                drive.legacyId
            ].filter(Boolean).map(String);

            const hasApplied = applications.some(a => 
                driveIds.includes(String(a.driveId)) && 
                currentStudentIds.includes(String(a.studentId))
            );
            const isBookmarked = (activeStudent.bookmarkedDriveIds || []).includes(drive.id || drive._id);
            const eligibility = mockService.evaluateStudentForDrive(activeStudent, drive);
            return (<DriveCard key={drive._id || drive.id} drive={drive} hasApplied={hasApplied} isBookmarked={Boolean(isBookmarked)} eligibility={eligibility} onToggleBookmark={handleToggleBookmark} onOpenDetails={handleOpenDetails} onOpenApply={handleOpenApply}/>);
        })}
      </div>

      {/* Drive Details Modal */}
      {selectedDrive && !applyModalOpen && (<Modal isOpen={Boolean(selectedDrive)} onClose={() => setSelectedDrive(null)} title={selectedDrive.jobTitle} description={`${selectedDrive.companyName} · ${selectedDrive.workLocation}`} maxWidth="2xl" footer={<div className="flex items-center justify-between w-full">
              <span className="text-xs text-[#697780]">
                Application Deadline: {new Date(selectedDrive.applicationDeadline).toLocaleDateString()}
              </span>
              <button onClick={() => handleOpenApply(selectedDrive)} className="px-4 py-2 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer">
                Proceed to Apply
              </button>
            </div>}>
          <div className="space-y-5 text-xs">
            {/* Overview stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Package</span>
                <p className="text-sm font-black text-[#3974C6] font-tabular mt-0.5">₹{selectedDrive.ctcLpa} LPA</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Role Type</span>
                <p className="text-xs font-bold text-slate-800 mt-0.5">{selectedDrive.employmentType.replace(/_/g, ' ')}</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Mode</span>
                <p className="text-xs font-bold text-slate-800 mt-0.5">{selectedDrive.workMode}</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Target Batch</span>
                <p className="text-xs font-bold text-slate-800 mt-0.5 font-tabular">{selectedDrive.eligibility.allowedBatches.join(', ')}</p>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="font-bold text-slate-900 mb-1">Job Description & Responsibilities</h4>
              <p className="text-slate-600 leading-relaxed">{selectedDrive.description}</p>
            </div>

            {/* Skills */}
            <div>
              <h4 className="font-bold text-slate-900 mb-1.5">Required Technical Stack</h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedDrive.requiredSkills.map((sk, i) => (<span key={i} className="text-[11px] font-semibold px-2.5 py-1 bg-[#EFF5FF] text-[#1E40AF] border border-[#BDD5F8] rounded-lg">
                    {sk}
                  </span>))}
              </div>
            </div>

            {/* Eligibility Evaluation Details */}
            <div>
              <h4 className="font-bold text-slate-900 mb-2">Automated Eligibility Report</h4>
              {(() => {
                const el = mockService.evaluateStudentForDrive(activeStudent, selectedDrive);
                return (<div className="space-y-2 p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="flex items-center gap-2 font-bold text-xs">
                      {el.isEligible ? (<CheckCircle2 className="w-4 h-4 text-emerald-600"/>) : (<XCircle className="w-4 h-4 text-rose-500"/>)}
                      <span>{el.isEligible ? 'You meet all institutional eligibility thresholds' : 'Eligibility Criteria Mismatch'}</span>
                    </div>
                    {el.reasons.length > 0 && (<ul className="list-disc pl-5 text-[11px] text-slate-500 space-y-0.5">
                        {el.reasons.map((r, idx) => <li key={idx}>{r}</li>)}
                      </ul>)}
                  </div>);
            })()}
            </div>

            {/* Stages */}
            <div>
              <h4 className="font-bold text-slate-900 mb-2">Recruitment Pipeline Stages</h4>
              <div className="space-y-2">
                {selectedDrive.stages.map(stg => (<div key={stg.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#3974C6] text-white flex items-center justify-center text-xs font-bold">
                      {stg.order}
                    </span>
                    <div>
                      <p className="font-bold text-slate-900">{stg.name}</p>
                      {stg.description && <p className="text-[11px] text-slate-500">{stg.description}</p>}
                    </div>
                  </div>))}
              </div>
            </div>
          </div>
        </Modal>)}

      {/* Apply Modal */}
      {selectedDrive && applyModalOpen && (<ApplyDriveModal isOpen={applyModalOpen} onClose={() => setApplyModalOpen(false)} selectedDrive={selectedDrive} activeStudent={activeStudent} selectedResumeId={selectedResumeId} onSelectResumeId={setSelectedResumeId} onConfirmApply={handleConfirmApply}/>)}
    </div>);
};
