import React, { useState } from 'react';
import { Edit3, Check, X, Shield, Sliders } from 'lucide-react';

export const PreferencesTab = ({
    profile,
    setProfile,
    updateStudentProfile,
    showToast
}) => {
    const [isEditing, setIsEditing] = useState(false);

    const [draftPreferences, setDraftPreferences] = useState({
        expectedCtcMin: profile.preferences?.expectedCtcMin || 10,
        preferredLocations: profile.preferences?.preferredLocations || ['Pune', 'Bengaluru'],
        preferredRoles: profile.preferences?.preferredRoles || ['Software Engineer']
    });

    const [draftVisibility, setDraftVisibility] = useState({
        visibleToAllRecruiters: profile.visibilitySettings?.visibleToAllRecruiters ?? true,
        showPhoneToRecruiters: profile.visibilitySettings?.showPhoneToRecruiters ?? true,
        showAcademicPercentages: profile.visibilitySettings?.showAcademicPercentages ?? true
    });

    const handleStartEdit = () => {
        setDraftPreferences({
            expectedCtcMin: profile.preferences?.expectedCtcMin || 10,
            preferredLocations: [...(profile.preferences?.preferredLocations || ['Pune', 'Bengaluru'])],
            preferredRoles: [...(profile.preferences?.preferredRoles || ['Software Engineer'])]
        });
        setDraftVisibility({
            visibleToAllRecruiters: profile.visibilitySettings?.visibleToAllRecruiters ?? true,
            showPhoneToRecruiters: profile.visibilitySettings?.showPhoneToRecruiters ?? true,
            showAcademicPercentages: profile.visibilitySettings?.showAcademicPercentages ?? true
        });
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
    };

    const handleSave = () => {
        const updated = {
            ...profile,
            preferences: {
                ...draftPreferences,
                expectedCtcMin: Number(draftPreferences.expectedCtcMin) || 0
            },
            visibilitySettings: draftVisibility
        };
        setProfile(updated);
        updateStudentProfile(updated);
        setIsEditing(false);
        showToast?.({
            type: 'success',
            title: 'Preferences Updated',
            message: 'Your placement preferences and recruiter visibility have been saved.'
        });
    };

    const currentPrefs = isEditing ? draftPreferences : (profile.preferences || {});
    const currentVis = isEditing ? draftVisibility : (profile.visibilitySettings || {});

    return (
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-2xs space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
                <div>
                    <h3 className="text-sm font-bold text-[#182B32] flex items-center gap-2">
                        <Sliders className="w-4 h-4 text-[#3974C6]" />
                        Career Preferences & Placement Visibility
                    </h3>
                    <p className="text-xs text-[#697780] mt-0.5">
                        Configure target CTC criteria and manage data visibility for corporate recruiters
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                    {!isEditing ? (
                        <button
                            type="button"
                            onClick={handleStartEdit}
                            className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                            <Edit3 className="w-3.5 h-3.5 text-[#3974C6]" />
                            <span>Edit Preferences</span>
                        </button>
                    ) : (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleSave}
                                className="px-4 py-1.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Check className="w-4 h-4" />
                                <span>Save</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Career & Placement Preferences */}
            <div>
                <h4 className="text-xs font-bold text-[#182B32] mb-1">
                    Career & CTC Expectations
                </h4>
                <p className="text-[11px] text-[#697780] mb-4">
                    Helps the Training & Placement Cell curate relevant corporate opportunities
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl text-xs">
                    <div>
                        <label className="block font-semibold text-[#182B32] mb-1">
                            Minimum Expected CTC (LPA)
                        </label>
                        <input
                            type="number"
                            step="0.5"
                            disabled={!isEditing}
                            value={currentPrefs.expectedCtcMin ?? 10}
                            onChange={e => setDraftPreferences({
                                ...draftPreferences,
                                expectedCtcMin: Number(e.target.value)
                            })}
                            className={`w-full px-3 py-2 border rounded-xl font-tabular transition-all ${
                                isEditing 
                                    ? 'bg-white border-[#3974C6] text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF]' 
                                    : 'bg-[#F7F6F2] border-[#E1E5E2] text-[#697780] cursor-not-allowed'
                            }`}
                        />
                    </div>

                    <div>
                        <label className="block font-semibold text-[#182B32] mb-1">
                            Preferred Work Locations
                        </label>
                        <input
                            type="text"
                            disabled={!isEditing}
                            value={Array.isArray(currentPrefs.preferredLocations) ? currentPrefs.preferredLocations.join(', ') : ''}
                            onChange={e => setDraftPreferences({
                                ...draftPreferences,
                                preferredLocations: e.target.value.split(',').map(s => s.trim())
                            })}
                            placeholder="e.g. Pune, Bengaluru, Hyderabad"
                            className={`w-full px-3 py-2 border rounded-xl transition-all ${
                                isEditing 
                                    ? 'bg-white border-[#3974C6] text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF]' 
                                    : 'bg-[#F7F6F2] border-[#E1E5E2] text-[#697780] cursor-not-allowed'
                            }`}
                        />
                    </div>
                </div>
            </div>

            {/* Recruiter Visibility Settings */}
            <div className="pt-4 border-t border-[#E1E5E2]">
                <h4 className="text-xs font-bold text-[#182B32] mb-1 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#3974C6]" />
                    Recruiter Visibility Controls
                </h4>
                <p className="text-[11px] text-[#697780] mb-4">
                    Control which portfolio details authorized campus recruiters can inspect
                </p>

                <div className="space-y-3 text-xs max-w-xl">
                    <label className={`flex items-center gap-3 ${isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'}`}>
                        <input
                            type="checkbox"
                            disabled={!isEditing}
                            checked={Boolean(currentVis.visibleToAllRecruiters)}
                            onChange={e => setDraftVisibility({
                                ...draftVisibility,
                                visibleToAllRecruiters: e.target.checked
                            })}
                            className="rounded text-[#3974C6] focus:ring-[#3974C6]"
                        />
                        <span className="text-[#182B32] font-medium">
                            Make portfolio visible in CRPC candidate search
                        </span>
                    </label>

                    <label className={`flex items-center gap-3 ${isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'}`}>
                        <input
                            type="checkbox"
                            disabled={!isEditing}
                            checked={Boolean(currentVis.showPhoneToRecruiters)}
                            onChange={e => setDraftVisibility({
                                ...draftVisibility,
                                showPhoneToRecruiters: e.target.checked
                            })}
                            className="rounded text-[#3974C6] focus:ring-[#3974C6]"
                        />
                        <span className="text-[#182B32] font-medium">
                            Allow recruiters to view direct contact phone
                        </span>
                    </label>

                    <label className={`flex items-center gap-3 ${isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'}`}>
                        <input
                            type="checkbox"
                            disabled={!isEditing}
                            checked={Boolean(currentVis.showAcademicPercentages)}
                            onChange={e => setDraftVisibility({
                                ...draftVisibility,
                                showAcademicPercentages: e.target.checked
                            })}
                            className="rounded text-[#3974C6] focus:ring-[#3974C6]"
                        />
                        <span className="text-[#182B32] font-medium">
                            Display 10th and 12th board percentages on profile card
                        </span>
                    </label>
                </div>
            </div>
        </div>
    );
};
