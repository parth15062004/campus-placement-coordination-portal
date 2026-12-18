import React, { useState } from 'react';
import { Plus, Trash2, FileCode, ExternalLink, Edit3, Check, X } from 'lucide-react';

export const SkillsProjectsTab = ({
    profile,
    setProfile,
    updateStudentProfile,
    onOpenProjectModal,
    onDeleteProject,
    showToast
}) => {
    // Independent section states
    const [isEditingSkills, setIsEditingSkills] = useState(false);
    const [draftSkills, setDraftSkills] = useState(profile.skills || []);
    const [skillInput, setSkillInput] = useState('');

    const [isEditingProjects, setIsEditingProjects] = useState(false);

    // Handlers for Technical Skills
    const handleStartEditSkills = () => {
        setDraftSkills([...(profile.skills || [])]);
        setSkillInput('');
        setIsEditingSkills(true);
    };

    const handleCancelEditSkills = () => {
        setDraftSkills([...(profile.skills || [])]);
        setSkillInput('');
        setIsEditingSkills(false);
    };

    const handleAddDraftSkill = () => {
        const trimmed = skillInput.trim();
        if (!trimmed) return;
        if (draftSkills.some(s => s.toLowerCase() === trimmed.toLowerCase())) {
            showToast?.({ type: 'warning', title: 'Duplicate Skill', message: `${trimmed} is already in your skills list.` });
            return;
        }
        setDraftSkills([...draftSkills, trimmed]);
        setSkillInput('');
    };

    const handleRemoveDraftSkill = (skillToRemove) => {
        setDraftSkills(draftSkills.filter(s => s !== skillToRemove));
    };

    const handleSaveSkills = () => {
        const updated = {
            ...profile,
            skills: draftSkills
        };
        setProfile(updated);
        updateStudentProfile(updated);
        setIsEditingSkills(false);
        showToast?.({
            type: 'success',
            title: 'Technical Skills Saved',
            message: 'Your skills list has been updated successfully.'
        });
    };

    const displayedSkills = isEditingSkills ? draftSkills : (profile.skills || []);

    return (
        <div className="space-y-6">
            {/* Technical Skills Section */}
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 mb-4 gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-[#182B32]">
                            Technical Skills & Competencies
                        </h3>
                        <p className="text-xs text-[#697780] mt-0.5">
                            Programming languages, frameworks, cloud platforms, and core engineering proficiencies
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                        {!isEditingSkills ? (
                            <button
                                type="button"
                                onClick={handleStartEditSkills}
                                className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Edit3 className="w-3.5 h-3.5 text-[#3974C6]" />
                                <span>Edit Skills</span>
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleCancelEditSkills}
                                    className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSaveSkills}
                                    className="px-4 py-1.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Check className="w-4 h-4" />
                                    <span>Save Skills</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Skills Pills */}
                <div className="flex flex-wrap gap-2 mb-4">
                    {displayedSkills.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No skills listed yet. Click "Edit Skills" to add competencies.</p>
                    ) : (
                        displayedSkills.map((skill, idx) => (
                            <span
                                key={idx}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E5EEE8] text-[#182B32] text-xs font-medium border border-[#C2D6CC]"
                            >
                                <span>{skill}</span>
                                {isEditingSkills && (
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveDraftSkill(skill)}
                                        className="text-[#697780] hover:text-[#B94C45] hover:bg-slate-200/60 rounded-full w-4 h-4 flex items-center justify-center cursor-pointer transition-colors"
                                        title="Remove skill"
                                    >
                                        ×
                                    </button>
                                )}
                            </span>
                        ))
                    )}
                </div>

                {/* Add Skill Input - only visible during edit mode */}
                {isEditingSkills && (
                    <div className="flex gap-2 max-w-md pt-2 border-t border-slate-100">
                        <input
                            type="text"
                            value={skillInput}
                            onChange={e => setSkillInput(e.target.value)}
                            onKeyDown={e => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddDraftSkill();
                                }
                            }}
                            placeholder="e.g. Next.js, Kubernetes, GraphQL..."
                            className="flex-1 text-xs px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:border-[#3974C6] focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                        />
                        <button
                            type="button"
                            onClick={handleAddDraftSkill}
                            className="px-4 py-2 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
                        >
                            Add to List
                        </button>
                    </div>
                )}
            </div>

            {/* Projects Section */}
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 mb-4 gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-[#182B32]">
                            Key Academic & Engineering Projects
                        </h3>
                        <p className="text-xs text-[#697780] mt-0.5">
                            Showcase practical applications, systems, capstone prototypes, or open-source repositories
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                        {!isEditingProjects ? (
                            <button
                                type="button"
                                onClick={() => setIsEditingProjects(true)}
                                className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Edit3 className="w-3.5 h-3.5 text-[#3974C6]" />
                                <span>Edit Projects</span>
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={onOpenProjectModal}
                                    className="px-3.5 py-1.5 bg-[#EFF5FF] border border-[#BDD5F8] text-[#3974C6] hover:bg-[#dbeafe] text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Add Project</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsEditingProjects(false);
                                        showToast?.({ type: 'info', title: 'Projects Finalized', message: 'Projects list view updated.' });
                                    }}
                                    className="px-4 py-1.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Check className="w-4 h-4" />
                                    <span>Done</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {profile.projects?.length === 0 ? (
                    <div className="text-xs text-[#697780] py-8 text-center bg-[#F7F6F2] rounded-xl border border-[#E1E5E2]">
                        <p className="font-bold text-[#182B32]">No Projects Added Yet</p>
                        <p className="mt-1">Click "Edit Projects" to showcase your software engineering and systems experience.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {profile.projects?.map(proj => (
                            <div
                                key={proj.id}
                                className="p-4.5 rounded-xl border border-[#E1E5E2] bg-[#F7F6F2] flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2">
                                        <h4 className="text-xs font-bold text-[#182B32]">{proj.title}</h4>
                                        {isEditingProjects && (
                                            <button
                                                type="button"
                                                onClick={() => onDeleteProject(proj.id)}
                                                className="text-[#94A3B8] hover:text-[#B94C45] p-1 rounded-md transition-colors cursor-pointer"
                                                title="Delete project"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-xs text-[#697780] mt-1.5 leading-relaxed">
                                        {proj.description}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5 mt-3">
                                        {proj.technologies?.map((t, idx) => (
                                            <span
                                                key={idx}
                                                className="text-[10px] font-medium px-2 py-0.5 rounded bg-white text-[#182B32] border border-[#E1E5E2]"
                                            >
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-4 pt-3 border-t border-[#E1E5E2] flex items-center gap-3 text-xs">
                                    {proj.repoUrl && (
                                        <a
                                            href={proj.repoUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-[#3974C6] font-semibold hover:underline flex items-center gap-1"
                                        >
                                            <FileCode className="w-3.5 h-3.5" />
                                            <span>Code Repository</span>
                                        </a>
                                    )}
                                    {proj.liveUrl && (
                                        <a
                                            href={proj.liveUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-[#3974C6] font-semibold hover:underline flex items-center gap-1"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" />
                                            <span>Live Application</span>
                                        </a>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
