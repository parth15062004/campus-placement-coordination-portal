import React, { useState } from 'react';
import { FileText, Plus, Eye, Edit3, Trash2, Printer, CheckCircle } from 'lucide-react';
import { ResumeGeneratorModal } from './ResumeGeneratorModal';
import { ResumePreviewModal } from './ResumePreviewModal';
import { printResumeDocument } from '../../../services/resumePrintService';

export const ResumesDocsTab = ({
    profile,
    setProfile,
    updateStudentProfile,
    showToast
}) => {
    const [generatorModalOpen, setGeneratorModalOpen] = useState(false);
    const [editingResume, setEditingResume] = useState(null);
    const [previewModalOpen, setPreviewModalOpen] = useState(false);
    const [previewResume, setPreviewResume] = useState(null);

    const handleOpenGenerate = () => {
        setEditingResume(null);
        setGeneratorModalOpen(true);
    };

    const handleOpenEdit = (resume) => {
        setEditingResume(resume);
        setGeneratorModalOpen(true);
    };

    const handleOpenPreview = (resume) => {
        setPreviewResume(resume);
        setPreviewModalOpen(true);
    };

    const handleSaveVersion = (versionData) => {
        const existingResumes = profile.resumes || [];
        const index = existingResumes.findIndex(r => r.id === versionData.id);
        let updatedResumes;

        if (index >= 0) {
            updatedResumes = existingResumes.map((r, i) => i === index ? versionData : r);
            showToast?.({
                type: 'success',
                title: 'Resume Version Updated',
                message: `Changes to "${versionData.title}" have been saved.`
            });
        } else {
            updatedResumes = [...existingResumes, versionData];
            showToast?.({
                type: 'success',
                title: 'Resume Version Created',
                message: `"${versionData.title}" successfully generated and saved.`
            });
        }

        const updatedProfile = { ...profile, resumes: updatedResumes };
        setProfile(updatedProfile);
        updateStudentProfile(updatedProfile);
    };

    const handleSetDefault = (resId) => {
        const updatedResumes = (profile.resumes || []).map(r => ({
            ...r,
            isDefault: r.id === resId
        }));
        const updatedProfile = { ...profile, resumes: updatedResumes };
        setProfile(updatedProfile);
        updateStudentProfile(updatedProfile);
        showToast?.({
            type: 'info',
            title: 'Default Resume Updated',
            message: 'Set as active default resume for future drive applications.'
        });
    };

    const handleDeleteResume = (resId, title) => {
        if (!window.confirm(`Are you sure you want to delete "${title}"? This cannot be undone.`)) {
            return;
        }
        const updatedResumes = (profile.resumes || []).filter(r => r.id !== resId);
        // If deleted was default and we have others left, make first default
        if (updatedResumes.length > 0 && !updatedResumes.some(r => r.isDefault)) {
            updatedResumes[0].isDefault = true;
        }
        const updatedProfile = { ...profile, resumes: updatedResumes };
        setProfile(updatedProfile);
        updateStudentProfile(updatedProfile);
        showToast?.({
            type: 'info',
            title: 'Resume Deleted',
            message: `"${title}" has been removed from your saved versions.`
        });
    };

    const handleQuickPrint = (resume) => {
        const resumeData = resume.snapshot || {
            name: profile.name,
            email: profile.email,
            personalEmail: profile.personalEmail,
            phone: profile.phone,
            city: profile.city,
            state: profile.state,
            degree: profile.degree || 'B.Tech',
            department: profile.department || 'Computer Science and Engineering',
            graduationBatch: profile.graduationBatch || 2026,
            cgpa: profile.cgpa || 8.5,
            tenthPercentage: profile.tenthPercentage,
            tenthBoard: profile.tenthBoard,
            twelfthPercentage: profile.twelfthPercentage,
            twelfthBoard: profile.twelfthBoard,
            skills: profile.skills || [],
            projects: (profile.projects || []).filter(p => (resume.selectedProjectIds || []).includes(p.id)),
            internships: profile.internships || [],
            certifications: profile.certifications || [],
            codingProfiles: profile.codingProfiles || []
        };
        printResumeDocument(resumeData);
    };

    const resumes = profile.resumes || [];

    return (
        <div className="space-y-6">
            {/* Generated Resumes Section */}
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E1E5E2] gap-3">
                    <div>
                        <h3 className="text-sm font-bold text-[#182B32]">
                            Standard ATS Resume Versions
                        </h3>
                        <p className="text-xs text-[#697780] mt-0.5">
                            Generate and manage tailored resume versions for specific target roles with selected projects.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleOpenGenerate}
                        className="px-4 py-2 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Generate Resume</span>
                    </button>
                </div>

                {resumes.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 bg-[#F7F6F2] rounded-xl border border-[#E1E5E2] mt-4">
                        <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                        <p className="font-bold text-slate-800">No Resume Versions Generated Yet</p>
                        <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">
                            Click "Generate Resume" above to create an ATS-compliant resume configured with your verified portfolio data and selected projects.
                        </p>
                        <button
                            type="button"
                            onClick={handleOpenGenerate}
                            className="mt-4 px-4 py-2 bg-[#3974C6] text-white font-bold rounded-xl text-xs hover:bg-[#2d60a6] transition-colors cursor-pointer"
                        >
                            Generate First Version
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3 mt-4">
                        {resumes.map(res => {
                            const projectCount = res.selectedProjectIds 
                                ? res.selectedProjectIds.length 
                                : (profile.projects || []).length;

                            return (
                                <div
                                    key={res.id}
                                    className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                                        res.isDefault
                                            ? 'bg-[#EFF5FF] border-[#BDD5F8]'
                                            : 'bg-white border-slate-200/90 hover:border-slate-300'
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className={`p-2.5 rounded-xl shrink-0 ${res.isDefault ? 'bg-[#3974C6] text-white' : 'bg-slate-100 text-slate-600'}`}>
                                            <FileText className="w-5 h-5" />
                                        </div>

                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-xs font-bold text-slate-900">
                                                    {res.title || res.versionName}
                                                </span>
                                                {res.isDefault && (
                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#3974C6] text-white flex items-center gap-1">
                                                        <CheckCircle className="w-2.5 h-2.5" />
                                                        Default Application Resume
                                                    </span>
                                                )}
                                            </div>

                                            <p className="text-[11px] text-slate-500 mt-1">
                                                Target Role: <strong className="text-slate-700">{res.targetRole || 'Software Development Engineer'}</strong> · 
                                                Generated: {res.uploadedAt || res.updatedAt || 'Recent'} · 
                                                <span className="text-[#3974C6] font-semibold"> {projectCount} projects included</span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action buttons */}
                                    <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
                                        <button
                                            type="button"
                                            onClick={() => handleOpenPreview(res)}
                                            className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                                            title="Preview ATS Resume"
                                        >
                                            <Eye className="w-3.5 h-3.5 text-slate-500" />
                                            <span>Preview</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleOpenEdit(res)}
                                            className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                                            title="Edit Projects & Name"
                                        >
                                            <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                                            <span>Edit Projects</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleQuickPrint(res)}
                                            className="p-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg transition-colors cursor-pointer shadow-2xs"
                                            title="Print / Export PDF"
                                        >
                                            <Printer className="w-4 h-4 text-slate-600" />
                                        </button>

                                        {!res.isDefault && (
                                            <button
                                                type="button"
                                                onClick={() => handleSetDefault(res.id)}
                                                className="px-2.5 py-1.5 text-xs text-[#3974C6] hover:bg-[#EFF5FF] font-semibold rounded-lg transition-colors cursor-pointer"
                                            >
                                                Set Default
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => handleDeleteResume(res.id, res.title || res.versionName)}
                                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                            title="Delete Version"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Resume Generator Modal */}
            <ResumeGeneratorModal
                isOpen={generatorModalOpen}
                onClose={() => setGeneratorModalOpen(false)}
                profile={profile}
                editingResume={editingResume}
                onSaveVersion={handleSaveVersion}
                showToast={showToast}
            />

            {/* Resume Preview Modal */}
            <ResumePreviewModal
                isOpen={previewModalOpen}
                onClose={() => {
                    setPreviewModalOpen(false);
                    setPreviewResume(null);
                }}
                resume={previewResume}
                profile={profile}
            />
        </div>
    );
};
