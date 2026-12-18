import React from 'react';
import { Modal } from '../../../components/ui/Modal';
import { AlertTriangle } from 'lucide-react';
export const ApplyDriveModal = ({ isOpen, onClose, selectedDrive, activeStudent, selectedResumeId, onSelectResumeId, onConfirmApply }) => {
    return (<Modal isOpen={isOpen} onClose={onClose} title={`Confirm Application: ${selectedDrive.companyName}`} description={`Applying for ${selectedDrive.jobTitle}`}>
      <div className="space-y-4 text-xs">
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5"/>
            <p className="leading-relaxed">
              <strong>Application Snapshot Notice:</strong> When you submit, an immutable snapshot of your academic record, CGPA ({Number(activeStudent?.cgpa || 0).toFixed(2)}), skills, and selected resume is permanently saved. Subsequent portfolio edits will not alter this application record.
            </p>
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-800 mb-1.5">
            Select Resume Version to Attach *
          </label>
          <div className="space-y-2">
            {(activeStudent?.resumes && activeStudent.resumes.length > 0) ? (
              activeStudent.resumes.map(r => (<label key={r.id} className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${selectedResumeId === r.id ? 'bg-[#EFF5FF] border-[#3974C6]' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex items-center gap-2.5">
                  <input type="radio" name="resumeChoice" checked={selectedResumeId === r.id} onChange={() => onSelectResumeId(r.id)} className="text-[#3974C6] focus:ring-[#3974C6]"/>
                  <div>
                    <p className="font-bold text-slate-900">{r.title}</p>
                    <p className="text-[11px] text-slate-500">{r.fileName} · {r.targetRole || 'General'}</p>
                  </div>
                </div>
                {r.isDefault && (<span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[#3974C6] text-white">
                    Default
                  </span>)}
              </label>))
            ) : (
              <label className="p-3.5 rounded-xl border flex items-center justify-between bg-[#EFF5FF] border-[#3974C6]">
                <div className="flex items-center gap-2.5">
                  <input type="radio" name="resumeChoice" checked={true} readOnly className="text-[#3974C6]"/>
                  <div>
                    <p className="font-bold text-slate-900">Standard Institutional Portfolio</p>
                    <p className="text-[11px] text-slate-500">Live verified student portfolio resume</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[#3974C6] text-white">
                  Default
                </span>
              </label>
            )}
          </div>
        </div>

        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-500">
          By confirming, you commit to attend scheduled rounds and honor institutional placement rules.
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button onClick={onClose} className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer">
            Cancel
          </button>
          <button onClick={onConfirmApply} className="px-5 py-2 bg-[#3974C6] hover:bg-[#2d60a6] text-white font-bold rounded-xl shadow-xs transition-all cursor-pointer">
            Submit Application Snapshot
          </button>
        </div>
      </div>
    </Modal>);
};
