# Minimal Express & MongoDB Backend
**Campus Placement Coordination Portal (CRPC - MIT Academy of Engineering)**  
*Architecture: React Frontend → Minimal Express Server → Local MongoDB*

---

## 1. Overview & Immediate Purpose

This minimal backend serves as the database foundation and connection bridge for the Campus Placement Coordination Portal. It establishes:
- Local MongoDB connection via Mongoose.
- Mongoose schemas and strict validation for all **29 approved collections across 7 domains**.
- Automated index creation (unique constraints, compound queries, and lookup keys).
- Relationally valid, repeatable, and idempotent synthetic demo data seeding.
- Live database health-check endpoints (`/api/health` and `/api/db/health`).

> [!NOTE]
> This backend is deliberately minimal. It connects the environment and initializes the database. Full application REST APIs and authentication token workflows will be layered on top in subsequent development phases without disrupting the frontend.

---

## 2. Architecture & Design Documentation

Comprehensive audit and schema design specifications are available in the repository:
- **Frontend Database Audit & Mapping:** [`docs/database/FRONTEND_DATABASE_MAPPING.md`](../docs/database/FRONTEND_DATABASE_MAPPING.md)
- **Database Architecture & ER Diagram:** [`docs/database/DATABASE_DESIGN.md`](../docs/database/DATABASE_DESIGN.md)

---

## 3. Technology Stack

- **Runtime:** Node.js (v18+; tested on v24.11.1)
- **Module System:** ES Modules (`"type": "module"`)
- **Server Framework:** Express.js 4.x
- **Database Engine:** MongoDB 6.0+ (Local native or Docker container)
- **ODM:** Mongoose 8.x
- **Security & Utilities:** `helmet`, `cors`, `dotenv`, `bcryptjs`

---

## 4. Quickstart & Local Setup

### Step 1: Clone & Navigate
```bash
cd campus-placement-coordination-portal/backend
```

### Step 2: Configure Environment Variables
Copy `.env.example` to create `.env`:
```bash
cp .env.example .env
```
Default configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/campus_placement_portal_dev
CLIENT_ORIGIN=http://localhost:5173
```

### Step 3: Start Local MongoDB

#### Option A: Local MongoDB Service (Recommended)
If MongoDB is installed locally on your system, verify it is running on port `27017`:
- **Windows:** Ensure the `MongoDB` service is running (`Get-Service MongoDB`).
- **macOS:** `brew services start mongodb-community`
- **Linux:** `sudo systemctl start mongod`

#### Option B: Docker Compose (Fallback)
If you prefer running MongoDB in Docker without installing native binaries:
```bash
docker compose up -d
```
This spins up MongoDB 7.0 on `127.0.0.1:27017` with a persistent named volume (`mongo_data`).

### Step 4: Install Dependencies
```bash
npm install
```

### Step 5: Initialize Collections & Indexes
Safely creates all 29 collections and builds all declared schema indexes without dropping data:
```bash
npm run db:init
```

### Step 6: Seed Synthetic Demo Data (Idempotent)
Populates realistic college demo data (students, companies, placement drives, applications, assessments, interviews, and offers):
```bash
npm run db:seed
```
*Note: This script uses upsert logic and is completely safe to run repeatedly without creating duplicate records.*

### Step 7: Start Backend Server
```bash
# Production mode:
npm start

# Development mode (with file-watcher):
npm run dev
```
The server will start on `http://localhost:5000`.

---

## 5. Verification & Health Check Endpoints

### 1. Basic Server Health
```bash
curl http://localhost:5000/api/health
```
Response:
```json
{
  "status": "ok",
  "service": "campus-placement-portal-backend",
  "version": "1.0.0",
  "timestamp": "2026-11-01T12:20:12.333Z",
  "uptimeSeconds": 42
}
```

### 2. MongoDB Connection & Collection Health
```bash
curl http://localhost:5000/api/db/health
```
Response:
```json
{
  "status": "ok",
  "database": {
    "state": "connected",
    "connected": true,
    "name": "campus_placement_portal_dev",
    "host": "127.0.0.1",
    "port": 27017,
    "collectionsCount": 29,
    "totalDocuments": 84,
    "collections": {
      "academic_years": 1,
      "announcements": 2,
      "application_events": 0,
      "applications": 4,
      "assessment_assignments": 0,
      "assessment_attempts": 0,
      "assessment_questions": 10,
      "assessments": 3,
      "audit_logs": 4,
      "batches": 3,
      "companies": 7,
      "company_memberships": 2,
      "departments": 5,
      "documents": 7,
      "eligibility_evaluations": 1,
      "institution_policies": 1,
      "institution_settings": 1,
      "institutions": 1,
      "interview_evaluations": 0,
      "interviews": 2,
      "job_roles": 3,
      "notifications": 3,
      "offers": 1,
      "placement_drives": 6,
      "placement_records": 1,
      "question_banks": 2,
      "student_profiles": 6,
      "user_role_assignments": 1,
      "users": 7
    }
  },
  "timestamp": "2026-11-01T12:20:20.185Z"
}
```

---

## 6. Directory Structure

