// Domain 1: Authentication & Identity
export { User } from './User.js';
export { RefreshSession } from './RefreshSession.js';
export { PasswordResetOtp } from './PasswordResetOtp.js';
export { UserRoleAssignment } from './UserRoleAssignment.js';

// Domain 2: Institution & Students
export { Department } from './Department.js';
export { StudentProfile } from './StudentProfile.js';
export { Institution } from './Institution.js';
export { AcademicYear } from './AcademicYear.js';
export { Batch } from './Batch.js';
export { InstitutionPolicy } from './InstitutionPolicy.js';
export { InstitutionSetting } from './InstitutionSetting.js';
export { Document } from './Document.js';

// Domain 3: Company & Recruitment
export { Company } from './Company.js';
export { CompanyMembership } from './CompanyMembership.js';
export { PlacementDrive } from './PlacementDrive.js';
export { JobRole } from './JobRole.js';
export { Application } from './Application.js';
export { ApplicationEvent } from './ApplicationEvent.js';
export { Interview } from './Interview.js';
export { InterviewEvaluation } from './InterviewEvaluation.js';
export { Offer } from './Offer.js';
export { PlacementRecord } from './PlacementRecord.js';
export { EligibilityEvaluation } from './EligibilityEvaluation.js';

// Domain 4: Portfolio & Storage
export { ResumeVersion } from './ResumeVersion.js';
export { MediaFile } from './MediaFile.js';

// Domain 5: Assessments
export { QuestionBank } from './QuestionBank.js';
export { AssessmentQuestion } from './AssessmentQuestion.js';
export { Assessment } from './Assessment.js';
export { AssessmentAttempt } from './AssessmentAttempt.js';
export { AssessmentAssignment } from './AssessmentAssignment.js';

// Domain 6: Communication & Governance
export { Notification } from './Notification.js';
export { Announcement } from './Announcement.js';
export { AuditLog } from './AuditLog.js';
