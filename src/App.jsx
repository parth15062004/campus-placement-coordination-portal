import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PlacementProvider, usePlacement } from './context/PlacementContext';
import { AppLayout } from './components/layout/AppLayout';
// Public Pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
// Public & Auth Gateways
import { LoginPage, StudentLoginPage, CrpcLoginPage, CompanyLoginPage } from './pages/auth/LoginPage';
import { StudentRegisterPage } from './pages/auth/StudentRegisterPage';
import { CompanyRegisterPage } from './pages/auth/CompanyRegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { NotFoundPage } from './pages/auth/NotFoundPage';
// Student
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentPortfolio } from './pages/student/StudentPortfolio';
import { OpportunitiesPage } from './pages/student/OpportunitiesPage';
import { MyApplicationsPage } from './pages/student/MyApplicationsPage';
import { PracticeTestsPage } from './pages/student/PracticeTestsPage';
import { StudentInterviewsPage } from './pages/student/StudentInterviewsPage';
import { StudentOffersPage } from './pages/student/StudentOffersPage';
import { CodingProfilesPage } from './pages/student/CodingProfilesPage';
// CRPC Super Admin
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { InstitutionSettingsPage } from './pages/admin/InstitutionSettingsPage';
import { DepartmentsBatchesPage } from './pages/admin/DepartmentsBatchesPage';
import { UserRoleDirectoryPage } from './pages/admin/UserRoleDirectoryPage';
import { PlacementPolicyPage } from './pages/admin/PlacementPolicyPage';
import { InstitutionalReportsPage } from './pages/admin/InstitutionalReportsPage';
import { AuditLogPage } from './pages/admin/AuditLogPage';
// CRPC Placement Officer
import { OfficerDashboard } from './pages/officer/OfficerDashboard';
import { CompanyManagementPage } from './pages/officer/CompanyManagementPage';
import { DriveManagementPage } from './pages/officer/DriveManagementPage';
import { StudentDirectoryPage } from './pages/officer/StudentDirectoryPage';
import { ApplicationsCoordinationPage } from './pages/officer/ApplicationsCoordinationPage';
import { AssessmentCoordinationPage } from './pages/officer/AssessmentCoordinationPage';
import { InterviewCoordinationPage } from './pages/officer/InterviewCoordinationPage';
import { OfferCoordinationPage } from './pages/officer/OfferCoordinationPage';
import { AnnouncementsPage } from './pages/officer/AnnouncementsPage';
import { PlacementAnalyticsPage } from './pages/officer/PlacementAnalyticsPage';
import { ManageCoordinatorsPage } from './pages/officer/ManageCoordinatorsPage';
import { normalizeRole } from './types/auth.types';
// Department Coordinator
import { DeptDashboard } from './pages/coordinator/DeptDashboard';
import { DeptStudentDirectory } from './pages/coordinator/DeptStudentDirectory';
import { DeptEligibilityMonitor } from './pages/coordinator/DeptEligibilityMonitor';
import { DeptReportsPage } from './pages/coordinator/DeptReportsPage';
// Company Recruiter
import { CompanyDashboard } from './pages/company/CompanyDashboard';
import { CompanyProfilePage } from './pages/company/CompanyProfilePage';
import { CompanyDrivesPage } from './pages/company/CompanyDrivesPage';
import { CandidatePipelinePage } from './pages/company/CandidatePipelinePage';
import { CompanyInterviewsPage } from './pages/company/CompanyInterviewsPage';
import { CompanyOffersPage } from './pages/company/CompanyOffersPage';
// Company Interviewer
import { InterviewerWorkspacePage } from './pages/interviewer/InterviewerWorkspacePage';
import { EvaluationHistoryPage } from './pages/interviewer/EvaluationHistoryPage';
const DashboardRedirect = () => {
    const { currentUser } = usePlacement();
    if (!currentUser)
        return <Navigate to="/login" replace/>;
    const role = normalizeRole(currentUser.role);
    switch (role) {
        case 'STUDENT':
            return <Navigate to="/student/dashboard" replace/>;
        case 'CRPC_COORDINATOR':
            return <Navigate to="/crpc/dashboard" replace/>;
        case 'DEPARTMENT_COORDINATOR':
            return <Navigate to="/coordinator/dashboard" replace/>;
        case 'COMPANY_RECRUITER':
            return <Navigate to="/company/dashboard" replace/>;
        default:
            return <Navigate to="/login" replace/>;
    }
};
export default function App() {
    return (<PlacementProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Homepage & Institutional Information */}
          <Route path="/" element={<HomePage />}/>
          <Route path="/about" element={<AboutPage />}/>
          <Route path="/contact" element={<ContactPage />}/>

          {/* Public 3-Gateway Authentication */}
          <Route path="/login" element={<LoginPage />}/>
          <Route path="/login/student" element={<StudentLoginPage />}/>
          <Route path="/login/crpc" element={<CrpcLoginPage />}/>
          <Route path="/login/company" element={<CompanyLoginPage />}/>

          {/* Backward compatibility for legacy 6-role routes */}
          <Route path="/login/crpc-admin" element={<Navigate to="/login/crpc" replace/>}/>
          <Route path="/login/placement-officer" element={<Navigate to="/login/crpc" replace/>}/>
          <Route path="/login/department-coordinator" element={<Navigate to="/login/crpc" replace/>}/>
          <Route path="/login/company-recruiter" element={<Navigate to="/login/company" replace/>}/>
          <Route path="/login/company-interviewer" element={<Navigate to="/login/company" replace/>}/>

          <Route path="/register/student" element={<StudentRegisterPage />}/>
          <Route path="/register/company" element={<CompanyRegisterPage />}/>
          <Route path="/forgot-password" element={<ForgotPasswordPage />}/>
          <Route path="/dashboard" element={<DashboardRedirect />}/>

          {/* Protected Application Shell */}
          <Route element={<AppLayout />}>
            {/* Student Portal */}
            <Route path="/student/dashboard" element={<StudentDashboard />}/>
            <Route path="/student/portfolio" element={<StudentPortfolio />}/>
            <Route path="/student/opportunities" element={<OpportunitiesPage />}/>
            <Route path="/student/applications" element={<MyApplicationsPage />}/>
            <Route path="/student/practice-tests" element={<PracticeTestsPage />}/>
            <Route path="/student/interviews" element={<StudentInterviewsPage />}/>
            <Route path="/student/offers" element={<StudentOffersPage />}/>
            <Route path="/student/coding-profiles" element={<Navigate to="/student/portfolio?tab=coding_profiles" replace />} />

            {/* CRPC Super Admin Portal */}
            <Route path="/admin/overview" element={<AdminOverviewPage />}/>
            <Route path="/admin/settings" element={<InstitutionSettingsPage />}/>
            <Route path="/admin/departments" element={<DepartmentsBatchesPage />}/>
            <Route path="/admin/users" element={<UserRoleDirectoryPage />}/>
            <Route path="/admin/policy" element={<PlacementPolicyPage />}/>
            <Route path="/admin/reports" element={<InstitutionalReportsPage />}/>
            <Route path="/admin/audit-log" element={<AuditLogPage />}/>

            {/* CRPC Coordinator Portal (Consolidated) */}
            <Route path="/crpc/dashboard" element={<OfficerDashboard />}/>
            <Route path="/crpc/companies" element={<CompanyManagementPage />}/>
            <Route path="/crpc/drives" element={<DriveManagementPage />}/>
            <Route path="/crpc/students" element={<StudentDirectoryPage />}/>
            <Route path="/crpc/applications" element={<ApplicationsCoordinationPage />}/>
            <Route path="/crpc/assessments" element={<AssessmentCoordinationPage />}/>
            <Route path="/crpc/interviews" element={<InterviewCoordinationPage />}/>
            <Route path="/crpc/offers" element={<OfferCoordinationPage />}/>
            <Route path="/crpc/coordinators" element={<ManageCoordinatorsPage />}/>
            <Route path="/crpc/announcements" element={<AnnouncementsPage />}/>
            <Route path="/crpc/analytics" element={<PlacementAnalyticsPage />}/>

            {/* CRPC Placement Officer Portal (Backward Compatibility) */}
            <Route path="/officer/dashboard" element={<OfficerDashboard />}/>
            <Route path="/officer/companies" element={<CompanyManagementPage />}/>
            <Route path="/officer/drives" element={<DriveManagementPage />}/>
            <Route path="/officer/students" element={<StudentDirectoryPage />}/>
            <Route path="/officer/verification" element={<Navigate to="/crpc/dashboard" replace />} />
            <Route path="/officer/applications" element={<ApplicationsCoordinationPage />}/>
            <Route path="/officer/assessments" element={<AssessmentCoordinationPage />}/>
            <Route path="/officer/interviews" element={<InterviewCoordinationPage />}/>
            <Route path="/officer/offers" element={<OfferCoordinationPage />}/>
            <Route path="/officer/coordinators" element={<ManageCoordinatorsPage />}/>
            <Route path="/officer/announcements" element={<AnnouncementsPage />}/>
            <Route path="/officer/analytics" element={<PlacementAnalyticsPage />}/>

            {/* Department Coordinator Portal */}
            <Route path="/coordinator/dashboard" element={<DeptDashboard />}/>
            <Route path="/coordinator/students" element={<DeptStudentDirectory />}/>
            <Route path="/coordinator/verification" element={<Navigate to="/coordinator/dashboard" replace />} />
            <Route path="/coordinator/eligibility" element={<DeptEligibilityMonitor />}/>
            <Route path="/coordinator/reports" element={<DeptReportsPage />}/>

            {/* Company Recruiter Portal */}
            <Route path="/company/dashboard" element={<CompanyDashboard />}/>
            <Route path="/company/profile" element={<CompanyProfilePage />}/>
            <Route path="/company/drives" element={<CompanyDrivesPage />}/>
            <Route path="/company/applications" element={<CandidatePipelinePage />}/>
            <Route path="/company/interviews" element={<CompanyInterviewsPage />}/>
            <Route path="/company/offers" element={<CompanyOffersPage />}/>

            {/* Company Interviewer Portal (Consolidated into Company Recruiter) */}
            <Route path="/interviewer/workspace" element={<Navigate to="/company/interviews" replace />}/>
            <Route path="/interviewer/evaluations" element={<Navigate to="/company/interviews" replace />}/>
          </Route>

          {/* Catch-all Not Found */}
          <Route path="*" element={<NotFoundPage />}/>
        </Routes>
      </BrowserRouter>
    </PlacementProvider>);
}
