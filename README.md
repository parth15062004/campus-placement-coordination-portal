# Campus Placement Coordination Portal

Institutional Campus Recruitment & Talent Governance Platform for MIT Academy of Engineering (MITAOE) Corporate Relations & Placement Cell (CRPC).

## Overview

The **Campus Placement Coordination Portal** is a full-stack web application built with **React 19 (JavaScript/JSX)**, **Vite 8**, **Tailwind CSS v4**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**. It orchestrates the end-to-end campus recruitment ecosystem across four canonical roles through three dedicated login gateways:

1. **Student** (`/login/student`): Registration, portfolio & academic SGPA/CGPA tracking, profile photo uploads, PDF resume builder & versioning, drive eligibility checks, job applications, practice assessments, interview schedules, and offer acceptance/decline.
2. **CRPC Coordinator** (`/login/crpc`): Institutional placement governance, student directory monitoring, company approvals, drive review & publishing, interview scheduling, final placement confirmation, announcements, and analytics.
3. **Department Coordinator** (`/login/crpc`): Department-scoped student directory, eligibility monitoring, and read-only placement statistics.
4. **Company Recruiter** (`/login/company`): Company registration, placement drive creation, applicant screening & shortlisting, interview scheduling requests, candidate selection, and offer issuance.

---

## Tech Stack

### Frontend
- **Framework**: React 19 (JavaScript / JSX)
- **Bundler & Dev Server**: Vite 8 (with `/api` proxy to Express)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing**: React Router v7
- **Icons, Charts & Animation**: Lucide React, Recharts, Motion

### Backend & Database
- **Runtime & Framework**: Node.js + Express.js
- **Database & ODM**: MongoDB + Mongoose
- **Authentication & Security**: JWT access tokens (in-memory), rotating HttpOnly refresh cookies, Argon2id password hashing, Helmet, CORS, rate limiting, and Zod validation
- **Media & PDFs**: Multer + Sharp (profile photo processing) and PDFKit (resume PDF generation)

---

## Getting Started

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or Docker via `backend/docker-compose.yml`)

### 1. Install Dependencies

Install both frontend and backend dependencies:

```bash
# Frontend (root directory)
npm install

# Backend
cd backend
npm install
cd ..
```

### 2. Configure Environment Variables

Copy the example environment templates and adjust values if needed:

```bash
# Root frontend env (optional)
cp .env.example .env

# Backend env
cp backend/.env.example backend/.env
```

> Make sure `MONGODB_URI` in `backend/.env` points to your MongoDB database (default: `mongodb://127.0.0.1:27017/campus_placement_portal_final`).

### 3. Initialize & Seed MongoDB (First-Time Setup Only)

```bash
cd backend
npm run db:init
npm run db:seed
cd ..
```

### 4. Run Locally

Start the backend server and frontend dev server in two separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd backend
npm start
```

```bash
# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev
```

Open **http://localhost:5173/** in your browser.

### 5. Build Frontend for Production

```bash
npm run build
```

---

## Project Structure

```text
final React JS campus-placement-coordination-portal/
├── backend/                    # Node.js + Express + MongoDB REST API
│   ├── src/
│   │   ├── config/             # Environment, MongoDB connection, and storage paths
│   │   ├── controllers/        # Express HTTP request/response handlers
│   │   ├── database/           # Collection initializer and database seed script
│   │   ├── middleware/         # JWT auth, RBAC, Zod validation, Multer, rate limiter
│   │   ├── models/             # Mongoose schemas (Users, StudentProfiles, Drives, etc.)
│   │   ├── routes/             # REST API route definitions (/api/*)
│   │   ├── services/           # Business logic, PDF generation, image processing, tokens
│   │   ├── utils/              # Password hashing (Argon2id), GPA calculations, helpers
│   │   ├── validators/         # Zod input validation schemas
│   │   ├── app.js              # Express app & middleware setup
│   │   └── server.js           # HTTP server entrypoint
│   ├── storage/                # Local private storage (.gitkeep tracked; uploads ignored)
│   ├── tests/                  # Automated API, security, and lifecycle tests
│   ├── .env.example            # Backend environment template
│   ├── docker-compose.yml      # Optional MongoDB container config
│   └── package.json
├── public/                     # Static public assets (institutional branding)
├── src/                        # React JSX Frontend
│   ├── components/             # Shared UI & layout components
│   ├── context/                # PlacementContext (global state & backend API sync)
│   ├── features/               # Feature-specific modals & tabs
│   ├── hooks/                  # Custom React hooks
│   ├── pages/                  # Role-based portal views & auth gateways
│   ├── services/               # Centralized apiClient, print, export & fallback helpers
│   ├── theme/                  # Styling & role theme configuration
│   ├── types/                  # Domain constants & role normalization helpers
│   ├── utils/                  # Eligibility rules, formatters & unit tests
│   ├── App.jsx                 # Routing & role-based protected routes
│   ├── index.css               # Tailwind CSS theme & styles
│   └── main.jsx                # React entrypoint
├── .env.example                # Frontend environment template
├── .gitignore
├── index.html
├── package.json
└── vite.config.js              # Vite config with /api proxy to localhost:5000
```

---

## Seeded Demo Accounts (After `npm run db:seed`)

- **Student** (`/login/student`): `student@mitaoe.ac.in` / `student123`
- **CRPC Coordinator** (`/login/crpc`): `officer@mitaoe.ac.in` / `admin123`
- **Department Coordinator** (`/login/crpc`): `coordinator@mitaoe.ac.in` / `coord123`
- **Company Recruiter** (`/login/company`): `recruiter@google.com` / `recruiter123`
