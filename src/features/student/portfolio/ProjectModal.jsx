import React from 'react';
import { Modal } from '../../../components/ui/Modal';
export const ProjectModal = ({ isOpen, onClose, newProject, setNewProject, techInput, setTechInput, onSave }) => {
    return (<Modal isOpen={isOpen} onClose={onClose} title="Add Academic or Personal Project" description="Detail your project architecture and technology stack.">
      <div className="space-y-4 text-xs">
        <div>
          <label className="block font-semibold text-[#182B32] mb-1">Project Title *</label>
          <input type="text" value={newProject.title || ''} onChange={e => setNewProject({ ...newProject, title: e.target.value })} placeholder="e.g. Distributed Event Streamer" className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"/>
        </div>

        <div>
          <label className="block font-semibold text-[#182B32] mb-1">Technologies (comma separated) *</label>
          <input type="text" value={techInput} onChange={e => setTechInput(e.target.value)} placeholder="e.g. TypeScript, Docker, Redis, Kafka" className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"/>
        </div>

        <div>
          <label className="block font-semibold text-[#182B32] mb-1">Description & Impact</label>
          <textarea rows={3} value={newProject.description || ''} onChange={e => setNewProject({ ...newProject, description: e.target.value })} placeholder="Explain system architecture, algorithms used, and throughput or optimization metrics..." className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"/>
        </div>

        <div>
          <label className="block font-semibold text-[#182B32] mb-1">Repository URL</label>
          <input type="url" value={newProject.repoUrl || ''} onChange={e => setNewProject({ ...newProject, repoUrl: e.target.value })} placeholder="https://github.com/..." className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"/>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="px-3 py-1.5 border border-[#E1E5E2] rounded-md text-[#697780] cursor-pointer">
            Cancel
          </button>
          <button onClick={onSave} className="px-4 py-1.5 bg-[#3974C6] text-white font-semibold rounded-md shadow-xs cursor-pointer">
            Add Project
          </button>
        </div>
      </div>
    </Modal>);
};
