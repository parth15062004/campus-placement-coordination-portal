import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePlacement } from '../../context/PlacementContext';
import { apiClient } from '../../services/apiClient';
import { calculateProfileCompleteness } from '../../utils/rules';
import { GraduationCap, Briefcase, Code, FileText, Check, Settings, User, Camera, Code2 } from 'lucide-react';
import { PersonalInfoTab } from '../../features/student/portfolio/PersonalInfoTab';
import { AcademicHistoryTab } from '../../features/student/portfolio/AcademicHistoryTab';
import { SkillsProjectsTab } from '../../features/student/portfolio/SkillsProjectsTab';
import { ExperienceTab } from '../../features/student/portfolio/ExperienceTab';
import { CodingProfilesTab } from '../../features/student/portfolio/CodingProfilesTab';
import { ResumesDocsTab } from '../../features/student/portfolio/ResumesDocsTab';
import { PreferencesTab } from '../../features/student/portfolio/PreferencesTab';
import { ProjectModal } from '../../features/student/portfolio/ProjectModal';
import { InternshipModal } from '../../features/student/portfolio/InternshipModal';

export const StudentPortfolio = () => {
    const { currentUser, studentProfile, updateStudentProfile, showToast } = usePlacement();
    const [searchParams, setSearchParams] = useSearchParams();
    const tabParam = searchParams.get('tab');
    
    const [activeTab, setActiveTab] = useState(tabParam || 'personal');
    const photoInputRef = useRef(null);

    // Sync tab if query param changes
    useEffect(() => {
        if (tabParam && ['personal', 'academic', 'skills_projects', 'experience', 'preferences', 'coding_profiles', 'resumes_docs', 'resumes'].includes(tabParam)) {
            setActiveTab(tabParam === 'resumes' ? 'resumes_docs' : tabParam);
        }
    }, [tabParam]);

    const handleTabChange = (tabKey) => {
        setActiveTab(tabKey);
        setSearchParams({ tab: tabKey });
    };

    // Working state copied from context
    const [profile, setProfile] = useState(() => {
        if (studentProfile) return studentProfile;
        return {
            id: currentUser?.studentProfileId || currentUser?.id || 'pending',
            studentId: currentUser?.studentId || currentUser?.prnNumber || '',
            userId: currentUser?.id,
            name: currentUser?.name || '',
            email: currentUser?.email || '',
            personalEmail: '',
            phone: currentUser?.phone || '',
            alternatePhone: '',
            photoUrl: currentUser?.photoUrl,
            gender: 'MALE',
            dateOfBirth: '2004-05-14',
            bloodGroup: 'B+',
            category: 'General (Open)',
            nationality: 'Indian',
            currentAddress: '',
            permanentAddress: '',
            city: 'Pune',
            state: 'Maharashtra',
            pincode: '412105',
            department: currentUser?.department || 'Computer Science and Engineering',
            degree: currentUser?.degree || 'B.Tech',
            graduationBatch: currentUser?.graduationBatch || 2026,
            cgpa: currentUser?.cgpa || 0,
            tenthPercentage: 0,
            tenthBoard: '',
            twelfthPercentage: 0,
            twelfthBoard: '',
            activeBacklogs: 0,
            historicalBacklogs: 0,
            isDocumentVerified: true,
            placementStatus: 'SEEKING',
            semesters: [
                { semester: 1, sgpa: '', creditsEarned: 22 },
                { semester: 2, sgpa: '', creditsEarned: 22 },
                { semester: 3, sgpa: '', creditsEarned: 24 },
                { semester: 4, sgpa: '', creditsEarned: 24 },
                { semester: 5, sgpa: '', creditsEarned: 22 },
                { semester: 6, sgpa: '', creditsEarned: 22 },
                { semester: 7, sgpa: '', creditsEarned: 20 },
                { semester: 8, sgpa: '', creditsEarned: 20 }
            ],
            skills: [],
            projects: [],
            internships: [],
            certifications: [],
            achievements: [],
            codingProfiles: [],
            resumes: [],
            documents: [],
            preferences: {
                preferredRoles: ['Software Engineer'],
                preferredLocations: ['Pune', 'Bengaluru'],
                expectedCtcMin: 7.0
            },
            visibilitySettings: {
                visibleToAllRecruiters: true,
                showPhoneToRecruiters: true,
                showAcademicPercentages: true
            },
            bookmarkedDriveIds: []
        };
    });

    // Sync from context when context changes
    useEffect(() => {
        if (studentProfile) {
            setProfile(studentProfile);
        } else if (currentUser) {
            setProfile(prev => ({
                ...prev,
                name: currentUser.name || prev?.name || '',
                email: currentUser.email || prev?.email || '',
                department: currentUser.department || prev?.department || 'Computer Science and Engineering',
                studentId: currentUser.studentId || currentUser.prnNumber || prev?.studentId || ''
            }));
        }
    }, [studentProfile, currentUser]);

    // Modals
    const [projectModalOpen, setProjectModalOpen] = useState(false);
    const [newProject, setNewProject] = useState({
        title: '',
        technologies: [],
        description: '',
        repoUrl: '',
        liveUrl: ''
    });
    const [techInput, setTechInput] = useState('');

    const [internshipModalOpen, setInternshipModalOpen] = useState(false);
    const [newInternship, setNewInternship] = useState({
        company: '',
        role: '',
        location: '',
        duration: '',
        description: ''
    });

    const completeness = calculateProfileCompleteness({
        hasPersonalInfo: Boolean(profile.name && profile.email && profile.phone),
        hasAcademicInfo: Boolean(profile.department && profile.cgpa),
        hasResume: Boolean(profile.resumes?.length > 0),
        skillsCount: profile.skills?.length || 0,
        projectsCount: profile.projects?.length || 0,
        hasCodingProfiles: Boolean(profile.codingProfiles?.length > 0),
        hasCertifications: Boolean(profile.certifications?.length > 0)
    });

    const handleSaveProfile = () => {
        updateStudentProfile(profile);
        showToast?.({
            type: 'success',
            title: 'Portfolio Saved',
            message: 'All current portfolio updates have been saved.'
        });
    };

    const handleSaveProject = () => {
        if (!newProject.title?.trim()) return;
        const project = {
            id: `proj_${Date.now()}`,
            title: newProject.title.trim(),
            technologies: techInput ? techInput.split(',').map(t => t.trim()).filter(Boolean) : ['React', 'Node.js'],
            description: newProject.description?.trim() || '',
            repoUrl: newProject.repoUrl?.trim() || '',
            liveUrl: newProject.liveUrl?.trim() || ''
        };
        const updated = { ...profile, projects: [...(profile.projects || []), project] };
        setProfile(updated);
        updateStudentProfile(updated);
        setProjectModalOpen(false);
        setNewProject({ title: '', technologies: [], description: '', repoUrl: '', liveUrl: '' });
        setTechInput('');
        showToast?.({ type: 'success', title: 'Project Added', message: 'Project added to your portfolio.' });
    };

    const handleDeleteProject = (id) => {
        const updated = { ...profile, projects: (profile.projects || []).filter(p => p.id !== id) };
        setProfile(updated);
        updateStudentProfile(updated);
        showToast?.({ type: 'info', title: 'Project Removed', message: 'Project has been deleted.' });
    };

    const handleSaveInternship = () => {
        if (!newInternship.company?.trim()) return;
        const item = {
            id: `intern_${Date.now()}`,
            company: newInternship.company.trim(),
            role: newInternship.role?.trim() || 'Software Engineering Intern',
            location: newInternship.location?.trim() || 'Pune',
            duration: newInternship.duration?.trim() || '2 Months',
            description: newInternship.description?.trim() || ''
        };
        const updated = { ...profile, internships: [...(profile.internships || []), item] };
        setProfile(updated);
        updateStudentProfile(updated);
        setInternshipModalOpen(false);
        setNewInternship({ company: '', role: '', location: '', duration: '', description: '' });
        showToast?.({ type: 'success', title: 'Internship Added', message: 'Work experience entry added.' });
    };

    const resolvePhotoUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        return `http://localhost:5000${url.startsWith('/') ? '' : '/'}${url}`;
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const validFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (!validFormats.includes(file.type.toLowerCase())) {
            showToast?.({
                type: 'warning',
                title: 'Unsupported Format',
                message: 'Please select a valid image file (JPG, JPEG, PNG, or WebP).'
            });
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showToast?.({ type: 'warning', title: 'File Too Large', message: 'Please select an image smaller than 5 MB.' });
            return;
        }

        try {
            const formData = new FormData();
            formData.append('photo', file);
            const res = await apiClient.upload('/students/me/photo', formData);
            if (res?.success && res.data?.photoUrl) {
                const photoUrl = res.data.photoUrl;
                const updated = { ...profile, photoUrl, photoStorageKey: res.data.storageKey };
                setProfile(updated);
                if (updateStudentProfile) {
                    await updateStudentProfile(updated);
                }
                showToast?.({ type: 'success', title: 'Photograph Updated', message: 'Your profile photo has been updated and processed.' });
            } else {
                throw new Error(res?.message || 'Failed to upload photo');
            }
        } catch (err) {
            console.warn('[StudentPortfolio] API photo upload fallback to local preview:', err.message);
            const reader = new FileReader();
            reader.onloadend = () => {
                const dataUrl = reader.result;
                const updated = { ...profile, photoUrl: dataUrl };
                setProfile(updated);
                updateStudentProfile?.(updated);
                showToast?.({ type: 'success', title: 'Photograph Updated', message: 'Your profile photo has been updated.' });
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="space-y-6">
            {/* Hidden file input for photo upload */}
            <input
                type="file"
                ref={photoInputRef}
                onChange={handlePhotoUpload}
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
            />

            {/* Portfolio Header Card */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                        <div className="relative group shrink-0">
                            {profile.photoUrl ? (
                                <img
                                    src={resolvePhotoUrl(profile.photoUrl)}
                                    alt={profile.name}
                                    className="w-16 h-16 rounded-2xl object-cover ring-4 ring-[#EFF5FF] shadow-xs border border-slate-200"
                                />
                            ) : (
                                <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 text-slate-500 flex flex-col items-center justify-center text-xs font-bold shrink-0 ring-4 ring-[#EFF5FF] shadow-xs">
                                    <User className="w-6 h-6 text-slate-400" />
                                    <span className="text-[10px] text-slate-600 mt-0.5">
                                        {(profile.name || 'User').split(' ').map(n => n[0]).slice(0, 2).join('')}
                                    </span>
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={() => photoInputRef.current?.click()}
                                title="Upload or change photograph"
                                className="absolute -bottom-1 -right-1 p-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 hover:text-[#3974C6] shadow-xs hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                                <Camera className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        <div>
                            <h1 className="text-xl sm:text-2xl font-black text-slate-900">{profile.name}</h1>
                            <p className="text-xs text-slate-500 mt-1 font-medium">
                                {profile.degree} in {profile.department} · Batch of {profile.graduationBatch}
                            </p>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2">
                                <span>PRN: <strong className="text-slate-900 font-mono font-bold">{profile.studentId}</strong></span>
                                <span>·</span>
                                <span>Email: <strong className="text-slate-900 font-medium">{profile.email}</strong></span>
                                <span>·</span>
                                <span>CGPA: <strong className="text-[#3974C6] font-bold font-tabular">{Number(profile.cgpa || 0).toFixed(2)}</strong></span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-center">
                        <button
                            type="button"
                            onClick={handleSaveProfile}
                            className="px-5 py-2.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                            <Check className="w-4 h-4" />
                            <span>Save Changes</span>
                        </button>
                    </div>
                </div>

                {/* Completeness bar */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                        <span className="font-bold text-slate-800">Profile Completeness:</span>
                        <div className="w-44 bg-slate-200 h-2.5 rounded-full overflow-hidden">
                            <div
                                className="bg-gradient-to-r from-[#3974C6] to-cyan-500 h-full rounded-full transition-all duration-300"
                                style={{ width: `${completeness.percentage}%` }}
                            />
                        </div>
                        <span className="font-extrabold text-[#3974C6] font-tabular">{completeness.percentage}%</span>
                    </div>
                    <span className="text-slate-400 font-medium">
                        Complete all sections to maximize your company drive shortlisting eligibility
                    </span>
                </div>
            </div>

            {/* Tabs Bar: Strict Order with Coding Profiles immediately before Resumes */}
            <div className="flex items-center gap-1.5 p-1.5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-x-auto">
                <button
                    type="button"
                    onClick={() => handleTabChange('personal')}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                        activeTab === 'personal'
                            ? 'bg-[#3974C6] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                >
                    <User className="w-4 h-4" />
                    <span>Personal Details</span>
                </button>

                <button
                    type="button"
                    onClick={() => handleTabChange('academic')}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                        activeTab === 'academic'
                            ? 'bg-[#3974C6] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                >
                    <GraduationCap className="w-4 h-4" />
                    <span>Academic & Marks</span>
                </button>

                <button
                    type="button"
                    onClick={() => handleTabChange('skills_projects')}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                        activeTab === 'skills_projects'
                            ? 'bg-[#3974C6] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                >
                    <Code className="w-4 h-4" />
                    <span>Skills & Projects ({profile.projects?.length || 0})</span>
                </button>

                <button
                    type="button"
                    onClick={() => handleTabChange('experience')}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                        activeTab === 'experience'
                            ? 'bg-[#3974C6] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                >
                    <Briefcase className="w-4 h-4" />
                    <span>Work & Experience ({profile.internships?.length || 0})</span>
                </button>

                <button
                    type="button"
                    onClick={() => handleTabChange('preferences')}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                        activeTab === 'preferences'
                            ? 'bg-[#3974C6] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                >
                    <Settings className="w-4 h-4" />
                    <span>Preferences & Visibility</span>
                </button>

                {/* Tab 6: Coding Profiles (Placed immediately BEFORE Resumes) */}
                <button
                    type="button"
                    onClick={() => handleTabChange('coding_profiles')}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                        activeTab === 'coding_profiles'
                            ? 'bg-[#3974C6] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                >
                    <Code2 className="w-4 h-4" />
                    <span>Coding Profiles ({profile.codingProfiles?.length || 0})</span>
                </button>

                {/* Tab 7: Resumes */}
                <button
                    type="button"
                    onClick={() => handleTabChange('resumes_docs')}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                        (activeTab === 'resumes_docs' || activeTab === 'resumes')
                            ? 'bg-[#3974C6] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                >
                    <FileText className="w-4 h-4" />
                    <span>Resumes ({profile.resumes?.length || 0})</span>
                </button>
            </div>

            {/* Tab Panels */}
            {activeTab === 'personal' && (
                <PersonalInfoTab
                    profile={profile}
                    setProfile={setProfile}
                    photoInputRef={photoInputRef}
                    updateStudentProfile={updateStudentProfile}
                    showToast={showToast}
                />
            )}

            {activeTab === 'academic' && (
                <AcademicHistoryTab
                    profile={profile}
                    setProfile={setProfile}
                    updateStudentProfile={updateStudentProfile}
                    showToast={showToast}
                />
            )}

            {activeTab === 'skills_projects' && (
                <SkillsProjectsTab
                    profile={profile}
                    setProfile={setProfile}
                    updateStudentProfile={updateStudentProfile}
                    onOpenProjectModal={() => setProjectModalOpen(true)}
                    onDeleteProject={handleDeleteProject}
                    showToast={showToast}
                />
            )}

            {activeTab === 'experience' && (
                <ExperienceTab
                    profile={profile}
                    setProfile={setProfile}
                    updateStudentProfile={updateStudentProfile}
                    onOpenInternshipModal={() => setInternshipModalOpen(true)}
                    showToast={showToast}
                />
            )}

            {activeTab === 'preferences' && (
                <PreferencesTab
                    profile={profile}
                    setProfile={setProfile}
                    updateStudentProfile={updateStudentProfile}
                    showToast={showToast}
                />
            )}

            {activeTab === 'coding_profiles' && (
                <CodingProfilesTab
                    profile={profile}
                    setProfile={setProfile}
                    updateStudentProfile={updateStudentProfile}
                    showToast={showToast}
                />
            )}

            {activeTab === 'resumes_docs' && (
                <ResumesDocsTab
                    profile={profile}
                    setProfile={setProfile}
                    updateStudentProfile={updateStudentProfile}
                    showToast={showToast}
                />
            )}

            {/* Modals */}
            <ProjectModal
                isOpen={projectModalOpen}
                onClose={() => setProjectModalOpen(false)}
                newProject={newProject}
                setNewProject={setNewProject}
                techInput={techInput}
                setTechInput={setTechInput}
                onSave={handleSaveProject}
            />

            <InternshipModal
                isOpen={internshipModalOpen}
                onClose={() => setInternshipModalOpen(false)}
                newInternship={newInternship}
                setNewInternship={setNewInternship}
                onSave={handleSaveInternship}
            />
        </div>
    );
};
