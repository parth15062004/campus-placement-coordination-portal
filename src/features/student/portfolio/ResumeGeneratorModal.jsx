import React, { useState, useEffect } from 'react';
import { ResumePreview } from './ResumePreview';
import { printResumeDocument } from '../../../services/resumePrintService';
import { Printer, Check, X, Eye, Layers } from 'lucide-react';

export const ResumeGeneratorModal = ({
    isOpen,
    onClose,
    profile,
    editingResume = null,
    onSaveVersion,
    showToast
}) => {
    const [versionName, setVersionName] = useState('');
    const [targetRole, setTargetRole] = useState('Software Development Engineer');
    const [selectedProjectIds, setSelectedProjectIds] = useState([]);
    const [activeTab, setActiveTab] = useState('configure'); // 'configure' | 'preview'

    useEffect(() => {
        if (isOpen) {
            if (editingResume) {
                setVersionName(editingResume.title || editingResume.versionName || '');
                setTargetRole(editingResume.targetRole || 'Software Development Engineer');
                setSelectedProjectIds(editingResume.selectedProjectIds || (profile.projects || []).map(p => p.id));
            } else {
                setVersionName(`Resume v${(profile.resumes || []).length + 1} - SDE`);
                setTargetRole('Software Development Engineer');
                // By default select all existing projects
                setSelectedProjectIds((profile.projects || []).map(p => p.id));
            }
            setActiveTab('configure');
        }
    }, [isOpen, editingResume, profile]);

    if (!isOpen) return null;

    const availableProjects = profile.projects || [];

    const handleToggleProject = (id) => {
        setSelectedProjectIds(prev => 
            prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]
        );
    };

    const handleSelectAllProjects = () => {
        setSelectedProjectIds(availableProjects.map(p => p.id));
    };

    const handleClearProjects = () => {
        setSelectedProjectIds([]);
    };

    // Prepare filtered resume snapshot data
    const previewData = {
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
        projects: availableProjects.filter(p => selectedProjectIds.includes(p.id)),
        internships: profile.internships || [],
        certifications: profile.certifications || [],
        codingProfiles: profile.codingProfiles || []
    };

    const handleSave = (e) => {
        e.preventDefault();
        const trimmedName = versionName.trim();
        if (!trimmedName) {
            showToast?.({
                type: 'warning',
                title: 'Version Name Required',
                message: 'Please provide a descriptive name for this resume version.'
            });
            return;
        }

        const now = new Date();
        const formattedDate = now.toISOString().split('T')[0];

        const versionData = {
            id: editingResume ? editingResume.id : `res_${Date.now()}`,
            title: trimmedName,
            versionName: trimmedName,
            fileName: `${trimmedName.replace(/\s+/g, '_')}.pdf`,
            targetRole: targetRole.trim() || 'Software Development Engineer',
            uploadedAt: editingResume?.uploadedAt || formattedDate,
            updatedAt: formattedDate,
            isDefault: editingResume ? editingResume.isDefault : (profile.resumes?.length === 0),
            selectedProjectIds,
            snapshot: previewData
        };

        onSaveVersion(versionData);
        onClose();
    };

    const handleExportPDF = () => {
        printResumeDocument(previewData);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                    <div>
                        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                            <Layers className="w-5 h-5 text-[#3974C6]" />
                            {editingResume ? 'Edit Resume Version' : 'Generate Professional ATS Resume'}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Standard single-template ATS layout generated directly from your verified portfolio records.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Tab Switcher for Mobile / Small Screens */}
                        <div className="flex items-center bg-slate-200/80 p-0.5 rounded-lg text-xs font-semibold">
                            <button
                                type="button"
                                onClick={() => setActiveTab('configure')}
                                className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                                    activeTab === 'configure' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Setup
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('preview')}
                                className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-1 cursor-pointer ${
                                    activeTab === 'preview' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Preview</span>
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Body: Split View (Configure & Live Preview) */}
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        
                        {/* Left Configuration Panel */}
                        <div className={`space-y-5 lg:col-span-5 ${activeTab === 'preview' ? 'hidden lg:block' : 'block'}`}>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Resume Version Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={versionName}
                                    onChange={e => setVersionName(e.target.value)}
                                    placeholder="e.g. Software Developer Resume"
                                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#3974C6] focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                                />
                                <span className="text-[10px] text-slate-400 mt-1 block">
                                    E.g., "Full Stack SDE", "Backend Engineer", "Internship Resume"
                                </span>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                    Target Role / Specialization
                                </label>
                                <input
                                    type="text"
                                    value={targetRole}
                                    onChange={e => setTargetRole(e.target.value)}
                                    placeholder="e.g. Software Development Engineer"
                                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-hidden focus:border-[#3974C6] focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                                />
                            </div>

                            {/* Project Selection with Checkboxes */}
                            <div className="pt-3 border-t border-slate-100">
                                <div className="flex items-center justify-between mb-2">
                                    <div>
                                        <h3 className="text-xs font-bold text-slate-900">
                                            Select Portfolio Projects
                                        </h3>
                                        <p className="text-[11px] text-slate-500">
                                            Tailor this version by including relevant projects ({selectedProjectIds.length}/{availableProjects.length})
                                        </p>
                                    </div>
                                    {availableProjects.length > 0 && (
                                        <div className="flex items-center gap-2 text-[10px] font-bold text-[#3974C6]">
                                            <button
                                                type="button"
                                                onClick={handleSelectAllProjects}
                                                className="hover:underline cursor-pointer"
                                            >
                                                Select All
                                            </button>
                                            <span>·</span>
                                            <button
                                                type="button"
                                                onClick={handleClearProjects}
                                                className="hover:underline cursor-pointer"
                                            >
                                                Clear
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {availableProjects.length === 0 ? (
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center text-xs text-slate-500">
                                        No projects in your portfolio yet. Add projects in the Skills & Projects tab to highlight them on your resume.
                                    </div>
                                ) : (
                                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                        {availableProjects.map(proj => {
                                            const isSelected = selectedProjectIds.includes(proj.id);
                                            return (
                                                <label
                                                    key={proj.id}
                                                    className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                                                        isSelected 
                                                            ? 'bg-[#EFF5FF] border-[#BDD5F8]' 
                                                            : 'bg-white border-slate-200 hover:border-slate-300'
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={() => handleToggleProject(proj.id)}
                                                        className="mt-0.5 rounded text-[#3974C6] focus:ring-[#3974C6]"
                                                    />
                                                    <div className="flex-1 text-xs leading-snug">
                                                        <div className="font-bold text-slate-900">{proj.title}</div>
                                                        {proj.technologies && (
                                                            <div className="text-[10px] text-slate-500 mt-0.5">
                                                                {proj.technologies.slice(0, 4).join(', ')}
                                                            </div>
                                                        )}
                                                        <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                                                            {proj.description}
                                                        </p>
                                                    </div>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Template Notice */}
                            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                                <p className="font-bold text-slate-800">Fixed ATS Resume Standard</p>
                                <p>
                                    Includes your verified academics, skills, selected projects, internships, and coding platform rankings in a clean single-column format.
                                </p>
                            </div>
                        </div>

                        {/* Right Live ATS Document Preview Panel */}
                        <div className={`lg:col-span-7 bg-slate-100/90 rounded-2xl p-3 sm:p-4 border border-slate-200 ${activeTab === 'configure' ? 'hidden lg:block' : 'block'}`}>
                            <div className="flex items-center justify-between mb-2 px-1">
                                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                    Document Preview (ATS-Friendly)
                                </span>
                                <span className="text-[10px] text-slate-400">
                                    A4 Portrait Standard
                                </span>
                            </div>
                            
                            <div className="max-h-[60vh] overflow-y-auto bg-white rounded-xl shadow-xs border border-slate-200 p-2 sm:p-4">
                                <ResumePreview resumeData={previewData} />
                            </div>
                        </div>

                    </div>
                </div>

                {/* Footer Controls */}
                <div className="px-6 py-3.5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50">
                    <button
                        type="button"
                        onClick={handleExportPDF}
                        className="w-full sm:w-auto px-4 py-2 border border-slate-200 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                        <Printer className="w-3.5 h-3.5 text-slate-600" />
                        <span>Print / Export PDF</span>
                    </button>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={handleSave}
                            className="px-5 py-2 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                            <Check className="w-4 h-4" />
                            <span>Save Version</span>
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};
