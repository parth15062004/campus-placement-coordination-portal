/**
 * Placement Domain Data Hook
 * Provides drives, applications, companies, interviews, offers, and mutations.
 */
import { usePlacement } from '../context/PlacementContext';
export function usePlacementData() {
    const { students, companies, drives, applications, assessments, interviews, offers, refreshData, updateStudentProfile, verifyDocument, updateCompanyStatus, createCompany, createDrive, updateDriveStatus, applyToDrive, updateApplicationStage, scheduleInterview, submitInterviewEvaluation, issueOffer, respondToOffer } = usePlacement();
    return {
        students,
        companies,
        drives,
        applications,
        assessments,
        interviews,
        offers,
        refreshData,
        updateStudentProfile,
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
        respondToOffer
    };
}
