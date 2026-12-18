import React from 'react';
import { Modal } from '../../../components/ui/Modal';
export const InternshipModal = ({ isOpen, onClose, newInternship, setNewInternship, onSave }) => {
    return (<Modal isOpen={isOpen} onClose={onClose} title="Record Industrial Internship Experience">
      <div className="space-y-4 text-xs">
        <div>
          <label className="block font-semibold text-[#182B32] mb-1">Company / Organization *</label>
          <input type="text" value={newInternship.company || ''} onChange={e => setNewInternship({ ...newInternship, company: e.target.value })} placeholder="e.g. Persistent Systems" className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"/>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#182B32] mb-1">Role Title</label>
            <input type="text" value={newInternship.role || ''} onChange={e => setNewInternship({ ...newInternship, role: e.target.value })} placeholder="Software Engineering Intern" className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"/>
          </div>
          <div>
            <label className="block font-semibold text-[#182B32] mb-1">Duration</label>
            <input type="text" value={newInternship.duration || ''} onChange={e => setNewInternship({ ...newInternship, duration: e.target.value })} placeholder="June 2024 - July 2024" className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"/>
          </div>
        </div>

        <div>
          <label className="block font-semibold text-[#182B32] mb-1">Responsibilities & Outcomes</label>
          <textarea rows={3} value={newInternship.description || ''} onChange={e => setNewInternship({ ...newInternship, description: e.target.value })} placeholder="Work done, modules shipped, technologies applied..." className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"/>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="px-3 py-1.5 border border-[#E1E5E2] rounded-md text-[#697780] cursor-pointer">
            Cancel
          </button>
          <button onClick={onSave} className="px-4 py-1.5 bg-[#3974C6] text-white font-semibold rounded-md shadow-xs cursor-pointer">
            Save Experience
          </button>
        </div>
      </div>
    </Modal>);
};
