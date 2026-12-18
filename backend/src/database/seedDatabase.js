import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { initializeDatabase } from './initializeCollections.js';
import * as Models from '../models/index.js';
import { hashPassword } from '../utils/password.js';
import { calculateCgpa, calculateTotalBacklogs } from '../utils/academicCalculations.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Idempotently seeds synthetic demographic, company, drive, student, and workflow records
 * into local MongoDB (campus_placement_portal_final) without duplicating data across successive runs.
 */
export async function seedDatabase() {
  await connectDatabase();
  await initializeDatabase();

  console.info('\n[DB Seeding] Loading synthetic demo data from seedData.json...');
  const rawSeed = fs.readFileSync(path.join(__dirname, 'seedData.json'), 'utf8');
  const seed = JSON.parse(rawSeed);

  // Compute Argon2id password hashes for canonical roles
  console.info('[DB Seeding] Computing Argon2id password hashes for demo roles...');
  const studentPasswordHash = await hashPassword('student123');
  const adminPasswordHash = await hashPassword('admin123');
  const coordPasswordHash = await hashPassword('coord123');
  const recruiterPasswordHash = await hashPassword('recruiter123');
  const fallbackPasswordHash = await hashPassword('demoPassword123!');

  function getPasswordHashForRole(role) {
    if (role === 'STUDENT') return studentPasswordHash;
    if (role === 'CRPC_COORDINATOR' || role === 'CRPC_SUPER_ADMIN' || role === 'CRPC_OFFICER') return adminPasswordHash;
    if (role === 'DEPARTMENT_COORDINATOR' || role === 'DEPT_COORDINATOR') return coordPasswordHash;
    if (role === 'COMPANY_RECRUITER' || role === 'COMPANY_INTERVIEWER') return recruiterPasswordHash;
    return fallbackPasswordHash;
  }

  const counts = {};

  // 1. Institution
  await Models.Institution.findOneAndUpdate(
    { code: 'MITAOE' },
    {
      $set: {
        code: 'MITAOE',
        name: 'MIT Academy of Engineering, Alandi, Pune',
        affiliatingUniversity: 'Savitribai Phule Pune University',
        autonomousStatus: true,
        address: {
          street: 'Alandi-Markal Road, Alandi (D)',
          city: 'Pune',
          state: 'Maharashtra',
          pincode: '412105'
        },
        website: 'https://mitaoe.ac.in',
        contactEmail: 'director@mitaoe.ac.in',
        contactPhone: '+91 20 30253500'
      }
    },
    { upsert: true, new: true }
  );
  counts['institutions'] = await Models.Institution.countDocuments();

  // 2. Academic Years
  await Models.AcademicYear.findOneAndUpdate(
    { yearString: '2025-2026' },
    {
      $set: {
        yearString: '2025-2026',
        seasonName: '2025-2026 - Phase 1 (Campus Drives 2026 Batch)',
        isActive: true,
        startDate: new Date('2025-07-01'),
        endDate: new Date('2026-06-30')
      }
    },
    { upsert: true, new: true }
  );
  counts['academic_years'] = await Models.AcademicYear.countDocuments();

  // 3. Departments
  if (seed.INITIAL_INSTITUTION_SETTINGS?.departments) {
    for (const dept of seed.INITIAL_INSTITUTION_SETTINGS.departments) {
      await Models.Department.findOneAndUpdate(
        { code: dept.code },
        {
          $set: {
            code: dept.code,
            name: dept.name,
            coordinatorName: dept.coordinatorName,
            coordinatorEmail: `${dept.code.toLowerCase()}.coord@mitaoe.ac.in`,
            totalStudentsCount: dept.totalStudents,
            isActive: true
          }
        },
        { upsert: true, new: true }
      );
    }
  }
  counts['departments'] = await Models.Department.countDocuments();

  // 4. Batches
  if (seed.INITIAL_INSTITUTION_SETTINGS?.batches) {
    for (const yr of seed.INITIAL_INSTITUTION_SETTINGS.batches) {
      await Models.Batch.findOneAndUpdate(
        { graduationYear: yr, degree: 'B.Tech' },
        {
          $set: {
            graduationYear: yr,
            degree: 'B.Tech',
            isActive: yr >= 2025
          }
        },
        { upsert: true, new: true }
      );
    }
  }
  counts['batches'] = await Models.Batch.countDocuments();

  // 5. Institution Policies & Settings
  const policy = seed.INITIAL_INSTITUTION_SETTINGS?.placementPolicy || {};
  await Models.InstitutionPolicy.findOneAndUpdate(
    { isActive: true },
    {
      $set: {
        singleOfferPolicy: policy.singleOfferPolicy ?? true,
        dreamThresholdCtc: policy.dreamThresholdCtc ?? 9.0,
        superDreamThresholdCtc: policy.superDreamThresholdCtc ?? 18.0,
        allowMultipleInternships: policy.allowMultipleInternships ?? true,
        maxDrivesAStudentCanApplyTo: policy.maxDrivesAStudentCanApplyTo ?? 15,
        isActive: true
      }
    },
    { upsert: true, new: true }
  );
  counts['institution_policies'] = await Models.InstitutionPolicy.countDocuments();

  await Models.InstitutionSetting.findOneAndUpdate(
    { institutionCode: seed.INITIAL_INSTITUTION_SETTINGS.institutionCode },
    {
      $set: {
        institutionName: seed.INITIAL_INSTITUTION_SETTINGS.institutionName,
        institutionCode: seed.INITIAL_INSTITUTION_SETTINGS.institutionCode,
        currentAcademicYear: seed.INITIAL_INSTITUTION_SETTINGS.currentAcademicYear,
        currentPlacementSeason: seed.INITIAL_INSTITUTION_SETTINGS.currentPlacementSeason,
        placementPolicy: seed.INITIAL_INSTITUTION_SETTINGS.placementPolicy,
        departments: seed.INITIAL_INSTITUTION_SETTINGS.departments,
        batches: seed.INITIAL_INSTITUTION_SETTINGS.batches
      }
    },
    { upsert: true, new: true }
  );
  counts['institution_settings'] = await Models.InstitutionSetting.countDocuments();

  // 6. Companies
  if (seed.INITIAL_COMPANIES) {
    for (const comp of seed.INITIAL_COMPANIES) {
      await Models.Company.findOneAndUpdate(
        { name: comp.name },
        {
          $set: {
            legacyId: comp.id,
            name: comp.name,
            website: comp.website,
            industry: comp.industry,
            description: comp.description,
            headquarters: comp.headquarters,
            registrationDate: comp.registrationDate,
            verificationStatus: comp.verificationStatus,
            rejectionReason: comp.rejectionReason,
            suspensionReason: comp.suspensionReason,
            primaryContactName: comp.primaryContactName,
            primaryContactEmail: comp.primaryContactEmail,
            primaryContactPhone: comp.primaryContactPhone,
            tier: comp.tier,
            activeDriveCount: comp.activeDriveCount,
            totalHires: comp.totalHires,
            notes: comp.notes
          }
        },
        { upsert: true, new: true }
      );
    }
  }
  counts['companies'] = await Models.Company.countDocuments();

  // 7. Users (Demo Users from seedData)
  if (seed.DEMO_USERS) {
    for (const usr of seed.DEMO_USERS) {
      const email = usr.email.trim().toLowerCase();
      await Models.User.findOneAndUpdate(
        { email },
        {
          $set: {
            legacyId: usr.id,
            email,
            normalizedEmail: email,
            passwordHash: getPasswordHashForRole(usr.role),
            name: usr.name,
            role: usr.role,
            accountStatus: 'ACTIVE',
            avatarUrl: usr.avatarUrl,
            phone: usr.phone,
            departmentCode: usr.department,
            studentProfileId: usr.studentId,
            companyId: usr.companyId,
            designation: usr.designation,
            isActive: true
          }
        },
        { upsert: true, new: true }
      );
    }
  }

  // 7b. Explicit Seed of the 5 Department Coordinators
  const departmentCoordinators = [
    {
      name: 'Prof. Rajesh Kulkarni',
      email: 'coordinator@mitaoe.ac.in',
      departmentCode: 'CSE',
      department: 'Computer Science and Engineering',
      phone: '+91 98232 99014'
    },
    {
      name: 'Prof. Rajesh Kulkarni',
      email: 'rajesh.kulkarni@mitaoe.ac.in',
      departmentCode: 'CSE',
      department: 'Computer Science and Engineering',
      phone: '+91 98232 99014'
    },
    {
      name: 'Prof. Sunita Patil',
      email: 'coordinator.it@mitaoe.ac.in',
      departmentCode: 'IT',
      department: 'Information Technology',
      phone: '+91 98221 44001'
    },
    {
      name: 'Prof. Anand Joshi',
      email: 'coordinator.entc@mitaoe.ac.in',
      departmentCode: 'ENTC',
      department: 'Electronics and Telecommunication Engineering',
      phone: '+91 98222 33112'
    },
    {
      name: 'Prof. Milind Shinde',
      email: 'coordinator.mech@mitaoe.ac.in',
      departmentCode: 'MECH',
      department: 'Mechanical Engineering',
      phone: '+91 98225 77889'
    },
    {
      name: 'Prof. Swati More',
      email: 'coordinator.chem@mitaoe.ac.in',
      departmentCode: 'CHEM',
      department: 'Chemical Engineering',
      phone: '+91 98229 11223'
    }
  ];

  for (const coord of departmentCoordinators) {
    const email = coord.email.trim().toLowerCase();
    await Models.User.findOneAndUpdate(
      { email },
      {
        $set: {
          name: coord.name,
          email,
          normalizedEmail: email,
          passwordHash: coordPasswordHash,
          role: 'DEPARTMENT_COORDINATOR',
          accountStatus: 'ACTIVE',
          isActive: true,
          departmentCode: coord.departmentCode,
          phone: coord.phone,
          designation: `${coord.department} Placement Coordinator`
        }
      },
      { upsert: true, new: true }
    );
  }

  // 7c. Direct Gateway Alias Accounts for Ease of Testing
  const gatewayAliases = [
    {
      email: 'officer@mitaoe.ac.in',
      name: 'Prof. Ananya Iyer',
      role: 'CRPC_COORDINATOR',
      hash: adminPasswordHash,
      designation: 'Central Placement & Corporate Relations Coordinator'
    },
    {
      email: 'student@mitaoe.ac.in',
      name: 'Aarav Sharma',
      role: 'STUDENT',
      hash: studentPasswordHash,
      studentProfileId: 'std_01',
      departmentCode: 'CSE',
      designation: 'B.Tech CSE Final Year Student'
    },
    {
      email: 'recruiter@google.com',
      name: 'Devika Sen',
      role: 'COMPANY_RECRUITER',
      hash: recruiterPasswordHash,
      companyId: 'comp_01',
      designation: 'Staff University Talent Lead - APAC'
    }
  ];

  for (const alias of gatewayAliases) {
    const email = alias.email.trim().toLowerCase();
    await Models.User.findOneAndUpdate(
      { email },
      {
        $set: {
          name: alias.name,
          email,
          normalizedEmail: email,
          passwordHash: alias.hash,
          role: alias.role,
          accountStatus: 'ACTIVE',
          isActive: true,
          studentProfileId: alias.studentProfileId,
          companyId: alias.companyId,
          departmentCode: alias.departmentCode,
          designation: alias.designation
        }
      },
      { upsert: true, new: true }
    );
  }

  counts['users'] = await Models.User.countDocuments();

  // 8. Student Profiles & Embedded Documents
  const docMetadataList = [];
  if (seed.INITIAL_STUDENTS) {
    for (const stu of seed.INITIAL_STUDENTS) {
      // Ensure 8 semesters structure
      let semesters = stu.semesters || [];
      if (semesters.length < 8) {
        const fullSemesters = [];
        for (let i = 1; i <= 8; i++) {
          const yr = Math.ceil(i / 2);
          const existingSem = semesters.find(s => s.semester === i);
          if (existingSem) {
            fullSemesters.push(existingSem);
          } else {
            fullSemesters.push({
              semester: i,
              academicYear: `Year ${yr}`,
              sgpa: '',
              creditsEarned: 22,
              liveBacklogs: 0,
              closedBacklogs: 0
            });
          }
        }
        semesters = fullSemesters;
      }

      // Authoritative CGPA calculation
      const cgpaCalc = calculateCgpa(semesters);
      const backlogsCalc = calculateTotalBacklogs(semesters);

      const stuEmail = stu.email.trim().toLowerCase();
      const user = await Models.User.findOne({ normalizedEmail: stuEmail });

      const profile = await Models.StudentProfile.findOneAndUpdate(
        { prnNumber: stu.studentId },
        {
          $set: {
            legacyId: stu.id,
            userId: user ? String(user._id) : (stu.userId || stu.id),
            prnNumber: stu.studentId,
            studentId: stu.studentId,
            name: stu.name,
            email: stuEmail,
            personalEmail: stu.personalEmail?.toLowerCase(),
            phone: stu.phone,
            alternatePhone: stu.alternatePhone,
            emergencyContact: stu.emergencyContact,
            gender: stu.gender || 'MALE',
            dateOfBirth: stu.dateOfBirth || '2004-05-14',
            bloodGroup: stu.bloodGroup || 'O+',
            category: stu.category || 'General',
            nationality: stu.nationality || 'Indian',
            currentAddress: stu.currentAddress,
            permanentAddress: stu.permanentAddress,
            city: stu.city,
            state: stu.state,
            pincode: stu.pincode,
            department: stu.department,
            degree: stu.degree || 'B.Tech',
            graduationBatch: stu.graduationBatch || 2026,
            cgpa: cgpaCalc.cgpa !== null ? cgpaCalc.cgpa : (stu.cgpa || 0),
            cgpaDisplay: cgpaCalc.cgpaDisplay || (stu.cgpa ? String(stu.cgpa) : 'Not Available'),
            tenthPercentage: stu.tenthPercentage || 0,
            tenthBoard: stu.tenthBoard || 'CBSE',
            twelfthPercentage: stu.twelfthPercentage || 0,
            twelfthBoard: stu.twelfthBoard || 'State Board',
            activeBacklogs: backlogsCalc.liveBacklogs,
            historicalBacklogs: backlogsCalc.closedBacklogs,
            semesters,
            skills: stu.skills || [],
            projects: stu.projects || [],
            internships: stu.internships || [],
            certifications: stu.certifications || [],
            achievements: stu.achievements || [],
            codingProfiles: stu.codingProfiles || {},
            resumes: stu.resumes || [],
            documents: stu.documents || [],
            isDocumentVerified: stu.isDocumentVerified ?? true,
            placementStatus: stu.placementStatus || 'SEEKING',
            placementRestriction: stu.placementRestriction || 'NONE',
            preferences: stu.preferences || {},
            visibilitySettings: stu.visibilitySettings || {},
            bookmarkedDriveIds: stu.bookmarkedDriveIds || []
          }
        },
        { upsert: true, new: true }
      );

      // Link User to StudentProfile
      if (user) {
        user.studentProfileId = String(profile._id);
        await user.save();
      }

      // Collect documents for the standalone documents metadata collection
      if (stu.documents && Array.isArray(stu.documents)) {
        for (const doc of stu.documents) {
          docMetadataList.push({
            documentId: doc.id,
            displayName: doc.name,
            documentType: doc.type,
            fileName: doc.fileName,
            fileSizeKb: doc.fileSizeKb,
            storageKey: `students/${stu.studentId}/${doc.fileName}`,
            ownerId: stu.studentId,
            uploadedAt: new Date(doc.uploadedAt || Date.now()),
            verificationStatus: doc.verificationStatus,
            verificationComment: doc.verificationComment,
            verifiedBy: doc.verifiedBy,
            verifiedAt: doc.verifiedAt ? new Date(doc.verifiedAt) : null
          });
        }
      }
    }
  }
  counts['student_profiles'] = await Models.StudentProfile.countDocuments();

  // 9. Documents Collection (Metadata only)
  for (const doc of docMetadataList) {
    await Models.Document.findOneAndUpdate(
      { documentId: doc.documentId },
      { $set: doc },
      { upsert: true, new: true }
    );
  }
  counts['documents'] = await Models.Document.countDocuments();

  // 10. Placement Drives
  if (seed.INITIAL_DRIVES) {
    for (const drv of seed.INITIAL_DRIVES) {
      await Models.PlacementDrive.findOneAndUpdate(
        { legacyId: drv.id },
        {
          $set: {
            legacyId: drv.id,
            companyId: drv.companyId,
            companyName: drv.companyName,
            jobTitle: drv.jobTitle,
            description: drv.description,
            jobRoleCategory: drv.jobRoleCategory,
            employmentType: drv.employmentType,
            workLocation: drv.workLocation,
            workMode: drv.workMode,
            ctcLpa: drv.ctcLpa,
            stipendPerMonth: drv.stipendPerMonth,
            positionsCount: drv.positionsCount,
            requiredSkills: drv.requiredSkills,
            eligibility: drv.eligibility,
            stages: drv.stages,
            applicationDeadline: drv.applicationDeadline,
            driveDate: drv.driveDate,
            status: drv.status,
            linkedAssessmentId: drv.linkedAssessmentId
          }
        },
        { upsert: true, new: true }
      );
    }
  }
  counts['placement_drives'] = await Models.PlacementDrive.countDocuments();

  // 11. Applications
  if (seed.INITIAL_APPLICATIONS) {
    for (const app of seed.INITIAL_APPLICATIONS) {
      await Models.Application.findOneAndUpdate(
        { studentId: app.studentId, driveId: app.driveId },
        {
          $set: {
            legacyId: app.id,
            driveId: app.driveId,
            driveTitle: app.driveTitle,
            companyId: app.companyId,
            companyName: app.companyName,
            studentId: app.studentId,
            studentName: app.studentName,
            studentDepartment: app.studentDepartment,
            studentBatch: app.studentBatch,
            studentCgpa: app.studentCgpa,
            appliedAt: app.appliedAt,
            currentStage: app.currentStage,
            currentStageName: app.currentStageName,
            resumeVersionId: app.resumeVersionId,
            resumeFileName: app.resumeFileName,
            snapshot: app.snapshot,
            eligibilitySnapshot: app.eligibilitySnapshot,
            assessmentScore: app.assessmentScore,
            stageHistory: app.stageHistory
          }
        },
        { upsert: true, new: true }
      );
    }
  }
  counts['applications'] = await Models.Application.countDocuments();

  // 12. Assessments & Questions
  if (seed.INITIAL_ASSESSMENTS) {
    for (const asmt of seed.INITIAL_ASSESSMENTS) {
      await Models.Assessment.findOneAndUpdate(
        { legacyId: asmt.id },
        {
          $set: {
            legacyId: asmt.id,
            title: asmt.title,
            isOfficial: asmt.isOfficial,
            linkedDriveId: asmt.linkedDriveId,
            companyName: asmt.companyName,
            topic: asmt.topic,
            durationMinutes: asmt.durationMinutes,
            passThresholdPercentage: asmt.passThresholdPercentage,
            questions: asmt.questions,
            instructions: asmt.instructions,
            status: asmt.status,
            scheduledStart: asmt.scheduledStart,
            scheduledEnd: asmt.scheduledEnd
          }
        },
        { upsert: true, new: true }
      );

      // Index individual questions into assessment_questions collection
      if (asmt.questions && Array.isArray(asmt.questions)) {
        for (const q of asmt.questions) {
          await Models.AssessmentQuestion.findOneAndUpdate(
            { legacyId: q.id },
            {
              $set: {
                legacyId: q.id,
                questionText: q.questionText,
                options: q.options,
                correctOption: q.correctOption,
                marks: q.marks,
                negativeMarks: q.negativeMarks || 0,
                topic: q.topic,
                explanation: q.explanation
              }
            },
            { upsert: true, new: true }
          );
        }
      }
    }
  }
  counts['assessments'] = await Models.Assessment.countDocuments();
  counts['assessment_questions'] = await Models.AssessmentQuestion.countDocuments();

  // 13. Interviews
  if (seed.INITIAL_INTERVIEWS) {
    for (const intv of seed.INITIAL_INTERVIEWS) {
      await Models.Interview.findOneAndUpdate(
        { legacyId: intv.id },
        {
          $set: {
            legacyId: intv.id,
            applicationId: intv.applicationId,
            driveId: intv.driveId,
            companyId: intv.companyId,
            companyName: intv.companyName,
            studentId: intv.studentId,
            studentName: intv.studentName,
            studentDepartment: intv.studentDepartment,
            roundType: intv.roundType,
            roundTitle: intv.roundTitle,
            scheduledTime: intv.scheduledTime,
            durationMinutes: intv.durationMinutes,
            mode: intv.mode,
            meetingUrlOrVenue: intv.meetingUrlOrVenue,
            interviewerId: intv.interviewerId,
            interviewerName: intv.interviewerName,
            interviewerEmail: intv.interviewerEmail,
            status: intv.status,
            rescheduleReason: intv.rescheduleReason,
            evaluation: intv.evaluation
          }
        },
        { upsert: true, new: true }
      );
    }
  }
  counts['interviews'] = await Models.Interview.countDocuments();

  // 14. Offers
  if (seed.INITIAL_OFFERS) {
    for (const ofr of seed.INITIAL_OFFERS) {
      await Models.Offer.findOneAndUpdate(
        { legacyId: ofr.id },
        {
          $set: {
            legacyId: ofr.id,
            applicationId: ofr.applicationId,
            studentId: ofr.studentId,
            studentName: ofr.studentName,
            studentDepartment: ofr.studentDepartment,
            companyId: ofr.companyId,
            companyName: ofr.companyName,
            driveId: ofr.driveId,
            jobRole: ofr.jobRole,
            ctcLpa: ofr.ctcLpa,
            baseSalaryLpa: ofr.baseSalaryLpa,
            variableBonusLpa: ofr.variableBonusLpa,
            joiningBonusLpa: ofr.joiningBonusLpa,
            workLocation: ofr.workLocation,
            issuedDate: ofr.issuedDate,
            acceptanceDeadline: ofr.acceptanceDeadline,
            expectedJoiningDate: ofr.expectedJoiningDate,
            status: ofr.status,
            placementConfirmationStatus: ofr.status === 'ACCEPTED' ? 'CONFIRMED' : 'PENDING',
            placementConfirmed: ofr.status === 'ACCEPTED',
            decisionDate: ofr.decisionDate,
            decisionReason: ofr.decisionReason,
            offerLetterFileName: ofr.offerLetterFileName
          }
        },
        { upsert: true, new: true }
      );

      // If offer is ACCEPTED, record it in placement_records
      if (ofr.status === 'ACCEPTED') {
        await Models.PlacementRecord.findOneAndUpdate(
          { offerId: ofr.id },
          {
            $set: {
              studentId: ofr.studentId,
              companyId: ofr.companyId,
              offerId: ofr.id,
              academicYear: '2025-2026',
              finalCtcLpa: ofr.ctcLpa,
              verifiedByCrpc: true,
              verifiedDate: new Date()
            }
          },
          { upsert: true, new: true }
        );
      }
    }
  }
  counts['offers'] = await Models.Offer.countDocuments();
  counts['placement_records'] = await Models.PlacementRecord.countDocuments();

  // 15. Announcements
  if (seed.INITIAL_ANNOUNCEMENTS) {
    for (const anc of seed.INITIAL_ANNOUNCEMENTS) {
      await Models.Announcement.findOneAndUpdate(
        { legacyId: anc.id },
        {
          $set: {
            legacyId: anc.id,
            title: anc.title,
            content: anc.content,
            priority: anc.priority,
            targetDepartments: anc.targetDepartments,
            targetBatches: anc.targetBatches,
            publishedBy: anc.publishedBy,
            publishedAt: anc.publishedAt,
            isArchived: anc.isArchived
          }
        },
        { upsert: true, new: true }
      );
    }
  }
  counts['announcements'] = await Models.Announcement.countDocuments();

  // 16. Notifications
  if (seed.INITIAL_NOTIFICATIONS) {
    for (const notif of seed.INITIAL_NOTIFICATIONS) {
      await Models.Notification.findOneAndUpdate(
        { legacyId: notif.id },
        {
          $set: {
            legacyId: notif.id,
            userId: notif.userId,
            targetRole: notif.targetRole,
            title: notif.title,
            message: notif.message,
            category: notif.category,
            linkUrl: notif.linkUrl,
            read: notif.read,
            createdAt: notif.createdAt
          }
        },
        { upsert: true, new: true }
      );
    }
  }
  counts['notifications'] = await Models.Notification.countDocuments();

  // 17. Audit Logs
  if (seed.INITIAL_AUDIT_LOGS) {
    for (const log of seed.INITIAL_AUDIT_LOGS) {
      await Models.AuditLog.findOneAndUpdate(
        { legacyId: log.id },
        {
          $set: {
            legacyId: log.id,
            timestamp: log.timestamp,
            actorName: log.actorName,
            actorRole: log.actorRole,
            action: log.action,
            targetType: log.targetType,
            targetName: log.targetName,
            details: log.details
          }
        },
        { upsert: true, new: true }
      );
    }
  }
  counts['audit_logs'] = await Models.AuditLog.countDocuments();

  // 18. Taxonomies: Standard Job Roles & Question Banks
  const standardRoles = [
    { title: 'Software Engineer', category: 'Software Development', description: 'Core product development' },
    { title: 'Data Analytics Engineer', category: 'Data & Analytics', description: 'Business intelligence and pipelines' },
    { title: 'Graduate Engineer Trainee', category: 'Core Engineering', description: 'Systems and embedded devices' }
  ];
  for (const jr of standardRoles) {
    await Models.JobRole.findOneAndUpdate({ title: jr.title }, { $set: jr }, { upsert: true });
  }
  counts['job_roles'] = await Models.JobRole.countDocuments();

  const standardBanks = [
    { name: 'CS Fundamentals & Data Structures', topic: 'Computer Science', description: 'Standard university assessment bank' },
    { name: 'Quantitative & Logical Reasoning', topic: 'General Aptitude', description: 'Placement aptitude preparation bank' }
  ];
  for (const qb of standardBanks) {
    await Models.QuestionBank.findOneAndUpdate({ name: qb.name }, { $set: qb }, { upsert: true });
  }
  counts['question_banks'] = await Models.QuestionBank.countDocuments();

  // 19. Company Memberships
  const googleComp = await Models.Company.findOne({ name: 'Google India' });
  const devikaUser = await Models.User.findOne({ email: 'devika.sen@google.com' });
  const siddharthUser = await Models.User.findOne({ email: 'siddharth.rao@google.com' });
  if (googleComp && devikaUser) {
    await Models.CompanyMembership.findOneAndUpdate(
      { companyId: googleComp._id, userId: devikaUser._id },
      { $set: { companyId: googleComp._id, userId: devikaUser._id, memberRole: 'RECRUITER', isActive: true } },
      { upsert: true }
    );
  }
  if (googleComp && siddharthUser) {
    await Models.CompanyMembership.findOneAndUpdate(
      { companyId: googleComp._id, userId: siddharthUser._id },
      { $set: { companyId: googleComp._id, userId: siddharthUser._id, memberRole: 'INTERVIEWER', isActive: true } },
      { upsert: true }
    );
  }
  counts['company_memberships'] = await Models.CompanyMembership.countDocuments();

  // 20. User Role Assignments
  const deanUser = await Models.User.findOne({ email: 'dean.crpc@mitaoe.ac.in' });
  if (deanUser) {
    await Models.UserRoleAssignment.findOneAndUpdate(
      { userId: deanUser._id, role: 'CRPC_SUPER_ADMIN' },
      { $set: { userId: deanUser._id, role: 'CRPC_SUPER_ADMIN', scope: {} } },
      { upsert: true }
    );
  }
  counts['user_role_assignments'] = await Models.UserRoleAssignment.countDocuments();

  // Pre-seed eligibility evaluations for std_01 on drive_01
  await Models.EligibilityEvaluation.findOneAndUpdate(
    { studentId: 'std_01', driveId: 'drive_01' },
    {
      $set: {
        studentId: 'std_01',
        driveId: 'drive_01',
        isEligible: true,
        overallScore: 92,
        reasons: ['CGPA meets required 8.0', 'No active backlogs', 'Branch CSE is eligible']
      }
    },
    { upsert: true }
  );
  counts['eligibility_evaluations'] = await Models.EligibilityEvaluation.countDocuments();

  console.info('\n--- Database Seeding Summary (Document Counts) ---');
  console.table(Object.entries(counts).map(([collection, count]) => ({ Collection: collection, DocumentCount: count })));
  console.info('[DB Seeding] Synthetic seeding completed successfully.\n');

  return counts;
}

// Allow standalone execution via `npm run db:seed` or `node src/database/seedDatabase.js`
if (process.argv[1] && process.argv[1].endsWith('seedDatabase.js')) {
  (async () => {
    try {
      await seedDatabase();
      await disconnectDatabase();
      process.exit(0);
    } catch (error) {
      console.error('[DB Seeding] Fatal seeding failure:', error);
      process.exit(1);
    }
  })();
}
