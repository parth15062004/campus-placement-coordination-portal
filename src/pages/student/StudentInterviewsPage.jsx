import React from 'react';
import { usePlacement } from '../../context/PlacementContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { mockService } from '../../services/mockService';
import { Calendar, Clock, UserCheck, CheckCircle2 } from 'lucide-react';
export const StudentInterviewsPage = () => {
    const { interviews, drives = [], studentProfile, currentUser } = usePlacement();
    const myIdList = [
        studentProfile?._id,
        studentProfile?.id,
        studentProfile?.studentId,
        studentProfile?.prnNumber,
        studentProfile?.legacyId,
        currentUser?.id,
        currentUser?._id,
        currentUser?.studentProfileId,
        currentUser?.studentId
    ].filter(Boolean).map(String);

    const myInterviews = interviews.filter(i => myIdList.includes(String(i.studentId)) || myIdList.includes(String(i.userId)));
    return (<div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#182B32]">
            My Interview Schedule & Coordination
          </h1>
          <p className="text-xs text-[#697780] mt-1">
            Confirmed interview rounds scheduled with corporate recruitment panels.
          </p>
        </div>
        <span className="text-xs font-semibold text-[#182B32] font-tabular">
          {myInterviews.length} rounds scheduled
        </span>
      </div>

      {/* Interviews List */}
      {myInterviews.length === 0 ? (<div className="bg-white border border-[#E1E5E2] rounded-xl p-12 text-center">
          <Calendar className="w-10 h-10 text-[#94A3B8] mx-auto mb-3"/>
          <h3 className="text-sm font-bold text-[#182B32]">No Interviews Scheduled</h3>
          <p className="text-xs text-[#697780] mt-1 max-w-sm mx-auto">
            Once you qualify in assessment screenings or get shortlisted by companies, your scheduled interview slots will appear here.
          </p>
        </div>) : (<div className="space-y-4">
          {myInterviews.map(inv => {
            const drive = drives.find(d => d.id === inv.driveId);
            const jobRole = inv.roleTitle || drive?.jobTitle || 'Graduate Trainee / Engineer';
            return (
              <div key={inv.id} className="bg-white border border-[#E1E5E2] rounded-xl p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#182B32]">{inv.companyName}</span>
                    <span className="text-xs text-[#697780]">·</span>
                    <StatusBadge status={inv.status}/>
                  </div>

                  <h3 className="text-base font-bold text-[#182B32]">{inv.roundTitle}</h3>

                  <div className="text-xs text-[#697780]">
                    <span className="font-semibold text-slate-700">Role: </span>
                    <span className="font-semibold text-[#182B32]">{jobRole}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#697780]">
                    {inv.scheduledTime ? (
                      <>
                        <span className="flex items-center gap-1 font-semibold text-[#182B32]">
                          <Calendar className="w-3.5 h-3.5 text-[#387A70]"/>
                          {new Date(inv.scheduledTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-[#182B32]">
                          <Clock className="w-3.5 h-3.5 text-[#387A70]"/>
                          {new Date(inv.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({inv.durationMinutes || 45} Mins)
                        </span>
                      </>
                    ) : (
                      <span className="flex items-center gap-1 font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                        <Clock className="w-3.5 h-3.5 text-amber-600"/>
                        Not Scheduled Yet
                      </span>
                    )}

                    {inv.interviewerName && (
                      <span className="flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-[#697780]"/>
                        Interviewer: {inv.interviewerName}
                      </span>
                    )}

                    {inv.mode && (
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 font-medium text-slate-700 border border-slate-200">
                        Mode: {inv.mode}
                      </span>
                    )}
                  </div>

                  {inv.evaluation && (<div className="mt-3 p-3 rounded-lg bg-[#F0FDF4] border border-[#DCFCE7] text-xs">
                      <p className="font-bold text-[#166534] flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4"/>
                        Round Completed · Recommendation: {inv.evaluation.recommendation.replace(/_/g, ' ')}
                      </p>
                      <p className="text-[#14532D] mt-1 leading-relaxed">
                        "{inv.evaluation.detailedFeedback}"
                      </p>
                    </div>)}
                </div>

                <div className="shrink-0 flex flex-col items-start md:items-end gap-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Round Status</span>
                  <StatusBadge status={inv.status}/>
                  {inv.scheduledTime ? (
                    <span className="text-[11px] font-medium text-slate-500">
                      Scheduled Slot
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-amber-600">
                      Awaiting Panel Schedule
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>)}
    </div>);
};
