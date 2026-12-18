import React, { useState } from 'react';
import { ExternalLink, Plus, Trash2, AlertCircle, Edit3, Check, X } from 'lucide-react';
import { Modal } from '../../../components/common/Modal';

export const CodingProfilesTab = ({
    profile,
    setProfile,
    updateStudentProfile,
    showToast
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [draftProfiles, setDraftProfiles] = useState(profile.codingProfiles || []);
    const [modalOpen, setModalOpen] = useState(false);
    const [newPlatform, setNewPlatform] = useState('LeetCode');
    const [newUsername, setNewUsername] = useState('');
    const [newUrl, setNewUrl] = useState('');
    const [newSolved, setNewSolved] = useState(150);

    const handleStartEdit = () => {
        setDraftProfiles([...(profile.codingProfiles || [])]);
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
        setDraftProfiles([...(profile.codingProfiles || [])]);
        setIsEditing(false);
    };

    const handleSaveProfiles = () => {
        const updated = {
            ...profile,
            codingProfiles: draftProfiles
        };
        setProfile(updated);
        updateStudentProfile(updated);
        setIsEditing(false);
        showToast?.({
            type: 'success',
            title: 'Coding Profiles Saved',
            message: 'Your competitive programming profiles have been updated.'
        });
    };

    const handleAddProfile = (e) => {
        e.preventDefault();
        if (!newUsername.trim() || !newUrl.trim()) return;

        const newProfile = {
            platform: newPlatform,
            username: newUsername.trim(),
            profileUrl: newUrl.trim(),
            solvedCount: Number(newSolved),
            rating: newPlatform === 'LeetCode' ? '1750 (Knight)' : newPlatform === 'Codeforces' ? '1450 (Specialist)' : 'Active Coder',
            isVerifiedDemo: true
        };

        setDraftProfiles(prev => [...prev, newProfile]);
        setModalOpen(false);
        setNewUsername('');
        setNewUrl('');
        showToast?.({
            type: 'info',
            title: 'Profile Added to Draft',
            message: `Linked ${newPlatform} profile. Click "Save Changes" to commit.`
        });
    };

    const handleRemoveProfile = (platform, username) => {
        setDraftProfiles(prev => prev.filter(p => !(p.platform === platform && p.username === username)));
    };

    const displayedProfiles = isEditing ? draftProfiles : (profile.codingProfiles || []);

    return (
        <div className="space-y-6">
            {/* Top Banner / Section Header */}
            <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-base font-bold tracking-tight text-[#182B32]">
                        Competitive Programming & Coding Profiles
                    </h2>
                    <p className="text-xs text-[#697780] mt-0.5">
                        Showcase your algorithm problem-solving rankings on LeetCode, GitHub, CodeChef, and Codeforces to technical interviewers.
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                    {!isEditing ? (
                        <button
                            type="button"
                            onClick={handleStartEdit}
                            className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                            <Edit3 className="w-3.5 h-3.5 text-[#3974C6]" />
                            <span>Edit Coding Profiles</span>
                        </button>
                    ) : (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setModalOpen(true)}
                                className="px-3.5 py-2 bg-[#EFF5FF] border border-[#BDD5F8] text-[#3974C6] hover:bg-[#dbeafe] text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Link Profile</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="px-3 py-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleSaveProfiles}
                                className="px-4 py-2 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Check className="w-4 h-4" />
                                <span>Save Changes</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Info notice */}
            <div className="p-3.5 bg-[#EFF5FF] border border-[#BDD5F8] rounded-xl text-xs text-slate-700 flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#3974C6] shrink-0" />
                <span>
                    <strong className="text-slate-900">Recruiter Visibility:</strong> Linked profiles and verified statistics are directly viewable by corporate recruiters and interviewers during drive shortlisting and resume screening.
                </span>
            </div>

            {/* Profiles Grid */}
            {displayedProfiles.length === 0 ? (
                <div className="bg-white border border-[#E1E5E2] rounded-xl p-8 text-center text-xs text-[#697780]">
                    <p className="font-bold text-[#182B32]">No Coding Profiles Linked</p>
                    <p className="mt-1">
                        Click "Edit Coding Profiles" to add your LeetCode, GitHub, Codeforces, or CodeChef handles.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {displayedProfiles.map((prof, index) => (
                        <div
                            key={`${prof.platform}-${prof.username}-${index}`}
                            className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-[#3974C6]/60 hover:shadow-md transition-all"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-bold text-sm text-slate-800">{prof.platform}</span>
                                    {isEditing && (
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveProfile(prof.platform, prof.username)}
                                            className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition-colors cursor-pointer"
                                            title="Remove profile"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>

                                <p className="text-xs text-[#697780]">
                                    Handle: <strong className="text-[#182B32] font-mono">{prof.username}</strong>
                                </p>

                                <div className="mt-4 p-3 rounded-xl bg-[#F7F6F2] border border-[#E1E5E2] space-y-1.5 text-xs">
                                    {prof.solvedCount !== undefined && (
                                        <div className="flex justify-between">
                                            <span className="text-[#697780]">Problems Solved:</span>
                                            <strong className="text-[#182B32] font-tabular">{prof.solvedCount}</strong>
                                        </div>
                                    )}
                                    {prof.rating && (
                                        <div className="flex justify-between">
                                            <span className="text-[#697780]">Contest Rating:</span>
                                            <strong className="text-[#387A70] font-tabular">{prof.rating}</strong>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="mt-5 pt-3 border-t border-[#E1E5E2] flex items-center justify-between text-xs">
                                <a
                                    href={prof.profileUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[#3974C6] font-semibold hover:underline flex items-center gap-1"
                                >
                                    <span>Visit Profile</span>
                                    <ExternalLink className="w-3 h-3" />
                                </a>

                                <span className="text-[10px] text-slate-400">
                                    {prof.isVerifiedDemo ? 'Verified' : 'Linked'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Link Profile Modal */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Link Competitive Coding Platform">
                <form onSubmit={handleAddProfile} className="space-y-4 text-xs">
                    <div>
                        <label className="block font-semibold text-[#182B32] mb-1">Select Platform *</label>
                        <select
                            value={newPlatform}
                            onChange={e => {
                                setNewPlatform(e.target.value);
                                if (newUsername) {
                                    if (e.target.value === 'LeetCode') setNewUrl(`https://leetcode.com/${newUsername}`);
                                    else if (e.target.value === 'GitHub') setNewUrl(`https://github.com/${newUsername}`);
                                    else if (e.target.value === 'Codeforces') setNewUrl(`https://codeforces.com/profile/${newUsername}`);
                                    else if (e.target.value === 'CodeChef') setNewUrl(`https://www.codechef.com/users/${newUsername}`);
                                    else if (e.target.value === 'HackerRank') setNewUrl(`https://www.hackerrank.com/${newUsername}`);
                                }
                            }}
                            className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md text-[#182B32]"
                        >
                            <option value="LeetCode">LeetCode</option>
                            <option value="GitHub">GitHub</option>
                            <option value="Codeforces">Codeforces</option>
                            <option value="CodeChef">CodeChef</option>
                            <option value="HackerRank">HackerRank</option>
                        </select>
                    </div>

                    <div>
                        <label className="block font-semibold text-[#182B32] mb-1">Username / Handle *</label>
                        <input
                            type="text"
                            required
                            value={newUsername}
                            onChange={e => {
                                const val = e.target.value;
                                setNewUsername(val);
                                if (newPlatform === 'LeetCode') setNewUrl(`https://leetcode.com/${val}`);
                                else if (newPlatform === 'GitHub') setNewUrl(`https://github.com/${val}`);
                                else if (newPlatform === 'Codeforces') setNewUrl(`https://codeforces.com/profile/${val}`);
                                else if (newPlatform === 'CodeChef') setNewUrl(`https://www.codechef.com/users/${val}`);
                                else if (newPlatform === 'HackerRank') setNewUrl(`https://www.hackerrank.com/${val}`);
                            }}
                            placeholder="e.g. coder_aarav"
                            className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"
                        />
                    </div>

                    <div>
                        <label className="block font-semibold text-[#182B32] mb-1">Profile URL *</label>
                        <input
                            type="url"
                            required
                            value={newUrl}
                            onChange={e => setNewUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md"
                        />
                    </div>

                    <div>
                        <label className="block font-semibold text-[#182B32] mb-1">Solved Problems Count</label>
                        <input
                            type="number"
                            value={newSolved}
                            onChange={e => setNewSolved(Number(e.target.value))}
                            className="w-full px-3 py-2 bg-[#F7F6F2] border border-[#E1E5E2] rounded-md font-tabular text-[#182B32]"
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={() => setModalOpen(false)}
                            className="px-3 py-1.5 border border-[#E1E5E2] rounded-md text-[#697780]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-[#3974C6] hover:bg-[#2d60a6] text-white font-bold rounded-xl shadow-xs transition-colors"
                        >
                            Add to Draft
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
