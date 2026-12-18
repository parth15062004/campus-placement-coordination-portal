import React, { useState } from 'react';
import { Plus, Edit3, Check, Trash2, Briefcase } from 'lucide-react';

export const ExperienceTab = ({
    profile,
    setProfile,
    updateStudentProfile,
    onOpenInternshipModal,
    showToast
}) => {
    const [isEditing, setIsEditing] = useState(false);

    const handleDeleteInternship = (internId) => {
        const updatedInternships = (profile.internships || []).filter(i => i.id !== internId);
        const updated = {
            ...profile,
            internships: updatedInternships
        };
        setProfile(updated);
        updateStudentProfile(updated);
        showToast?.({
            type: 'info',
            title: 'Experience Removed',
            message: 'Internship record has been removed.'
        });
    };

    return (
        <div className="space-y-6">
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 mb-4 gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-[#182B32]">
                            Industry Internships & Work Experience
                        </h3>
                        <p className="text-xs text-[#697780] mt-0.5">
                            Professional roles and industrial internships verified for placement eligibility
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                        {!isEditing ? (
                            <button
                                type="button"
                                onClick={() => setIsEditing(true)}
                                className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Edit3 className="w-3.5 h-3.5 text-[#3974C6]" />
                                <span>Edit Experience</span>
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={onOpenInternshipModal}
                                    className="px-3.5 py-1.5 bg-[#EFF5FF] border border-[#BDD5F8] text-[#3974C6] hover:bg-[#dbeafe] text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Add Internship</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsEditing(false);
                                        showToast?.({ type: 'info', title: 'Experience Finalized', message: 'Internship list updated.' });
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

                {profile.internships?.length === 0 ? (
                    <div className="text-xs text-[#697780] py-8 text-center bg-[#F7F6F2] rounded-xl border border-[#E1E5E2]">
                        <Briefcase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        <p className="font-bold text-[#182B32]">No Internships Recorded</p>
                        <p className="mt-1">Click "Edit Experience" to add summer, winter, or industrial training experience.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {profile.internships?.map(intern => (
                            <div
                                key={intern.id}
                                className="p-4.5 rounded-xl border border-[#E1E5E2] bg-[#F7F6F2] flex flex-col justify-between"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h4 className="text-xs font-bold text-[#182B32]">{intern.role}</h4>
                                        <p className="text-xs font-semibold text-[#3974C6]">
                                            {intern.company} · {intern.location}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-[#697780] font-tabular bg-white px-2 py-0.5 rounded border border-[#E1E5E2]">
                                            {intern.duration}
                                        </span>
                                        {isEditing && (
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteInternship(intern.id)}
                                                className="text-[#94A3B8] hover:text-[#B94C45] p-1 rounded-md transition-colors cursor-pointer"
                                                title="Remove internship"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                                {intern.description && (
                                    <p className="text-xs text-[#697780] mt-2 leading-relaxed">
                                        {intern.description}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
