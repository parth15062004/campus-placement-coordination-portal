import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { mockService } from '../services/mockService';
import { apiClient } from '../services/apiClient';

const PlacementContext = createContext(undefined);

/**
 * Normalizes an array of MongoDB documents so that both `.id` and `._id`
 * are accessible, preserving compatibility with all existing React components.
 */
function normalizeDocuments(items, idField = 'legacyId') {
    if (!Array.isArray(items)) return [];
    return items.map(item => {
        const id = item[idField] || item.id || (item._id ? String(item._id) : undefined);
        return {
            ...item,
            id,
            _id: item._id ? String(item._id) : id
        };
    });
}

export const PlacementProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(() => mockService.getCurrentUser());
    const [currentStudentProfile, setCurrentStudentProfile] = useState(null);
    const [settings, setSettings] = useState(() => mockService.getSettings());
    const [students, setStudents] = useState(() => mockService.getStudents());
    const [companies, setCompanies] = useState(() => mockService.getCompanies());
    const [drives, setDrives] = useState(() => mockService.getDrives());
    const [applications, setApplications] = useState(() => mockService.getApplications());
    const [assessments, setAssessments] = useState(() => mockService.getAssessments());
    const [interviews, setInterviews] = useState(() => mockService.getInterviews());
    const [offers, setOffers] = useState(() => mockService.getOffers());
    const [notifications, setNotifications] = useState(() => mockService.getNotifications());
    const [announcements, setAnnouncements] = useState(() => mockService.getAnnouncements());
    const [auditLogs, setAuditLogs] = useState(() => mockService.getAuditLogs());
    const [coordinators, setCoordinators] = useState(() => mockService.getCoordinators());
    const [toasts, setToasts] = useState([]);

    /**
     * Refreshes domain state by fetching authoritative records from local MongoDB.
     * Falls back to local cache if offline or unauthenticated.
     */
    const refreshData = useCallback(async () => {
        // Always sync with mockService for baseline
        mockService.refreshData?.();

        try {
            // Attempt concurrent fetch of domain records from Express API
            const [
                drivesRes,
                companiesRes,
                studentsRes,
                appsRes,
                interviewsRes,
                offersRes,
                coordinatorsRes,
                assessmentsRes,
                announcementsRes,
                notificationsRes
            ] = await Promise.allSettled([
                apiClient.get('/drives'),
                apiClient.get('/companies'),
                apiClient.get('/students'),
                apiClient.get('/applications'),
                apiClient.get('/interviews'),
                apiClient.get('/offers'),
                apiClient.get('/coordinators'),
                apiClient.get('/assessments'),
                apiClient.get('/announcements'),
                apiClient.get('/notifications')
            ]);

            if (drivesRes.status === 'fulfilled' && drivesRes.value?.success && Array.isArray(drivesRes.value.data)) {
                setDrives(normalizeDocuments(drivesRes.value.data, 'legacyId'));
            } else {
                setDrives(mockService.getDrives());
            }

            if (companiesRes.status === 'fulfilled' && companiesRes.value?.success && Array.isArray(companiesRes.value.data)) {
                setCompanies(normalizeDocuments(companiesRes.value.data, 'legacyId'));
            } else {
                setCompanies(mockService.getCompanies());
            }

            if (studentsRes.status === 'fulfilled' && studentsRes.value?.success && Array.isArray(studentsRes.value.data)) {
                setStudents(normalizeDocuments(studentsRes.value.data, 'prnNumber'));
            } else {
                setStudents(mockService.getStudents());
            }

            if (appsRes.status === 'fulfilled' && appsRes.value?.success && Array.isArray(appsRes.value.data)) {
                setApplications(normalizeDocuments(appsRes.value.data, 'legacyId'));
            } else {
                setApplications(mockService.getApplications());
            }

            if (interviewsRes.status === 'fulfilled' && interviewsRes.value?.success && Array.isArray(interviewsRes.value.data)) {
                setInterviews(normalizeDocuments(interviewsRes.value.data, 'legacyId'));
            } else {
                setInterviews(mockService.getInterviews());
            }

            if (offersRes.status === 'fulfilled' && offersRes.value?.success && Array.isArray(offersRes.value.data)) {
                setOffers(normalizeDocuments(offersRes.value.data, 'legacyId'));
            } else {
                setOffers(mockService.getOffers());
            }

            if (coordinatorsRes.status === 'fulfilled' && coordinatorsRes.value?.success && Array.isArray(coordinatorsRes.value.data)) {
                setCoordinators(normalizeDocuments(coordinatorsRes.value.data, 'id'));
            } else {
                setCoordinators(mockService.getCoordinators());
            }

            if (assessmentsRes.status === 'fulfilled' && assessmentsRes.value?.success && Array.isArray(assessmentsRes.value.data)) {
                setAssessments(normalizeDocuments(assessmentsRes.value.data, 'legacyId'));
            } else {
                setAssessments(mockService.getAssessments());
            }

            if (announcementsRes.status === 'fulfilled' && announcementsRes.value?.success && Array.isArray(announcementsRes.value.data)) {
                setAnnouncements(normalizeDocuments(announcementsRes.value.data, 'legacyId'));
            } else {
                setAnnouncements(mockService.getAnnouncements());
            }

            if (notificationsRes.status === 'fulfilled' && notificationsRes.value?.success && Array.isArray(notificationsRes.value.data)) {
                setNotifications(normalizeDocuments(notificationsRes.value.data, 'legacyId'));
            } else {
                setNotifications(mockService.getNotifications());
            }

            if (apiClient.token.get()) {
                try {
                    const profRes = await apiClient.get('/students/me');
                    if (profRes?.success && profRes.data) {
                        setCurrentStudentProfile(profRes.data);
                    }
                } catch (profErr) {
                    // Ignore if current authenticated role is not STUDENT
                }
            }

            setAuditLogs(mockService.getAuditLogs());
            setSettings(mockService.getSettings());
        } catch (err) {
            console.warn('[PlacementContext] API fetch error, falling back to local store:', err.message);
            // Fallback to local service
            setSettings(mockService.getSettings());
            setStudents(mockService.getStudents());
            setCompanies(mockService.getCompanies());
            setDrives(mockService.getDrives());
            setApplications(mockService.getApplications());
            setAssessments(mockService.getAssessments());
            setInterviews(mockService.getInterviews());
            setOffers(mockService.getOffers());
            setNotifications(mockService.getNotifications());
            setAnnouncements(mockService.getAnnouncements());
            setAuditLogs(mockService.getAuditLogs());
            setCoordinators(mockService.getCoordinators());
        }
    }, []);

    // Session restoration on mount
    useEffect(() => {
        const initAuthSession = async () => {
            if (apiClient.token.hasActiveSession()) {
                try {
                    const token = await apiClient.refreshAccessToken();
                    if (token) {
                        const meRes = await apiClient.get('/auth/me');
                        const restoredUser = meRes?.data?.user || meRes?.data;
                        if (meRes?.success && restoredUser) {
                            const normalizedUser = {
                                ...restoredUser,
                                id: String(restoredUser._id || restoredUser.id),
                                role: restoredUser.role
                            };
                            setCurrentUser(normalizedUser);
                            mockService.setCurrentUser(normalizedUser);

                            if (normalizedUser.role === 'STUDENT') {
                                try {
                                    const profRes = await apiClient.get('/students/me');
                                    if (profRes?.success && profRes.data) {
                                        setCurrentStudentProfile(profRes.data);
                                    }
                                } catch (profErr) {
                                    console.warn('[PlacementContext] Failed to fetch /students/me on restore:', profErr.message);
                                }
                            }
                        }
                    }
                } catch (e) {
                    console.warn('[PlacementContext] Session restoration failed:', e.message);
                }
            }
            await refreshData();
        };
        initAuthSession();
    }, [refreshData]);

    const showToast = useCallback((t) => {
        const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;
        setToasts(prev => [...prev, { ...t, id }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(item => item.id !== id));
        }, 4500);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const login = useCallback((user) => {
        mockService.setCurrentUser(user);
        setCurrentUser(user);
        refreshData();
        showToast({
            type: 'success',
            title: 'Authenticated Successfully',
            message: `Signed in as ${user.name}`
        });
    }, [refreshData, showToast]);

    const loginWithRole = useCallback(async (role, customDetails) => {
        const user = mockService.loginWithRole(role, customDetails);
        setCurrentUser(user);
        await refreshData();
        showToast({
            type: 'success',
            title: 'Authenticated Successfully',
            message: `Session initialized for ${user.name} (${role.replace(/_/g, ' ')})`
        });
        return user;
    }, [refreshData, showToast]);

    const loginWithPortal = useCallback(async (portal, identifier, password) => {
        try {
            const res = await apiClient.post('/auth/login', {
                portal,
                identifier,
                password
            });

            if (res.success && res.data) {
                const { user, accessToken } = res.data;
                apiClient.token.set(accessToken);

                // Ensure normalized shape for frontend
                const normalizedUser = {
                    ...user,
                    id: String(user._id || user.id),
                    role: user.role
                };

                mockService.setCurrentUser(normalizedUser);
                setCurrentUser(normalizedUser);

                if (normalizedUser.role === 'STUDENT') {
                    try {
                        const profRes = await apiClient.get('/students/me');
                        if (profRes?.success && profRes.data) {
                            setCurrentStudentProfile(profRes.data);
                        }
                    } catch (profErr) {
                        console.warn('[PlacementContext] Failed to fetch /students/me on login:', profErr.message);
                    }
                } else {
                    setCurrentStudentProfile(null);
                }

                await refreshData();

                showToast({
                    type: 'success',
                    title: 'Authenticated Successfully',
                    message: `Signed in as ${user.name} (${user.role.replace(/_/g, ' ')})`
                });

                return normalizedUser;
            } else {
                throw new Error(res.message || 'Authentication failed');
            }
        } catch (err) {
            console.warn('[PlacementContext] Backend authentication error:', err.message);
            // Strict: Do NOT fall back to fake mock user! Re-throw the real error so login page shows error banner!
            showToast({
                type: 'error',
                title: 'Authentication Failed',
                message: err.response?.data?.message || err.message || 'Invalid credentials or account not found'
            });
            throw err;
        }
    }, [refreshData, showToast]);

    const registerStudent = useCallback(async (studentData) => {
        try {
            const res = await apiClient.post('/auth/register/student', studentData);
            if (res.success && res.data) {
                const { user, accessToken } = res.data;
                apiClient.token.set(accessToken);

                const normalizedUser = {
                    ...user,
                    id: String(user._id || user.id),
                    role: user.role
                };

                mockService.setCurrentUser(normalizedUser);
                setCurrentUser(normalizedUser);

                try {
                    const profRes = await apiClient.get('/students/me');
                    if (profRes?.success && profRes.data) {
                        setCurrentStudentProfile(profRes.data);
                    }
                } catch (profErr) {
                    console.warn('[PlacementContext] Failed to fetch /students/me on registration:', profErr.message);
                }

                await refreshData();
                return normalizedUser;
            } else {
                throw new Error(res.message || 'Registration failed');
            }
        } catch (err) {
            console.error('[PlacementContext] Registration error:', err);
            throw err;
        }
    }, [refreshData]);

    const logout = useCallback(async () => {
        try {
            await apiClient.post('/auth/logout');
        } catch (e) {
            // Ignore logout network errors
        }
        apiClient.token.clear();
        mockService.logout();
        setCurrentUser(null);
        setCurrentStudentProfile(null);
        await refreshData();
        showToast({
            type: 'info',
            title: 'Signed Out',
            message: 'You have been safely signed out of the portal.'
        });
    }, [refreshData, showToast]);

    const switchUser = useCallback(async (roleOrUserId) => {
        // Map quick switcher to role credentials
        const roleCredentials = {
            'STUDENT': { portal: 'student', id: 'aarav.sharma@mitaoe.ac.in', pass: 'student123' },
            'CRPC_COORDINATOR': { portal: 'crpc', id: 'officer@mitaoe.ac.in', pass: 'admin123' },
            'CRPC_SUPER_ADMIN': { portal: 'crpc', id: 'dean.crpc@mitaoe.ac.in', pass: 'admin123' },
            'DEPARTMENT_COORDINATOR': { portal: 'crpc', id: 'coordinator@mitaoe.ac.in', pass: 'coord123' },
            'COMPANY_RECRUITER': { portal: 'company', id: 'recruiter@google.com', pass: 'recruiter123' }
        };

        const creds = roleCredentials[roleOrUserId];
        if (creds) {
            await loginWithPortal(creds.portal, creds.id, creds.pass);
        } else {
            const user = mockService.loginAs(roleOrUserId);
            setCurrentUser(user);
            await refreshData();
        }
    }, [loginWithPortal, refreshData]);

    const resetAllDemoData = useCallback(async () => {
        mockService.resetDemoData();
        await refreshData();
        showToast({
            type: 'warning',
            title: 'Portal State Reset',
            message: 'Restored original institutional sample records and seed state.'
        });
    }, [refreshData, showToast]);

    const studentProfile = currentStudentProfile || (
        currentUser
            ? students.find(s => 
                (s.userId && (String(s.userId) === String(currentUser._id || currentUser.id))) ||
                (currentUser.studentProfileId && (String(s._id) === String(currentUser.studentProfileId) || String(s.id) === String(currentUser.studentProfileId))) ||
                (s.prnNumber && currentUser.studentId && s.prnNumber.toUpperCase() === currentUser.studentId.toUpperCase()) ||
                (s.studentId && currentUser.studentId && s.studentId.toUpperCase() === currentUser.studentId.toUpperCase())
              )
            : undefined
    );

    const unreadNotificationCount = notifications.filter(n => {
        if (n.read) return false;
        if (!currentUser) return false;
        if (n.userId && n.userId === currentUser.id) return true;
        if (!n.userId && (!n.targetRole || n.targetRole === 'ALL' || n.targetRole === currentUser.role)) return true;
        return false;
    }).length;

    const updateStudentProfile = async (p) => {
        setCurrentStudentProfile(prev => prev ? { ...prev, ...p } : p);
        mockService.updateStudentProfile(p);
        try {
            const res = await apiClient.patch('/students/me', p);
            if (res?.success && res.data) {
                setCurrentStudentProfile(res.data);
            }
        } catch (err) {
            console.warn('[PlacementContext] Profile update API error, trying PUT:', err.message);
            try {
                const res = await apiClient.put('/students/me', p);
                if (res?.success && res.data) {
                    setCurrentStudentProfile(res.data);
                }
            } catch (putErr) {
                console.warn('[PlacementContext] Profile update PUT also failed:', putErr.message);
            }
        }
        await refreshData();
        showToast({ type: 'success', title: 'Profile Updated', message: 'Your student portfolio has been saved.' });
    };

    const updateAcademics = async (semestersOrData) => {
        try {
            const payload = Array.isArray(semestersOrData)
                ? { semesters: semestersOrData }
                : (semestersOrData && semestersOrData.semesters ? semestersOrData : { semesters: semestersOrData });
            const res = await apiClient.put('/students/me/academics', payload);
            if (res?.success && res.data) {
                setCurrentStudentProfile(res.data);
            }
            await refreshData();
            showToast({
                type: 'success',
                title: 'Academics Saved',
                message: `CGPA authoritative calculation: ${res.data?.cgpaDisplay || res.data?.cgpa || 'Updated'}`
            });
            return res.data;
        } catch (err) {
            console.warn('[PlacementContext] Academics update error:', err.message);
            mockService.updateStudentProfile({ semesters: Array.isArray(semestersOrData) ? semestersOrData : semestersOrData?.semesters });
            await refreshData();
        }
    };

    const verifyDocument = async (studentId, docId, status, comment) => {
        mockService.verifyStudentDocument(studentId, docId, status, comment);
        await refreshData();
        showToast({
            type: status === 'VERIFIED' ? 'success' : 'warning',
            title: `Document ${status.replace(/_/g, ' ')}`,
            message: comment || 'Student document record updated.'
        });
    };

    const updateCompanyStatus = async (companyId, status, reason) => {
        mockService.updateCompanyStatus(companyId, status, reason);
        try {
            await apiClient.patch(`/companies/${companyId}/status`, { status, reason });
        } catch (err) {
            console.warn('[PlacementContext] Company status update API error:', err.message);
        }
        await refreshData();
        showToast({ type: 'info', title: `Company ${status}`, message: `Company status updated to ${status}` });
    };

    const createCompany = async (data) => {
        const comp = mockService.createCompany(data);
        try {
            await apiClient.post('/companies', data);
        } catch (err) {
            console.warn('[PlacementContext] Company creation API error:', err.message);
        }
        await refreshData();
        showToast({ type: 'success', title: 'Company Registered', message: `${comp.name} registered and pending CRPC approval.` });
        return comp;
    };

    const createDrive = async (data) => {
        const drive = mockService.createDrive(data);
        try {
            const res = await apiClient.post('/drives', data);
            if (res.data) {
                const normalized = { ...res.data, id: res.data.legacyId || String(res.data._id) };
                setDrives(prev => [normalized, ...prev]);
            }
        } catch (err) {
            console.warn('[PlacementContext] Drive create API error:', err.message);
        }
        await refreshData();
        showToast({ type: 'success', title: 'Drive Created', message: `${drive.jobTitle} has been saved.` });
        return drive;
    };

    const updateDriveStatus = async (driveId, status) => {
        mockService.updateDriveStatus(driveId, status);
        try {
            await apiClient.patch(`/drives/${driveId}/status`, { status });
        } catch (err) {
            console.warn('[PlacementContext] Drive status update API error:', err.message);
        }
        await refreshData();
        showToast({ type: 'info', title: 'Drive Status Updated', message: `Drive is now ${status}.` });
    };

    const applyToDrive = async (driveId, resumeId) => {
        try {
            const res = await apiClient.post('/applications', {
                driveId,
                resumeVersionId: resumeId
            });
            await refreshData();
            showToast({ type: 'success', title: 'Application Successful', message: res.message || 'Application submitted successfully.' });
            return { success: true, message: res.message };
        } catch (err) {
            console.error('[PlacementContext] Application submission error:', err);
            const errorMsg = err.data?.message || err.message || 'Application submission failed';
            showToast({ type: 'error', title: 'Application Failed', message: errorMsg });
            return { success: false, message: errorMsg };
        }
    };

    const updateApplicationStage = async (appId, stage, note) => {
        mockService.updateApplicationStage(appId, stage, note);
        try {
            await apiClient.patch(`/applications/${appId}/stage`, { stage, comment: note });
        } catch (err) {
            console.warn('[PlacementContext] Application stage update API error:', err.message);
        }
        await refreshData();
        showToast({ type: 'success', title: 'Stage Updated', message: `Candidate application moved to ${stage.replace(/_/g, ' ')}.` });
    };

    const scheduleInterview = async (data) => {
        const inv = mockService.scheduleInterview(data);
        try {
            await apiClient.post('/interviews', data);
        } catch (err) {
            console.warn('[PlacementContext] Interview schedule API error:', err.message);
        }
        await refreshData();
        showToast({ type: 'success', title: 'Interview Scheduled', message: `Interview booked for ${inv.studentName} with ${inv.interviewerName}.` });
        return inv;
    };

    const submitInterviewEvaluation = async (interviewId, evalData) => {
        mockService.submitInterviewEvaluation(interviewId, evalData);
        try {
            await apiClient.post(`/interviews/${interviewId}/evaluation`, evalData);
        } catch (err) {
            console.warn('[PlacementContext] Interview evaluation API error:', err.message);
        }
        await refreshData();
        showToast({ type: 'success', title: 'Evaluation Recorded', message: `Recommendation: ${evalData.recommendation.replace(/_/g, ' ')} submitted.` });
    };

    const issueOffer = async (data) => {
        const off = mockService.issueOffer(data);
        try {
            await apiClient.post('/offers', data);
        } catch (err) {
            console.warn('[PlacementContext] Offer issue API error:', err.message);
        }
        await refreshData();
        showToast({ type: 'success', title: 'Offer Issued', message: `Offer of ${off.ctcLpa} LPA issued to ${off.studentName}.` });
        return off;
    };

    const respondToOffer = async (offerId, decision, reason) => {
        mockService.respondToOffer(offerId, decision, reason);
        try {
            await apiClient.patch(`/offers/${offerId}/respond`, { decision, reason });
        } catch (err) {
            console.warn('[PlacementContext] Offer response API error:', err.message);
        }
        await refreshData();
        showToast({
            type: decision === 'ACCEPTED' ? 'success' : 'info',
            title: `Offer ${decision}`,
            message: decision === 'ACCEPTED' ? 'Congratulations! Your campus placement offer is accepted.' : 'Offer declined.'
        });
    };

    const confirmPlacement = async (offerId) => {
        const off = mockService.confirmPlacement(offerId);
        try {
            await apiClient.post(`/offers/${offerId}/confirm-placement`);
        } catch (err) {
            console.warn('[PlacementContext] Placement confirmation API error:', err.message);
        }
        await refreshData();
        showToast({
            type: 'success',
            title: 'Placement Confirmed',
            message: `Institutional placement confirmed for ${off?.studentName} at ${off?.companyName}.`
        });
        return off;
    };

    const createCoordinator = async (data) => {
        const coord = mockService.createCoordinator(data);
        try {
            const res = await apiClient.post('/coordinators', data);
            if (res.data) {
                const normalized = { ...res.data, id: String(res.data._id || res.data.id) };
                setCoordinators(prev => [normalized, ...prev]);
            }
        } catch (err) {
            console.warn('[PlacementContext] Coordinator creation API error:', err.message);
        }
        await refreshData();
        showToast({ type: 'success', title: 'Coordinator Created', message: `${coord.name} assigned to ${coord.department}.` });
        return coord;
    };

    const toggleCoordinatorStatus = async (coordId) => {
        let coord = mockService.toggleCoordinatorStatus(coordId);
        try {
            const res = await apiClient.patch(`/coordinators/${coordId}/status`);
            if (res.data) {
                coord = res.data;
                setCoordinators(prev => prev.map(c => (c.id === coordId || c._id === coordId) ? { ...c, ...res.data } : c));
            }
        } catch (err) {
            console.warn('[PlacementContext] Coordinator status toggle API error:', err.message);
        }
        await refreshData();
        const displayName = coord?.name || 'Coordinator';
        const displayStatus = coord?.status || (coord?.isActive ? 'ACTIVE' : 'INACTIVE');
        showToast({ type: 'info', title: 'Status Updated', message: `${displayName} status toggled to ${displayStatus}.` });
        return coord;
    };

    const markNotificationAsRead = async (id) => {
        mockService.markNotificationAsRead(id);
        try {
            await apiClient.patch(`/notifications/${id}/read`);
        } catch (err) {
            // Ignore
        }
        await refreshData();
    };

    const markAllNotificationsAsRead = async () => {
        mockService.markAllNotificationsAsRead();
        try {
            await apiClient.patch('/notifications/read-all');
        } catch (err) {
            // Ignore
        }
        await refreshData();
        showToast({ type: 'info', title: 'Notifications Cleared', message: 'All notifications marked as read.' });
    };

    const createAnnouncement = async (data) => {
        mockService.createAnnouncement(data);
        try {
            await apiClient.post('/announcements', data);
        } catch (err) {
            console.warn('[PlacementContext] Announcement creation API error:', err.message);
        }
        await refreshData();
        showToast({ type: 'success', title: 'Announcement Published', message: data.title });
    };

    const updateSettings = (data) => {
        mockService.updateSettings(data);
        refreshData();
        showToast({ type: 'success', title: 'Settings Saved', message: 'Institutional configuration updated.' });
    };

    return (
        <PlacementContext.Provider value={{
            currentUser,
            studentProfile,
            settings,
            students,
            companies,
            drives,
            applications,
            assessments,
            interviews,
            offers,
            notifications,
            announcements,
            auditLogs,
            coordinators,
            unreadNotificationCount,
            login,
            loginWithRole,
            loginWithPortal,
            registerStudent,
            logout,
            switchUser,
            showToast,
            removeToast,
            toasts,
            refreshData,
            resetAllDemoData,
            updateStudentProfile,
            updateAcademics,
            verifyDocument,
            updateCompanyStatus,
            createCompany,
            createDrive,
            updateDriveStatus,
            applyToDrive,
            updateApplicationStage,
            scheduleInterview,
            submitInterviewEvaluation,
            issueOffer,
            respondToOffer,
            confirmPlacement,
            createCoordinator,
            toggleCoordinatorStatus,
            markNotificationAsRead,
            markAllNotificationsAsRead,
            createAnnouncement,
            updateSettings
        }}>
            {children}
        </PlacementContext.Provider>
    );
};

export const usePlacement = () => {
    const context = useContext(PlacementContext);
    if (!context) {
        throw new Error('usePlacement must be used within a PlacementProvider');
    }
    return context;
};
