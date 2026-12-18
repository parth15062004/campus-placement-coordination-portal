import React from 'react';
import { Building2, MapPin, Bookmark, BookmarkCheck, CheckCircle2, AlertTriangle, XCircle, ArrowRight } from 'lucide-react';
export const DriveCard = ({ drive, hasApplied, isBookmarked, eligibility, onToggleBookmark, onOpenDetails, onOpenApply }) => {
    const isDeadlinePassed = drive.applicationDeadline ? new Date(drive.applicationDeadline) < new Date() : false;
    const driveKey = drive._id || drive.id;

    return (<div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs flex flex-col justify-between hover:border-[#3974C6]/60 hover:shadow-md transition-all">
      <div>
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-[#EFF5FF] border border-[#BDD5F8] text-[#3974C6]">
              <Building2 className="w-5 h-5"/>
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900">{drive.companyName}</h3>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <MapPin className="w-3 h-3 text-slate-400"/>
                <span>{drive.workLocation} ({drive.workMode})</span>
              </div>
            </div>
          </div>

          <button onClick={() => onToggleBookmark(driveKey)} aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark drive'} className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer">
            {isBookmarked ? (<BookmarkCheck className="w-4 h-4 text-[#3974C6]"/>) : (<Bookmark className="w-4 h-4"/>)}
          </button>
        </div>

        {/* Job Title and CTC */}
        <h2 className="text-sm font-bold text-slate-900 mt-2 mb-1">
          {drive.jobTitle}
        </h2>
        <div className="flex items-baseline gap-2 mb-3">
          <span className="text-xl font-black text-[#3974C6] font-tabular">
            ₹{drive.ctcLpa} LPA
          </span>
          <span className="text-xs text-slate-400">CTC</span>
          <span className="text-xs text-slate-300">·</span>
          <span className="text-xs text-slate-500 font-medium">{drive.positionsCount} Openings</span>
        </div>

        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
          {drive.description}
        </p>

        {/* Skills tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {drive.requiredSkills.slice(0, 4).map((sk, idx) => (<span key={idx} className="text-[10px] font-semibold px-2.5 py-0.5 rounded-lg bg-slate-50 text-slate-700 border border-slate-200">
              {sk}
            </span>))}
          {drive.requiredSkills.length > 4 && (<span className="text-[10px] text-slate-400 self-center">
              +{drive.requiredSkills.length - 4} more
            </span>)}
        </div>

        {/* Eligibility Indicator */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs mb-4">
          <div className="flex items-center gap-1.5">
            {eligibility.isEligible ? (<CheckCircle2 className="w-4 h-4 text-emerald-600"/>) : eligibility.status === 'PENDING_VERIFICATION' ? (<AlertTriangle className="w-4 h-4 text-amber-500"/>) : (<XCircle className="w-4 h-4 text-rose-500"/>)}
            <span className="font-bold text-slate-800">
              {eligibility.isEligible ? 'Eligible to Apply' : eligibility.status.replace(/_/g, ' ')}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">
            Min CGPA: {drive.eligibility.minCgpa}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
        <button onClick={() => onOpenDetails(drive)} className="font-bold text-[#3974C6] hover:text-[#2d60a6] flex items-center gap-1 transition-colors cursor-pointer">
          <span>View Full Details</span>
          <ArrowRight className="w-3.5 h-3.5"/>
        </button>

        {hasApplied ? (
          <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600"/>
            Applied
          </span>
        ) : isDeadlinePassed ? (
          <span className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-500 border border-slate-200 font-bold">
            Applications Closed
          </span>
        ) : (
          <button onClick={() => onOpenApply(drive)} className="px-4 py-2 bg-[#3974C6] hover:bg-[#2d60a6] text-white font-bold rounded-xl shadow-2xs transition-all cursor-pointer">
            Apply Now
          </button>
        )}
      </div>
    </div>);
};