```
backend/
├── .env.example                # Template environment variables
├── .env                        # Local environment configuration (git-ignored)
├── docker-compose.yml          # Containerized MongoDB fallback
├── package.json                # Dependencies and npm scripts
├── README.md                   # Backend documentation
└── src/
    ├── app.js                  # Express application setup, security & middleware
    ├── server.js               # HTTP listener and graceful shutdown
    ├── config/
    │   └── database.js         # Mongoose connection & lifecycle event handlers
    ├── controllers/
    │   └── health.controller.js# Server and database health-check handlers
    ├── database/
    │   ├── initializeCollections.js # Safe 29-collection & index initializer
    │   ├── seedDatabase.js          # Idempotent demo data seeder
    │   └── seedData.json            # Synthetic institutional dataset
    ├── models/
    │   ├── index.js            # Barrel export of all 29 Mongoose models
    │   ├── Institution.js      # Domain 1: institutions
    │   ├── AcademicYear.js     # Domain 1: academic_years
    │   ├── Department.js       # Domain 1: departments
    │   ├── Batch.js            # Domain 1: batches
    │   ├── User.js             # Domain 2: users
    │   ├── UserRoleAssignment.js # Domain 2: user_role_assignments
    │   ├── StudentProfile.js   # Domain 2: student_profiles
    │   ├── Company.js          # Domain 3: companies
    │   ├── CompanyMembership.js# Domain 3: company_memberships
    │   ├── Document.js         # Domain 3: documents (metadata only)
    │   ├── PlacementDrive.js   # Domain 4: placement_drives
    │   ├── JobRole.js          # Domain 4: job_roles
    │   ├── EligibilityEvaluation.js # Domain 4: eligibility_evaluations
    │   ├── Application.js      # Domain 4: applications
    │   ├── ApplicationEvent.js # Domain 4: application_events
    │   ├── QuestionBank.js     # Domain 5: question_banks
    │   ├── AssessmentQuestion.js# Domain 5: assessment_questions
    │   ├── Assessment.js       # Domain 5: assessments
    │   ├── AssessmentAssignment.js # Domain 5: assessment_assignments
    │   ├── AssessmentAttempt.js# Domain 5: assessment_attempts
    │   ├── Interview.js        # Domain 6: interviews
    │   ├── InterviewEvaluation.js # Domain 6: interview_evaluations
    │   ├── Offer.js            # Domain 6: offers
    │   ├── PlacementRecord.js  # Domain 6: placement_records
    │   ├── InstitutionPolicy.js# Domain 7: institution_policies
    │   ├── InstitutionSetting.js# Domain 7: institution_settings
    │   ├── Announcement.js     # Domain 7: announcements
    │   ├── Notification.js     # Domain 7: notifications
    │   └── AuditLog.js         # Domain 7: audit_logs
    └── routes/
        └── health.routes.js    # /api/health and /api/db/health route declarations
```

---

## 7. The 29 Collections by Domain

| # | Collection Name | Mongoose Model | Domain | Primary Key / Unique Lookup |
| :- | :--- | :--- | :--- | :--- |
| 1 | `institutions` | `Institution` | Institution & Academic | `code` ("MITAOE") |
| 2 | `academic_years` | `AcademicYear` | Institution & Academic | `yearString` ("2025-2026") |
| 3 | `departments` | `Department` | Institution & Academic | `code` ("COMP", "IT", etc.) |
| 4 | `batches` | `Batch` | Institution & Academic | `graduationYear` + `degree` |
| 5 | `users` | `User` | Identity & Users | `email` |
| 6 | `user_role_assignments`| `UserRoleAssignment`| Identity & Users | `userId` + `role` |
| 7 | `student_profiles` | `StudentProfile` | Identity & Users | `prnNumber` ("MIT2022CS042") |
| 8 | `companies` | `Company` | Company Management | `name` ("Google India") |
| 9 | `company_memberships`| `CompanyMembership`| Company Management | `companyId` + `userId` |
| 10 | `documents` | `Document` | Company Management | `documentId` (Metadata only) |
| 11 | `placement_drives` | `PlacementDrive` | Placement & Recruitment| `legacyId` ("drive_01") |
| 12 | `job_roles` | `JobRole` | Placement & Recruitment| `title` |
| 13 | `eligibility_evaluations`| `EligibilityEvaluation`| Placement & Recruitment| `studentId` + `driveId` |
| 14 | `applications` | `Application` | Placement & Recruitment| `studentId` + `driveId` |
| 15 | `application_events` | `ApplicationEvent` | Placement & Recruitment| `applicationId` + `timestamp`|
| 16 | `question_banks` | `QuestionBank` | Assessment Management | `name` |
| 17 | `assessment_questions`| `AssessmentQuestion`| Assessment Management | `legacyId` |
| 18 | `assessments` | `Assessment` | Assessment Management | `legacyId` |
| 19 | `assessment_assignments`| `AssessmentAssignment`| Assessment Management | `assessmentId` + `studentId` |
| 20 | `assessment_attempts` | `AssessmentAttempt` | Assessment Management | `legacyId` |
| 21 | `interviews` | `Interview` | Interviews & Outcomes | `legacyId` |
| 22 | `interview_evaluations`| `InterviewEvaluation`| Interviews & Outcomes | `interviewId` + `evaluatorId` |
| 23 | `offers` | `Offer` | Interviews & Outcomes | `legacyId` |
| 24 | `placement_records` | `PlacementRecord` | Interviews & Outcomes | `offerId` |
| 25 | `institution_policies`| `InstitutionPolicy` | Administration & Policy| `isActive` |
| 26 | `institution_settings`| `InstitutionSetting`| Administration & Policy| `institutionCode` |
| 27 | `announcements` | `Announcement` | Administration & Policy| `legacyId` |
| 28 | `notifications` | `Notification` | Administration & Policy| `legacyId` |
| 29 | `audit_logs` | `AuditLog` | Administration & Policy| `legacyId` |

---

## 8. Troubleshooting

- **MongoDB connection refused on `127.0.0.1:27017`:**
  Check whether MongoDB is started:
  ```powershell
  # Windows:
  Get-Service MongoDB | Start-Service
  # Docker:
  cd backend && docker compose up -d
  ```
- **Port 5000 in use:**
  Change `PORT=5001` in `backend/.env` and re-run `npm start`.
- **Database Reset:**
  To completely re-seed to baseline, simply re-run `npm run db:seed`.

