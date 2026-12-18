import { DEMO_USERS, INITIAL_INSTITUTION_SETTINGS, INITIAL_COMPANIES, INITIAL_STUDENTS, INITIAL_DRIVES, INITIAL_APPLICATIONS, INITIAL_ASSESSMENTS, INITIAL_INTERVIEWS, INITIAL_OFFERS, INITIAL_NOTIFICATIONS, INITIAL_ANNOUNCEMENTS, INITIAL_AUDIT_LOGS, INITIAL_COORDINATORS } from './seedData';
import { evaluateStudentEligibility, calculatePlacementSummary, scoreAssessment } from '../utils/rules';
import { normalizeRole, USER_ROLES } from '../types/auth.types';
const STORAGE_KEYS = {
    CURRENT_USER: 'cpcp_current_user',
    SETTINGS: 'cpcp_settings',
    COMPANIES: 'cpcp_companies',
    STUDENTS: 'cpcp_students',
    DRIVES: 'cpcp_drives',
    APPLICATIONS: 'cpcp_applications',
    ASSESSMENTS: 'cpcp_assessments',
    ATTEMPTS: 'cpcp_attempts',
    INTERVIEWS: 'cpcp_interviews',
    OFFERS: 'cpcp_offers',
    NOTIFICATIONS: 'cpcp_notifications',
    ANNOUNCEMENTS: 'cpcp_announcements',
    AUDIT_LOGS: 'cpcp_audit_logs',
    COORDINATORS: 'cpcp_coordinators'
};
function safeGetItem(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        if (!raw)
            return fallback;
        return JSON.parse(raw);
    }
    catch (e) {
        console.warn(`Failed to parse localStorage key ${key}`, e);
        return fallback;
    }
}
function safeSetItem(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    }
    catch (e) {
        console.warn(`Failed to set localStorage key ${key}`, e);
    }
}
export class MockPlacementService {
    static instance;
    static getInstance() {
        if (!MockPlacementService.instance) {
            MockPlacementService.instance = new MockPlacementService();
        }
        return MockPlacementService.instance;
    }
    // --- Auth & Session ---
    getCurrentUser() {
        return safeGetItem(STORAGE_KEYS.CURRENT_USER, null);
    }
    setCurrentUser(user) {
        if (!user) {
            try {
                localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
            }
            catch (e) {
                console.warn('Failed to remove current user', e);
            }
        }
        else {
            safeSetItem(STORAGE_KEYS.CURRENT_USER, user);
        }
    }
    logout() {
        this.setCurrentUser(null);
    }
    getDemoUsers() {
        return DEMO_USERS;
    }
    getSessionUser() {
        return this.getCurrentUser() || DEMO_USERS[0];
    }
    loginWithRole(role, customDetails) {
        const normRole = normalizeRole(role);
        let matched = DEMO_USERS.find(u => u.role === normRole);
        if (!matched && normRole === USER_ROLES.DEPARTMENT_COORDINATOR) {
            const coords = this.getCoordinators();
            if (coords.length > 0) {
                matched = {
                    id: coords[0].id,
                    name: coords[0].name,
                    email: coords[0].email,
                    role: USER_ROLES.DEPARTMENT_COORDINATOR,
                    department: coords[0].department
                };
            }
        }
        const user = matched
            ? {
                ...matched,
                role: normRole,
                ...(customDetails?.name ? { name: customDetails.name } : {}),
                ...(customDetails?.email ? { email: customDetails.email } : {})
            }
            : {
                id: `usr_${Date.now()}`,
                name: customDetails?.name || `${normRole.replace(/_/g, ' ')} User`,
                email: customDetails?.email || `${normRole.toLowerCase()}@mitaoe.ac.in`,
                role: normRole
            };
        this.setCurrentUser(user);
        this.logAction(user.name, user.role, 'LOGIN', 'SESSION', user.role, `Authenticated to ${user.role} workspace`);
        return user;
    }
    loginAs(roleOrUserId) {
        const key = (roleOrUserId || '').trim();
        let found = DEMO_USERS.find(u => u.id === key);
        if (!found) {
            const normalizedKey = normalizeRole(key);
            found = DEMO_USERS.find(u => u.role === normalizedKey);
        }
        if (!found) {
            const lower = key.toLowerCase();
            if (lower.includes('admin') || lower.includes('dean') || lower.includes('officer') || lower.includes('crpc')) {
                found = DEMO_USERS.find(u => u.role === USER_ROLES.CRPC_COORDINATOR);
            }
            else if (lower.includes('coord') || lower.includes('faculty') || lower.includes('dept')) {
                found = DEMO_USERS.find(u => u.role === USER_ROLES.DEPARTMENT_COORDINATOR);
            }
            else if (lower.includes('recruiter') || lower.includes('interviewer') || lower.includes('company')) {
                found = DEMO_USERS.find(u => u.role === USER_ROLES.COMPANY_RECRUITER);
            }
            else if (lower.includes('student_2') || lower.includes('placed') || lower.includes('neha')) {
                found = DEMO_USERS.find(u => u.id === 'user_student_2');
            }
            else if (lower.includes('student')) {
                found = DEMO_USERS.find(u => u.role === USER_ROLES.STUDENT);
            }
        }
        const user = found || DEMO_USERS[0];
        const normalizedUser = {
            ...user,
            role: normalizeRole(user.role)
        };
        this.setCurrentUser(normalizedUser);
        this.logAction(normalizedUser.name, normalizedUser.role, 'LOGIN', 'SESSION', normalizedUser.role, `Established session as ${normalizedUser.role} (${normalizedUser.name})`);
        return normalizedUser;
    }
    loginWithPortal(portal, identifier, password) {
        const raw = (identifier || '').trim();
        const lower = raw.toLowerCase();

        if (portal === 'STUDENT') {
            const studentProf = this.getStudents().find(s => 
                s.studentId?.toLowerCase() === lower ||
                s.id?.toLowerCase() === lower ||
                s.email?.toLowerCase() === lower ||
                s.prnNumber?.toLowerCase() === lower
            );
            if (!studentProf && lower !== 'aarav.sharma@mitaoe.ac.in') {
                throw new Error('Invalid credentials');
            }
            const baseUser = DEMO_USERS.find(u => u.role === 'STUDENT') || DEMO_USERS[0];
            const user = {
                ...baseUser,
                name: studentProf ? studentProf.name : baseUser.name,
                email: studentProf ? studentProf.email : (raw || baseUser.email),
                studentId: studentProf ? (studentProf.studentId || studentProf.id) : baseUser.studentId,
                department: studentProf ? studentProf.department : baseUser.department,
                role: USER_ROLES.STUDENT
            };
            this.setCurrentUser(user);
            this.logAction(user.name, user.role, 'LOGIN', 'SESSION', user.role, `Authenticated via STUDENT gateway as ${user.name}`);
            return user;
        }

        if (portal === 'CRPC') {
            const coordinators = this.getCoordinators();
            const matchedCoord = coordinators.find(c => c.email.toLowerCase() === lower);
            const isCoordHint = lower.includes('coord') || lower.includes('faculty') || lower.includes('cse') || lower.includes('dept');

            if (matchedCoord || isCoordHint) {
                const coord = matchedCoord || coordinators[0];
                const user = {
                    id: coord.id,
                    name: coord.name,
                    email: coord.email,
                    role: USER_ROLES.DEPARTMENT_COORDINATOR,
                    department: coord.department,
                    designation: `${coord.department} Placement Coordinator`
                };
                this.setCurrentUser(user);
                this.logAction(user.name, user.role, 'LOGIN', 'SESSION', user.role, `Authenticated via CRPC gateway as Department Coordinator (${user.name})`);
                return user;
            }

            const crpcUser = DEMO_USERS.find(u => u.role === USER_ROLES.CRPC_COORDINATOR) || {
                id: 'user_crpc_coordinator',
                name: 'Prof. Ananya Iyer',
                email: 'officer@mitaoe.ac.in',
                role: USER_ROLES.CRPC_COORDINATOR,
                designation: 'Central Placement & Corporate Relations Coordinator'
            };
            const user = {
                ...crpcUser,
                email: raw || crpcUser.email,
                role: USER_ROLES.CRPC_COORDINATOR
            };
            this.setCurrentUser(user);
            this.logAction(user.name, user.role, 'LOGIN', 'SESSION', user.role, `Authenticated via CRPC gateway as CRPC Coordinator (${user.name})`);
            return user;
        }

        if (portal === 'COMPANY') {
            const recruiterUser = DEMO_USERS.find(u => u.role === USER_ROLES.COMPANY_RECRUITER) || {
                id: 'user_recruiter_1',
                name: 'Devika Sen',
                email: 'devika.sen@google.com',
                role: USER_ROLES.COMPANY_RECRUITER,
                companyId: 'comp_01',
                companyName: 'Google India',
                designation: 'Staff University Talent Lead - APAC'
            };
            const user = {
                ...recruiterUser,
                email: raw || recruiterUser.email,
                role: USER_ROLES.COMPANY_RECRUITER
            };
            this.setCurrentUser(user);
            this.logAction(user.name, user.role, 'LOGIN', 'SESSION', user.role, `Authenticated via COMPANY gateway as Company Recruiter (${user.name})`);
            return user;
        }

        const fallback = DEMO_USERS[0];
        this.setCurrentUser(fallback);
        return fallback;
    }
    // --- Settings ---
    getSettings() {
        return safeGetItem(STORAGE_KEYS.SETTINGS, INITIAL_INSTITUTION_SETTINGS);
    }
    updateSettings(newSettings) {
        const current = this.getSettings();
        const updated = { ...current, ...newSettings };
        safeSetItem(STORAGE_KEYS.SETTINGS, updated);
        return updated;
    }
    // --- Students ---
    getStudents() {
        return safeGetItem(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
    }
    getStudentById(id) {
        return this.getStudents().find(s => s.id === id || s.userId === id || s.studentId === id);
    }
    getCurrentStudentProfile() {
        const user = this.getSessionUser();
        return this.getStudents().find(s => s.userId === user.id || s.id === user.studentId);
    }
    updateStudentProfile(updatedProfile) {
        const list = this.getStudents();
        const idx = list.findIndex(s => s.id === updatedProfile.id);
        if (idx !== -1) {
            list[idx] = updatedProfile;
        }
        else {
            list.push(updatedProfile);
        }
        safeSetItem(STORAGE_KEYS.STUDENTS, list);
        const user = this.getSessionUser();
        this.logAction(user.name, user.role, 'PROFILE_UPDATED', 'STUDENT', updatedProfile.name, 'Updated academic portfolio and profile details');
    }
    verifyStudentDocument(studentId, docId, status, comment) {
        const list = this.getStudents();
        const student = list.find(s => s.id === studentId);
        if (!student)
            return;
        const doc = student.documents.find(d => d.id === docId);
        const currentUser = this.getSessionUser();
        if (doc) {
            doc.verificationStatus = status;
            doc.verificationComment = comment;
            doc.verifiedBy = currentUser.name;
            doc.verifiedAt = new Date().toISOString();
        }
        // Check if all marksheets/documents are verified
        student.isDocumentVerified = student.documents.length > 0 && student.documents.every(d => d.verificationStatus === 'VERIFIED');
        safeSetItem(STORAGE_KEYS.STUDENTS, list);
        this.logAction(currentUser.name, currentUser.role, `DOCUMENT_${status}`, 'STUDENT', student.name, `Document ${doc?.name || docId} status set to ${status}. Note: ${comment || 'Verified'}`);
    }
    // --- Companies ---
    getCompanies() {
        return safeGetItem(STORAGE_KEYS.COMPANIES, INITIAL_COMPANIES);
    }
    getCompanyById(id) {
        return this.getCompanies().find(c => c.id === id);
    }
    updateCompanyStatus(companyId, status, reason) {
        const list = this.getCompanies();
        const company = list.find(c => c.id === companyId);
        if (!company)
            return;
        company.verificationStatus = status;
        if (status === 'REJECTED')
            company.rejectionReason = reason;
        if (status === 'SUSPENDED')
            company.suspensionReason = reason;
        safeSetItem(STORAGE_KEYS.COMPANIES, list);
        const currentUser = this.getSessionUser();
        this.logAction(currentUser.name, currentUser.role, `COMPANY_${status}`, 'COMPANY', company.name, `Company registration ${status}. ${reason ? 'Reason: ' + reason : ''}`);
    }
    createCompany(newComp) {
        const list = this.getCompanies();
        const company = {
            ...newComp,
            id: `comp_${Date.now()}`,
            registrationDate: new Date().toISOString().split('T')[0],
            verificationStatus: 'PENDING',
            activeDriveCount: 0,
            totalHires: 0
        };
        list.push(company);
        safeSetItem(STORAGE_KEYS.COMPANIES, list);
        this.logAction(company.primaryContactName, 'COMPANY_RECRUITER', 'COMPANY_REGISTERED', 'COMPANY', company.name, 'Submitted partnership onboarding registration');
        return company;
    }
    // --- Placement Drives ---
    getDrives() {
        return safeGetItem(STORAGE_KEYS.DRIVES, INITIAL_DRIVES);
    }
    getDriveById(id) {
        return this.getDrives().find(d => d.id === id);
    }
    createDrive(driveData) {
        const list = this.getDrives();
        const drive = {
            ...driveData,
            id: `drive_${Date.now()}`,
            createdAt: new Date().toISOString().split('T')[0]
        };
        list.unshift(drive);
        safeSetItem(STORAGE_KEYS.DRIVES, list);
        // Update company active count
        const comps = this.getCompanies();
        const c = comps.find(co => co.id === drive.companyId);
        if (c) {
            c.activeDriveCount = (c.activeDriveCount || 0) + 1;
            safeSetItem(STORAGE_KEYS.COMPANIES, comps);
        }
        const sessionUser = this.getSessionUser();
        this.logAction(sessionUser.name, sessionUser.role, 'DRIVE_CREATED', 'DRIVE', drive.jobTitle, `Created placement drive for ${drive.companyName} (${drive.ctcLpa} LPA)`);
        return drive;
    }
    updateDriveStatus(driveId, status) {
        const list = this.getDrives();
        const drive = list.find(d => d.id === driveId);
        if (!drive)
            return;
        drive.status = status;
        safeSetItem(STORAGE_KEYS.DRIVES, list);
        const sessionUser = this.getSessionUser();
        this.logAction(sessionUser.name, sessionUser.role, `DRIVE_${status}`, 'DRIVE', drive.jobTitle, `Drive status transitioned to ${status}`);
    }
    // --- Eligibility Evaluation ---
    evaluateStudentForDrive(student, drive) {
        // Derive CGPA and active backlogs from completed semester records if available
        let effectiveCgpa = student.cgpa;
        let effectiveActiveBacklogs = student.activeBacklogs;
        let isAcademicIncomplete = false;

        if (student.semesters && Array.isArray(student.semesters)) {
            const completed = student.semesters.filter(s => s.sgpa !== null && s.sgpa !== undefined && s.sgpa !== '' && Number(s.sgpa) > 0);
            if (completed.length > 0) {
                const totalWeighted = completed.reduce((sum, s) => sum + (Number(s.sgpa) * (Number(s.creditsEarned) || 20)), 0);
                const totalCreds = completed.reduce((sum, s) => sum + (Number(s.creditsEarned) || 20), 0);
                effectiveCgpa = totalCreds > 0 ? Number((totalWeighted / totalCreds).toFixed(2)) : 0;
                effectiveActiveBacklogs = student.semesters.reduce((sum, s) => sum + (Math.max(0, parseInt(s.liveBacklogs, 10) || 0)), 0);
            } else if (drive.eligibility?.minCgpa > 0) {
                isAcademicIncomplete = true;
            }
        }

        return evaluateStudentEligibility({
            id: student.id,
            name: student.name,
            department: student.department,
            degree: student.degree,
            graduationBatch: student.graduationBatch,
            cgpa: effectiveCgpa,
            tenthPercentage: student.tenthPercentage,
            twelfthPercentage: student.twelfthPercentage,
            activeBacklogs: effectiveActiveBacklogs,
            historicalBacklogs: student.historicalBacklogs,
            isDocumentVerified: true,
            hasPlacementRestriction: student.placementRestriction?.active,
            restrictionReason: student.placementRestriction?.reason,
            isIncompleteAcademics: isAcademicIncomplete
        }, drive.eligibility);
    }
    // --- Applications ---
    getApplications() {
        return safeGetItem(STORAGE_KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
    }
    getApplicationById(id) {
        return this.getApplications().find(a => a.id === id);
    }
    getApplicationsByStudent(studentId) {
        return this.getApplications().filter(a => a.studentId === studentId);
    }
    getApplicationsByDrive(driveId) {
        return this.getApplications().filter(a => a.driveId === driveId);
    }
    applyToDrive(driveId, studentId, resumeId) {
        const drives = this.getDrives();
        const drive = drives.find(d => d.id === driveId);
        if (!drive)
            return { success: false, message: 'Drive not found' };
        const students = this.getStudents();
        const student = students.find(s => s.id === studentId);
        if (!student)
            return { success: false, message: 'Student profile not found' };
        const existing = this.getApplications().find(a => a.driveId === driveId && a.studentId === studentId);
        if (existing) {
            return { success: false, message: 'You have already submitted an application for this recruitment drive.' };
        }
        const eligibility = this.evaluateStudentForDrive(student, drive);
        if (!eligibility.isEligible && eligibility.status !== 'PENDING_VERIFICATION') {
            return {
                success: false,
                message: `Cannot apply: Ineligible based on criteria (${eligibility.reasons.join('; ')})`
            };
        }
        const selectedResume = student.resumes.find(r => r.id === resumeId) || student.resumes[0] || {
            id: 'res_default',
            title: `${student.name}_Resume.pdf`,
            fileName: `${student.name}_Resume.pdf`,
            uploadedAt: new Date().toISOString(),
            isDefault: true
        };
        const newApp = {
            id: `app_${Date.now()}`,
            driveId: drive.id,
            driveTitle: drive.jobTitle,
            companyId: drive.companyId,
            companyName: drive.companyName,
            studentId: student.id,
            studentName: student.name,
            studentDepartment: student.department,
            studentBatch: student.graduationBatch,
            studentCgpa: student.cgpa,
            appliedAt: new Date().toISOString(),
            currentStage: 'APPLIED',
            currentStageName: 'Application Received',
            resumeVersionId: selectedResume.id,
            resumeFileName: selectedResume.fileName,
            snapshot: {
                appliedAt: new Date().toISOString(),
                studentId: student.id,
                studentName: student.name,
                department: student.department,
                cgpa: student.cgpa,
                resumeId: selectedResume.id,
                resumeTitle: selectedResume.title,
                skillsSnapshot: [...student.skills],
                projectsSummary: student.projects.map(p => p.title).join(', ')
            },
            eligibilitySnapshot: {
                isEligible: eligibility.isEligible,
                overallScore: eligibility.overallScorePercentage,
                reasons: eligibility.reasons
            },
            stageHistory: [
                {
                    stage: 'APPLIED',
                    changedAt: new Date().toISOString(),
                    changedBy: `${student.name} (Student)`,
                    note: `Applied using snapshot of resume ${selectedResume.title}`
                }
            ]
        };
        const apps = this.getApplications();
        apps.unshift(newApp);
        safeSetItem(STORAGE_KEYS.APPLICATIONS, apps);
        this.logAction(student.name, 'STUDENT', 'APPLICATION_SUBMITTED', 'APPLICATION', `${drive.companyName} - ${drive.jobTitle}`, 'Submitted application with snapshot credentials');
        // Add notification
        this.addNotification({
            userId: student.userId,
            title: `Applied to ${drive.companyName}`,
            message: `Your application for ${drive.jobTitle} has been submitted for CRPC review.`,
            category: 'APPLICATION',
            linkUrl: '/student/applications'
        });
        return { success: true, message: 'Application submitted successfully!', application: newApp };
    }
    updateApplicationStage(applicationId, newStage, note) {
        const apps = this.getApplications();
        const app = apps.find(a => a.id === applicationId);
        if (!app)
            return;
        const stageNames = {
            APPLIED: 'Applied',
            ELIGIBILITY_CONFIRMED: 'Eligibility Confirmed',
            UNDER_REVIEW: 'Under Review',
            ASSESSMENT_SCHEDULED: 'Assessment Scheduled',
            ASSESSMENT_COMPLETED: 'Assessment Completed',
            SHORTLISTED: 'Shortlisted',
            INTERVIEW_SCHEDULED: 'Interview Scheduled',
            INTERVIEW_COMPLETED: 'Interview Completed',
            OFFERED: 'Offer Extended',
            OFFER_ACCEPTED: 'Offer Accepted (Placed)',
            OFFER_DECLINED: 'Offer Declined',
            REJECTED: 'Application Closed',
            WAITLISTED: 'Waitlisted',
            WITHDRAWN: 'Withdrawn'
        };
        const sessionUser = this.getSessionUser();
        app.currentStage = newStage;
        app.currentStageName = stageNames[newStage] || newStage;
        app.stageHistory.push({
            stage: newStage,
            changedAt: new Date().toISOString(),
            changedBy: `${sessionUser.name} (${sessionUser.role})`,
            note
        });
        safeSetItem(STORAGE_KEYS.APPLICATIONS, apps);
        this.logAction(sessionUser.name, sessionUser.role, `STAGE_${newStage}`, 'APPLICATION', `${app.studentName} - ${app.companyName}`, note || `Moved to ${newStage}`);
    }
    // --- Assessments ---
    getAssessments() {
        return safeGetItem(STORAGE_KEYS.ASSESSMENTS, INITIAL_ASSESSMENTS);
    }
    getAssessmentById(id) {
        return this.getAssessments().find(a => a.id === id);
    }
    getAttempts() {
        return safeGetItem(STORAGE_KEYS.ATTEMPTS, []);
    }
    submitAssessmentAttempt(assessmentId, studentId, userAnswers, startedAt) {
        const assess = this.getAssessmentById(assessmentId);
        if (!assess)
            throw new Error('Assessment not found');
        const student = this.getStudentById(studentId) || this.getCurrentStudentProfile();
        const scored = scoreAssessment(userAnswers, assess.questions);
        const attempt = {
            id: `att_${Date.now()}`,
            assessmentId: assess.id,
            studentId: student?.id || studentId,
            studentName: student?.name || 'Student Candidate',
            startedAt,
            submittedAt: new Date().toISOString(),
            userAnswers,
            score: scored.score,
            maxScore: scored.maxScore,
            percentage: scored.percentage,
            isQualified: scored.isQualified
        };
        const attempts = this.getAttempts();
        attempts.unshift(attempt);
        safeSetItem(STORAGE_KEYS.ATTEMPTS, attempts);
        // If official assessment linked to drive, update corresponding application
        if (assess.isOfficial && assess.linkedDriveId) {
            const apps = this.getApplications();
            const app = apps.find(a => a.driveId === assess.linkedDriveId && a.studentId === student.id);
            if (app) {
                app.assessmentScore = {
                    score: scored.score,
                    maxScore: scored.maxScore,
                    percentage: scored.percentage,
                    isQualified: scored.isQualified
                };
                const nextStage = scored.isQualified ? 'SHORTLISTED' : 'ASSESSMENT_COMPLETED';
                this.updateApplicationStage(app.id, nextStage, `Completed official assessment scoring ${scored.score}/${scored.maxScore} (${scored.percentage}%). Status: ${scored.isQualified ? 'Qualified' : 'Did not meet cut-off'}`);
            }
        }
        this.logAction(student.name, 'STUDENT', 'ASSESSMENT_SUBMITTED', 'ASSESSMENT', assess.title, `Scored ${scored.score}/${scored.maxScore} (${scored.percentage}%). Qualified: ${scored.isQualified}`);
        return attempt;
    }
    // --- Interviews ---
    getInterviews() {
        return safeGetItem(STORAGE_KEYS.INTERVIEWS, INITIAL_INTERVIEWS);
    }
    scheduleInterview(interviewData) {
        const list = this.getInterviews();
        const interview = {
            ...interviewData,
            id: `int_${Date.now()}`,
            status: 'SCHEDULED'
        };
        list.unshift(interview);
        safeSetItem(STORAGE_KEYS.INTERVIEWS, list);
        // Update application stage
        this.updateApplicationStage(interview.applicationId, 'INTERVIEW_SCHEDULED', `Scheduled ${interview.roundTitle} with ${interview.interviewerName}`);
        const sessionUser = this.getSessionUser();
        this.logAction(sessionUser.name, sessionUser.role, 'INTERVIEW_SCHEDULED', 'INTERVIEW', `${interview.studentName} - ${interview.companyName}`, `Scheduled ${interview.roundTitle} for ${interview.scheduledTime}`);
        return interview;
    }
    submitInterviewEvaluation(interviewId, evaluation) {
        const list = this.getInterviews();
        const interview = list.find(i => i.id === interviewId);
        if (!interview)
            return;
        interview.status = 'COMPLETED';
        interview.evaluation = evaluation;
        safeSetItem(STORAGE_KEYS.INTERVIEWS, list);
        // Update application stage to INTERVIEW_COMPLETED
        this.updateApplicationStage(interview.applicationId, 'INTERVIEW_COMPLETED', `Completed evaluation: ${evaluation.recommendation}. Rating: ${evaluation.overallRating}/5`);
        this.logAction(interview.interviewerName, 'COMPANY_INTERVIEWER', 'INTERVIEW_EVALUATION', 'INTERVIEW', `${interview.studentName} - ${interview.roundTitle}`, `Submitted evaluation recommendation: ${evaluation.recommendation}`);
    }
    // --- Offers & Placements ---
    getOffers() {
        return safeGetItem(STORAGE_KEYS.OFFERS, INITIAL_OFFERS);
    }
    issueOffer(offerData) {
        const list = this.getOffers();
        const offer = {
            ...offerData,
            id: `off_${Date.now()}`,
            issuedDate: new Date().toISOString().split('T')[0],
            status: 'ISSUED'
        };
        list.unshift(offer);
        safeSetItem(STORAGE_KEYS.OFFERS, list);
        // Update application stage
        this.updateApplicationStage(offer.applicationId, 'OFFERED', `Job offer extended: ${offer.ctcLpa} LPA for ${offer.jobRole}`);
        const sessionUser = this.getSessionUser();
        this.logAction(sessionUser.name, 'COMPANY_RECRUITER', 'OFFER_EXTENDED', 'OFFER', `${offer.studentName} - ${offer.companyName}`, `Issued official campus offer (${offer.ctcLpa} LPA)`);
        return offer;
    }
    respondToOffer(offerId, decision, reason) {
        const list = this.getOffers();
        const offer = list.find(o => o.id === offerId);
        if (!offer)
            return;
        offer.status = decision;
        offer.decisionDate = new Date().toISOString().split('T')[0];
        offer.decisionReason = reason;
        safeSetItem(STORAGE_KEYS.OFFERS, list);
        const nextStage = decision === 'ACCEPTED' ? 'OFFER_ACCEPTED' : 'OFFER_DECLINED';
        this.updateApplicationStage(offer.applicationId, nextStage, `Student ${decision.toLowerCase()} offer. Reason: ${reason || 'N/A'}`);
        if (decision === 'ACCEPTED') {
            const students = this.getStudents();
            const student = students.find(s => s.id === offer.studentId);
            if (student) {
                student.placementStatus = 'PLACED';
                safeSetItem(STORAGE_KEYS.STUDENTS, students);
            }
            offer.placementConfirmationStatus = 'PENDING_CONFIRMATION';
            safeSetItem(STORAGE_KEYS.OFFERS, list);
        }
        this.logAction(offer.studentName, 'STUDENT', `OFFER_${decision}`, 'OFFER', `${offer.companyName} (${offer.ctcLpa} LPA)`, `Candidate ${decision.toLowerCase()} offer`);
    }
    confirmPlacement(offerId) {
        const list = this.getOffers();
        const offer = list.find(o => o.id === offerId);
        if (!offer)
            return null;
        offer.placementConfirmationStatus = 'CONFIRMED';
        offer.placementConfirmed = true;
        offer.confirmedAt = new Date().toISOString();
        safeSetItem(STORAGE_KEYS.OFFERS, list);
        // Ensure student placement status is PLACED
        const students = this.getStudents();
        const student = students.find(s => s.id === offer.studentId);
        if (student) {
            student.placementStatus = 'PLACED';
            safeSetItem(STORAGE_KEYS.STUDENTS, students);
        }
        const sessionUser = this.getSessionUser();
        this.logAction(sessionUser.name, sessionUser.role, 'PLACEMENT_CONFIRMED', 'PLACEMENT', `${offer.studentName} - ${offer.companyName}`, `Officially confirmed institutional placement record (${offer.ctcLpa} LPA)`);
        return offer;
    }
    // --- Department Coordinators Management ---
    getCoordinators() {
        return safeGetItem(STORAGE_KEYS.COORDINATORS, INITIAL_COORDINATORS);
    }
    createCoordinator(coordData) {
        const list = this.getCoordinators();
        const newCoord = {
            id: `coord_${Date.now()}`,
            name: coordData.name,
            email: coordData.email,
            department: coordData.department,
            status: coordData.status || 'ACTIVE',
            assignedBatch: coordData.assignedBatch || 2026,
            phone: coordData.phone || '+91 98000 00000'
        };
        list.push(newCoord);
        safeSetItem(STORAGE_KEYS.COORDINATORS, list);
        const sessionUser = this.getSessionUser();
        this.logAction(sessionUser.name, sessionUser.role, 'COORDINATOR_CREATED', 'COORDINATOR', newCoord.name, `Created department coordinator account for ${newCoord.department}`);
        return newCoord;
    }
    toggleCoordinatorStatus(coordId) {
        const list = this.getCoordinators();
        const coord = list.find(c => c.id === coordId || c._id === coordId || c.email === coordId);
        if (!coord)
            return null;
        coord.status = coord.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
        safeSetItem(STORAGE_KEYS.COORDINATORS, list);
        const sessionUser = this.getSessionUser();
        this.logAction(sessionUser.name, sessionUser.role, 'COORDINATOR_STATUS_CHANGED', 'COORDINATOR', coord.name, `Toggled status to ${coord.status}`);
        return coord;
    }
    // --- Analytics & Summary ---
    getPlacementSummary(departmentFilter, batchFilter) {
        let students = this.getStudents();
        let offers = this.getOffers();
        if (departmentFilter && departmentFilter !== 'ALL') {
            students = students.filter(s => s.department === departmentFilter);
            offers = offers.filter(o => o.studentDepartment === departmentFilter);
        }
        if (batchFilter) {
            students = students.filter(s => s.graduationBatch === batchFilter);
        }
        const totalRegistered = students.length;
        const eligibleStudents = students.filter(s => s.placementStatus !== 'RESTRICTED' && s.placementStatus !== 'OPTED_OUT').length;
        return calculatePlacementSummary(totalRegistered, eligibleStudents, offers);
    }
    // --- Notifications ---
    getNotifications() {
        return safeGetItem(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    }
    addNotification(notif) {
        const list = this.getNotifications();
        const newItem = {
            ...notif,
            id: `notif_${Date.now()}`,
            createdAt: new Date().toISOString(),
            read: false
        };
        list.unshift(newItem);
        safeSetItem(STORAGE_KEYS.NOTIFICATIONS, list);
    }
    markNotificationAsRead(id) {
        const list = this.getNotifications();
        const found = list.find(n => n.id === id);
        if (found) {
            found.read = true;
            safeSetItem(STORAGE_KEYS.NOTIFICATIONS, list);
        }
    }
    markAllNotificationsAsRead() {
        const list = this.getNotifications();
        list.forEach(n => n.read = true);
        safeSetItem(STORAGE_KEYS.NOTIFICATIONS, list);
    }
    // --- Announcements ---
    getAnnouncements() {
        return safeGetItem(STORAGE_KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS);
    }
    createAnnouncement(announcement) {
        const list = this.getAnnouncements();
        const newItem = {
            ...announcement,
            id: `ann_${Date.now()}`,
            publishedAt: new Date().toISOString(),
            isArchived: false
        };
        list.unshift(newItem);
        safeSetItem(STORAGE_KEYS.ANNOUNCEMENTS, list);
        const sessionUser = this.getSessionUser();
        this.logAction(sessionUser.name, sessionUser.role, 'ANNOUNCEMENT_PUBLISHED', 'POLICY', newItem.title, 'Broadcasted campus announcement');
        return newItem;
    }
    // --- Audit Logs ---
    getAuditLogs() {
        return safeGetItem(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
    }
    logAction(actorName, actorRole, action, targetType, targetName, details) {
        const logs = this.getAuditLogs();
        const logItem = {
            id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            timestamp: new Date().toISOString(),
            actorName,
            actorRole,
            action,
            targetType,
            targetName,
            details
        };
        logs.unshift(logItem);
        safeSetItem(STORAGE_KEYS.AUDIT_LOGS, logs.slice(0, 100)); // Keep latest 100 logs
    }
    // --- Demo Data Reset ---
    resetDemoData() {
        Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
        safeSetItem(STORAGE_KEYS.CURRENT_USER, DEMO_USERS[0]);
        safeSetItem(STORAGE_KEYS.SETTINGS, INITIAL_INSTITUTION_SETTINGS);
        safeSetItem(STORAGE_KEYS.COMPANIES, INITIAL_COMPANIES);
        safeSetItem(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
        safeSetItem(STORAGE_KEYS.DRIVES, INITIAL_DRIVES);
        safeSetItem(STORAGE_KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
        safeSetItem(STORAGE_KEYS.ASSESSMENTS, INITIAL_ASSESSMENTS);
        safeSetItem(STORAGE_KEYS.INTERVIEWS, INITIAL_INTERVIEWS);
        safeSetItem(STORAGE_KEYS.OFFERS, INITIAL_OFFERS);
        safeSetItem(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
        safeSetItem(STORAGE_KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS);
        safeSetItem(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
        safeSetItem(STORAGE_KEYS.COORDINATORS, INITIAL_COORDINATORS);
    }
    // --- CSV Export Helper ---
    exportToCsv(filename, headers, rows) {
        const escapeCsv = (val) => {
            const str = String(val ?? '');
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };
        const csvContent = [
            headers.map(escapeCsv).join(','),
            ...rows.map(row => row.map(escapeCsv).join(','))
        ].join('\r\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `${filename}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}
export const mockService = MockPlacementService.getInstance();
