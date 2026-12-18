import React from 'react';
import { Modal } from '../../../components/ui/Modal';
import { UploadCloud } from 'lucide-react';
export const ResumeModal = ({ isOpen, onClose, newResumeTitle, setNewResumeTitle, newResumeRole, setNewResumeRole, onSave }) => {
    return (<Modal isOpen={isOpen} onClose={onClose} title="Upload Resume Version" description="Institutional file repository with role categorization.">
      <div className="space-y-4 text-xs">
        <div>
          <label className="block font-semibold text-[#182B32] mb-1">Resume Version Title *</label>
          <input type="text" value={newResumeTitle} onChange={e => setNewResumeTitle(e.target.value)} placeholder="e.g. Aarav_Sharma_FullStack_2026" className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"/>
        </div>

        <div>
          <label className="block font-semibold text-[#182B32] mb-1">Target Job Role</label>
          <input type="text" value={newResumeRole} onChange={e => setNewResumeRole(e.target.value)} placeholder="e.g. Backend Engineer / Cloud Infrastructure" className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"/>
        </div>

        <div className="border-2 border-dashed border-[#E1E5E2] rounded-lg p-6 text-center bg-[#F7F6F2]">
          <UploadCloud className="w-8 h-8 text-[#3974C6] mx-auto mb-2"/>
          <p className="font-semibold text-[#182B32]">PDF Format Supported (Max 5 MB)</p>
          <p className="text-[11px] text-[#697780] mt-1">Portal verification will attach this version to your portfolio.</p>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="px-3 py-1.5 border border-[#E1E5E2] rounded-md text-[#697780] cursor-pointer">
            Cancel
          </button>
          <button onClick={onSave} className="px-4 py-1.5 bg-[#3974C6] text-white font-semibold rounded-md shadow-xs cursor-pointer">
            Add Resume Version
          </button>
        </div>
      </div>
    </Modal>);
};
