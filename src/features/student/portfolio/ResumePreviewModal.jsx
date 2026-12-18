import React from 'react';
import { ResumePreview } from './ResumePreview';
import { printResumeDocument } from '../../../services/resumePrintService';
import { Printer, X } from 'lucide-react';

export const ResumePreviewModal = ({ isOpen, onClose, resume, profile }) => {
    if (!isOpen || !resume) return null;

    // Use snapshot if available, otherwise reconstruct from profile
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

    const handlePrint = () => {
        printResumeDocument(resumeData);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                    <div>
                        <h2 className="text-base font-extrabold text-slate-900">
                            {resume.title || resume.versionName || 'Resume Preview'}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Target Role: {resume.targetRole || 'Software Development Engineer'} · Uploaded: {resume.uploadedAt || 'Current'}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handlePrint}
                            className="px-3.5 py-1.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                        >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Download / Print PDF</span>
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100">
                    <ResumePreview resumeData={resumeData} />
                </div>

                {/* Footer */}
                <div className="px-6 py-3 border-t border-slate-200 flex justify-end bg-slate-50">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                        Close Preview
                    </button>
                </div>
            </div>
        </div>
    );
};
