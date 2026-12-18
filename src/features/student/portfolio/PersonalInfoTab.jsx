import React, { useState } from 'react';
import { Camera, Upload, User, Phone, HeartPulse, Home, Check, Edit3, X, Lock } from 'lucide-react';

export const PersonalInfoTab = ({
    profile,
    setProfile,
    photoInputRef,
    updateStudentProfile,
    showToast
}) => {
    // Independent section editing states
    const [editSection, setEditSection] = useState(null); // 'identity' | 'contact' | 'emergency' | 'address' | null

    // Draft states for each section
    const [identityDraft, setIdentityDraft] = useState({
        name: profile.name || '',
        gender: profile.gender || 'MALE',
        bloodGroup: profile.bloodGroup || 'B+',
        category: profile.category || 'General (Open)',
        nationality: profile.nationality || 'Indian'
    });

    const [contactDraft, setContactDraft] = useState({
        personalEmail: profile.personalEmail || '',
        phone: profile.phone || '',
        alternatePhone: profile.alternatePhone || ''
    });

    const [emergencyDraft, setEmergencyDraft] = useState({
        name: profile.emergencyContact?.name || '',
        relation: profile.emergencyContact?.relation || 'Father',
        phone: profile.emergencyContact?.phone || ''
    });

    const [addressDraft, setAddressDraft] = useState({
        currentAddress: profile.currentAddress || '',
        permanentAddress: profile.permanentAddress || '',
        city: profile.city || '',
        state: profile.state || '',
        pincode: profile.pincode || ''
    });

    const resolvePhotoUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http') || url.startsWith('data:')) return url;
        return `http://localhost:5000${url.startsWith('/') ? '' : '/'}${url}`;
    };

    // Handlers for Identity Section
    const startEditIdentity = () => {
        setIdentityDraft({
            name: profile.name || '',
            gender: profile.gender || 'MALE',
            bloodGroup: profile.bloodGroup || 'B+',
            category: profile.category || 'General (Open)',
            nationality: profile.nationality || 'Indian'
        });
        setEditSection('identity');
    };

    const cancelEditIdentity = () => {
        setEditSection(null);
    };

    const saveIdentity = () => {
        if (!identityDraft.name.trim()) {
            showToast?.({ type: 'warning', title: 'Name Required', message: 'Legal name cannot be left blank.' });
            return;
        }
        const updated = {
            ...profile,
            name: identityDraft.name.trim(),
            gender: identityDraft.gender,
            bloodGroup: identityDraft.bloodGroup,
            category: identityDraft.category,
            nationality: identityDraft.nationality.trim()
        };
        setProfile(updated);
        updateStudentProfile(updated);
        setEditSection(null);
        showToast?.({
            type: 'success',
            title: 'Identity Details Updated',
            message: 'Your personal identity information has been saved.'
        });
    };

    // Handlers for Contact Section
    const startEditContact = () => {
        setContactDraft({
            personalEmail: profile.personalEmail || '',
            phone: profile.phone || '',
            alternatePhone: profile.alternatePhone || ''
        });
        setEditSection('contact');
    };

    const cancelEditContact = () => {
        setEditSection(null);
    };

    const saveContact = () => {
        if (!contactDraft.phone.trim()) {
            showToast?.({ type: 'warning', title: 'Phone Required', message: 'Primary mobile number is required.' });
            return;
        }
        const updated = {
            ...profile,
            personalEmail: contactDraft.personalEmail.trim(),
            phone: contactDraft.phone.trim(),
            alternatePhone: contactDraft.alternatePhone.trim()
        };
        setProfile(updated);
        updateStudentProfile(updated);
        setEditSection(null);
        showToast?.({
            type: 'success',
            title: 'Contact Information Updated',
            message: 'Your contact details have been successfully saved.'
        });
    };

    // Handlers for Emergency Contact
    const startEditEmergency = () => {
        setEmergencyDraft({
            name: profile.emergencyContact?.name || '',
            relation: profile.emergencyContact?.relation || 'Father',
            phone: profile.emergencyContact?.phone || ''
        });
        setEditSection('emergency');
    };

    const cancelEditEmergency = () => {
        setEditSection(null);
    };

    const saveEmergency = () => {
        if (!emergencyDraft.name.trim() || !emergencyDraft.phone.trim()) {
            showToast?.({ type: 'warning', title: 'Incomplete Details', message: 'Emergency contact name and phone are required.' });
            return;
        }
        const updated = {
            ...profile,
            emergencyContact: {
                name: emergencyDraft.name.trim(),
                relation: emergencyDraft.relation,
                phone: emergencyDraft.phone.trim()
            }
        };
        setProfile(updated);
        updateStudentProfile(updated);
        setEditSection(null);
        showToast?.({
            type: 'success',
            title: 'Emergency Contact Updated',
            message: 'Emergency contact details have been saved.'
        });
    };

    // Handlers for Address Section
    const startEditAddress = () => {
        setAddressDraft({
            currentAddress: profile.currentAddress || '',
            permanentAddress: profile.permanentAddress || '',
            city: profile.city || '',
            state: profile.state || '',
            pincode: profile.pincode || ''
        });
        setEditSection('address');
    };

    const cancelEditAddress = () => {
        setEditSection(null);
    };

    const saveAddress = () => {
        if (!addressDraft.city.trim() || !addressDraft.pincode.trim()) {
            showToast?.({ type: 'warning', title: 'Incomplete Address', message: 'City and postal pincode are required.' });
            return;
        }
        const updated = {
            ...profile,
            currentAddress: addressDraft.currentAddress.trim(),
            permanentAddress: addressDraft.permanentAddress.trim(),
            city: addressDraft.city.trim(),
            state: addressDraft.state.trim(),
            pincode: addressDraft.pincode.trim()
        };
        setProfile(updated);
        updateStudentProfile(updated);
        setEditSection(null);
        showToast?.({
            type: 'success',
            title: 'Address Information Updated',
            message: 'Residential address information has been saved.'
        });
    };

    return (
        <div className="space-y-6">
            {/* Profile Photograph Card */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                            <Camera className="w-4 h-4 text-[#3974C6]" />
                            Profile Photograph
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Your formal photograph is displayed on your verified resume snapshot and company interview rosters.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => photoInputRef.current?.click()}
                            className="px-3.5 py-2 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-2xs flex items-center gap-2 transition-all cursor-pointer"
                        >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{profile.photoUrl ? 'Change Photograph' : 'Upload Photograph'}</span>
                        </button>
                        {profile.photoUrl && (
                            <button
                                type="button"
                                onClick={() => {
                                    const updated = { ...profile, photoUrl: undefined };
                                    setProfile(updated);
                                    updateStudentProfile(updated);
                                    showToast?.({ type: 'info', title: 'Photograph Removed', message: 'Reverted to neutral profile placeholder.' });
                                }}
                                className="px-3 py-2 border border-slate-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                            >
                                Remove
                            </button>
                        )}
                    </div>
                </div>

                <div className="mt-5 flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    <div className="relative shrink-0">
                        {profile.photoUrl ? (
                            <img
                                src={resolvePhotoUrl(profile.photoUrl)}
                                alt={profile.name}
                                className="w-24 h-24 rounded-2xl object-cover ring-4 ring-[#EFF5FF] shadow-md border border-slate-200"
                            />
                        ) : (
                            <div className="w-24 h-24 rounded-2xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center text-slate-500 ring-4 ring-[#EFF5FF] shadow-xs">
                                <User className="w-10 h-10 text-slate-400" />
                                <span className="text-xs font-bold text-slate-600 mt-1">
                                    {(profile.name || 'User').split(' ').map(n => n[0]).slice(0, 2).join('')}
                                </span>
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={() => photoInputRef.current?.click()}
                            title="Upload or change photograph"
                            className="absolute -bottom-1.5 -right-1.5 p-1.5 bg-white border border-slate-200 rounded-xl text-slate-700 hover:text-[#3974C6] shadow-xs hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                            <Camera className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="flex-1 text-center sm:text-left">
                        <p className="text-xs font-bold text-slate-700 mb-1">
                            Professional Profile Photograph
                        </p>
                        <p className="text-xs text-slate-500 leading-relaxed mb-2">
                            Please upload a recent, front-facing photograph against a neutral background. This photograph will appear on institutional placement records, campus drive rosters, and verified resume portfolios.
                        </p>
                        <p className="text-[11px] text-slate-400">
                            Accepted formats: JPG, JPEG, PNG, WebP (Max 3MB). Professional formal photograph recommended.
                        </p>
                    </div>
                </div>
            </div>

            {/* Section 1: Legal Identity & Personal Details */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                            <User className="w-4 h-4 text-[#3974C6]" />
                            Legal Identity & Personal Details
                        </h2>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            Institution-registered identification details and demographic profile
                        </p>
                    </div>

                    <div>
                        {editSection !== 'identity' ? (
                            <button
                                type="button"
                                onClick={startEditIdentity}
                                className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Edit3 className="w-3.5 h-3.5 text-[#3974C6]" />
                                <span>Edit</span>
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={cancelEditIdentity}
                                    className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={saveIdentity}
                                    className="px-4 py-1.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Check className="w-4 h-4" />
                                    <span>Save</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Full Legal Name *
                        </label>
                        {editSection === 'identity' ? (
                            <input
                                type="text"
                                value={identityDraft.name}
                                onChange={e => setIdentityDraft({ ...identityDraft, name: e.target.value })}
                                placeholder="e.g. Aarav Sharma"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium">
                                {profile.name}
                            </div>
                        )}
                    </div>

                    {/* MANDATORY PROTECTED FIELD: Permanent Registration Number (PRN) */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="font-bold text-slate-700">
                                Permanent Student PRN / ID *
                            </label>
                            <span className="text-[10px] text-amber-700 font-semibold flex items-center gap-0.5">
                                <Lock className="w-2.5 h-2.5" />
                                Protected
                            </span>
                        </div>
                        <input
                            type="text"
                            value={profile.studentId}
                            disabled
                            className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-mono font-medium cursor-not-allowed select-none"
                            title="Permanent institution-assigned registration number cannot be modified by students"
                        />
                        <span className="text-[10px] text-slate-400 mt-0.5 block">Managed by College ERP</span>
                    </div>

                    {/* MANDATORY PROTECTED FIELD: Date of Birth */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="font-bold text-slate-700">
                                Date of Birth *
                            </label>
                            <span className="text-[10px] text-amber-700 font-semibold flex items-center gap-0.5">
                                <Lock className="w-2.5 h-2.5" />
                                Protected
                            </span>
                        </div>
                        <input
                            type="text"
                            value={profile.dateOfBirth || '2004-05-14'}
                            disabled
                            className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-tabular font-medium cursor-not-allowed select-none"
                            title="Official date of birth is verified against SSC records and cannot be modified by students"
                        />
                        <span className="text-[10px] text-slate-400 mt-0.5 block">Verified from matriculation certificate</span>
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Gender *
                        </label>
                        {editSection === 'identity' ? (
                            <select
                                value={identityDraft.gender}
                                onChange={e => setIdentityDraft({ ...identityDraft, gender: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            >
                                <option value="MALE">Male</option>
                                <option value="FEMALE">Female</option>
                                <option value="OTHER">Other / Prefer not to say</option>
                            </select>
                        ) : (
                            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium">
                                {profile.gender === 'MALE' ? 'Male' : profile.gender === 'FEMALE' ? 'Female' : 'Other'}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Blood Group
                        </label>
                        {editSection === 'identity' ? (
                            <select
                                value={identityDraft.bloodGroup}
                                onChange={e => setIdentityDraft({ ...identityDraft, bloodGroup: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            >
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                            </select>
                        ) : (
                            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium">
                                {profile.bloodGroup || 'B+'}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Category
                        </label>
                        {editSection === 'identity' ? (
                            <select
                                value={identityDraft.category}
                                onChange={e => setIdentityDraft({ ...identityDraft, category: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            >
                                <option value="General (Open)">General (Open)</option>
                                <option value="OBC-NCL">OBC-NCL</option>
                                <option value="SC">SC</option>
                                <option value="ST">ST</option>
                                <option value="EWS">EWS</option>
                                <option value="PwD">PwD</option>
                            </select>
                        ) : (
                            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium">
                                {profile.category || 'General (Open)'}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Nationality
                        </label>
                        {editSection === 'identity' ? (
                            <input
                                type="text"
                                value={identityDraft.nationality}
                                onChange={e => setIdentityDraft({ ...identityDraft, nationality: e.target.value })}
                                placeholder="e.g. Indian"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium">
                                {profile.nationality || 'Indian'}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Section 2: Contact Information & Communication Channels */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                            <Phone className="w-4 h-4 text-[#3974C6]" />
                            Contact Information & Communication Channels
                        </h2>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            Direct phone and correspondence details used for placement coordination
                        </p>
                    </div>

                    <div>
                        {editSection !== 'contact' ? (
                            <button
                                type="button"
                                onClick={startEditContact}
                                className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Edit3 className="w-3.5 h-3.5 text-[#3974C6]" />
                                <span>Edit</span>
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={cancelEditContact}
                                    className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={saveContact}
                                    className="px-4 py-1.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Check className="w-4 h-4" />
                                    <span>Save</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    {/* MANDATORY PROTECTED FIELD: Institutional College Email */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="font-bold text-slate-700">
                                Institutional Email Address *
                            </label>
                            <span className="text-[10px] text-amber-700 font-semibold flex items-center gap-0.5">
                                <Lock className="w-2.5 h-2.5" />
                                Protected
                            </span>
                        </div>
                        <input
                            type="email"
                            value={profile.email}
                            disabled
                            className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-medium cursor-not-allowed select-none"
                            title="Official college email identity managed by the institutional administrator"
                        />
                        <span className="text-[10px] text-slate-400 mt-0.5 block">Official college communications</span>
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Personal / Alternate Email Address
                        </label>
                        {editSection === 'contact' ? (
                            <input
                                type="email"
                                value={contactDraft.personalEmail}
                                onChange={e => setContactDraft({ ...contactDraft, personalEmail: e.target.value })}
                                placeholder="e.g. aarav.dev@gmail.com"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium">
                                {profile.personalEmail || 'Not Specified'}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Primary Mobile Phone Number *
                        </label>
                        {editSection === 'contact' ? (
                            <input
                                type="tel"
                                value={contactDraft.phone}
                                onChange={e => setContactDraft({ ...contactDraft, phone: e.target.value })}
                                placeholder="+91 98230 00000"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all font-tabular"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium font-tabular">
                                {profile.phone}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Alternate Mobile Phone Number
                        </label>
                        {editSection === 'contact' ? (
                            <input
                                type="tel"
                                value={contactDraft.alternatePhone}
                                onChange={e => setContactDraft({ ...contactDraft, alternatePhone: e.target.value })}
                                placeholder="+91 98230 99999"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all font-tabular"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium font-tabular">
                                {profile.alternatePhone || 'Not Specified'}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Section 3: Emergency Contact Details */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                            <HeartPulse className="w-4 h-4 text-[#3974C6]" />
                            Emergency Contact Details
                        </h2>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            Primary parent or guardian point of contact
                        </p>
                    </div>

                    <div>
                        {editSection !== 'emergency' ? (
                            <button
                                type="button"
                                onClick={startEditEmergency}
                                className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Edit3 className="w-3.5 h-3.5 text-[#3974C6]" />
                                <span>Edit</span>
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={cancelEditEmergency}
                                    className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={saveEmergency}
                                    className="px-4 py-1.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Check className="w-4 h-4" />
                                    <span>Save</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Contact Person Name *
                        </label>
                        {editSection === 'emergency' ? (
                            <input
                                type="text"
                                value={emergencyDraft.name}
                                onChange={e => setEmergencyDraft({ ...emergencyDraft, name: e.target.value })}
                                placeholder="e.g. Sunil Sharma"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium">
                                {profile.emergencyContact?.name || 'Not Specified'}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Relationship *
                        </label>
                        {editSection === 'emergency' ? (
                            <select
                                value={emergencyDraft.relation}
                                onChange={e => setEmergencyDraft({ ...emergencyDraft, relation: e.target.value })}
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                            >
                                <option value="Father">Father</option>
                                <option value="Mother">Mother</option>
                                <option value="Guardian">Guardian</option>
                                <option value="Sibling">Sibling</option>
                                <option value="Other">Other</option>
                            </select>
                        ) : (
                            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium">
                                {profile.emergencyContact?.relation || 'Father'}
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1.5">
                            Emergency Phone Number *
                        </label>
                        {editSection === 'emergency' ? (
                            <input
                                type="tel"
                                value={emergencyDraft.phone}
                                onChange={e => setEmergencyDraft({ ...emergencyDraft, phone: e.target.value })}
                                placeholder="+91 98230 11000"
                                className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all font-tabular"
                            />
                        ) : (
                            <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium font-tabular">
                                {profile.emergencyContact?.phone || 'Not Specified'}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Section 4: Residential Address Details */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
                    <div>
                        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                            <Home className="w-4 h-4 text-[#3974C6]" />
                            Residential Addresses
                        </h2>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            Campus hostel/local residence and permanent domicile address
                        </p>
                    </div>

                    <div>
                        {editSection !== 'address' ? (
                            <button
                                type="button"
                                onClick={startEditAddress}
                                className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Edit3 className="w-3.5 h-3.5 text-[#3974C6]" />
                                <span>Edit</span>
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAddressDraft(prev => ({
                                            ...prev,
                                            permanentAddress: prev.currentAddress || prev.permanentAddress
                                        }));
                                        showToast?.({ type: 'info', title: 'Address Copied', message: 'Permanent address set to match current address in draft.' });
                                    }}
                                    className="px-3 py-1.5 text-[11px] font-bold text-[#3974C6] hover:bg-[#EFF5FF] rounded-xl transition-colors cursor-pointer"
                                >
                                    Copy Current to Permanent
                                </button>
                                <button
                                    type="button"
                                    onClick={cancelEditAddress}
                                    className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={saveAddress}
                                    className="px-4 py-1.5 bg-[#3974C6] hover:bg-[#2d60a6] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Check className="w-4 h-4" />
                                    <span>Save</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block font-bold text-slate-700 mb-1.5">
                                Current Residential / Hostel Address *
                            </label>
                            {editSection === 'address' ? (
                                <textarea
                                    rows={2}
                                    value={addressDraft.currentAddress}
                                    onChange={e => setAddressDraft({ ...addressDraft, currentAddress: e.target.value })}
                                    placeholder="e.g. Room 214, MITAOE Boys Hostel, Alandi Road"
                                    className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all resize-none"
                                />
                            ) : (
                                <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium min-h-[62px]">
                                    {profile.currentAddress || 'Not Specified'}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1.5">
                                Permanent Home Address *
                            </label>
                            {editSection === 'address' ? (
                                <textarea
                                    rows={2}
                                    value={addressDraft.permanentAddress}
                                    onChange={e => setAddressDraft({ ...addressDraft, permanentAddress: e.target.value })}
                                    placeholder="e.g. Flat 402, Royal Palms, Baner Road"
                                    className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all resize-none"
                                />
                            ) : (
                                <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium min-h-[62px]">
                                    {profile.permanentAddress || 'Not Specified'}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="block font-bold text-slate-700 mb-1.5">
                                City *
                            </label>
                            {editSection === 'address' ? (
                                <input
                                    type="text"
                                    value={addressDraft.city}
                                    onChange={e => setAddressDraft({ ...addressDraft, city: e.target.value })}
                                    placeholder="e.g. Pune"
                                    className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                                />
                            ) : (
                                <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium">
                                    {profile.city || 'Pune'}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1.5">
                                State / Region *
                            </label>
                            {editSection === 'address' ? (
                                <input
                                    type="text"
                                    value={addressDraft.state}
                                    onChange={e => setAddressDraft({ ...addressDraft, state: e.target.value })}
                                    placeholder="e.g. Maharashtra"
                                    className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all"
                                />
                            ) : (
                                <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium">
                                    {profile.state || 'Maharashtra'}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block font-bold text-slate-700 mb-1.5">
                                Postal Pincode *
                            </label>
                            {editSection === 'address' ? (
                                <input
                                    type="text"
                                    value={addressDraft.pincode}
                                    onChange={e => setAddressDraft({ ...addressDraft, pincode: e.target.value })}
                                    placeholder="e.g. 412105"
                                    className="w-full px-3.5 py-2.5 bg-white border border-[#3974C6] rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#EFF5FF] transition-all font-mono"
                                />
                            ) : (
                                <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-800 font-medium font-mono">
                                    {profile.pincode || '412105'}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
                    All personal details are encrypted and securely shared only with authorized recruiters during drive interviews.
                </div>
            </div>
        </div>
    );
};
