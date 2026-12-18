import { GraduationCap, Briefcase, UserCheck, Building2 } from 'lucide-react';
import { normalizeRole, USER_ROLES } from '../types/auth.types';

export const ROLE_THEMES = {
    [USER_ROLES.STUDENT]: {
        role: 'STUDENT',
        roleKey: 'student',
        name: 'Student',
        portalTitle: 'Student Placement & Career Portal',
        shortRole: 'Student',
        subtitle: 'Career Opportunities & Assessment Space',
        description: 'Manage placement portfolio, personal details, verified academic records, apply to campus drives, practice assessments, and track job offers.',
        icon: GraduationCap,
        homePath: '/student/dashboard',
        loginPath: '/login/student',
        primaryColor: '#3974C6',
        primaryHover: '#2d60a6',
        pageBg: '#EFF5FF',
        secondaryBg: '#DCE9FC',
        borderColor: '#BDD5F8',
        textColor: '#1E40AF',
        accentBadge: 'bg-blue-50 text-blue-800 border-blue-200',
        badgeClass: 'bg-[#EFF5FF] text-[#1E40AF] border-[#BDD5F8]',
        activeNavClass: 'bg-[#DCE9FC] text-[#1E40AF] font-bold shadow-2xs',
        identifierLabel: 'PRN / Student Institutional Email',
        identifierPlaceholder: 'e.g. 20220104001@mitaoe.ac.in or 20220104001',
        identifierExample: 'prn.candidate@mitaoe.ac.in'
    },
    [USER_ROLES.CRPC_COORDINATOR]: {
        role: 'CRPC_COORDINATOR',
        roleKey: 'crpc-coordinator',
        name: 'CRPC Coordinator',
        portalTitle: 'CRPC Placement Administration Console',
        shortRole: 'CRPC Coordinator',
        subtitle: 'Placement Coordination & Institutional Governance',
        description: 'Central campus placement governance, corporate relations, drive publishing, interview scheduling, department coordinator accounts, and institutional placement records.',
        icon: Briefcase,
        homePath: '/crpc/dashboard',
        loginPath: '/login/crpc',
        primaryColor: '#328477',
        primaryHover: '#266c61',
        pageBg: '#EDF7F4',
        secondaryBg: '#D3ECE6',
        borderColor: '#B0DFD4',
        textColor: '#115E59',
        accentBadge: 'bg-teal-50 text-teal-800 border-teal-200',
        badgeClass: 'bg-[#EDF7F4] text-[#115E59] border-[#B0DFD4]',
        activeNavClass: 'bg-[#D3ECE6] text-[#115E59] font-bold shadow-2xs',
        identifierLabel: 'CRPC Coordinator ID / Email',
        identifierPlaceholder: 'e.g. officer@mitaoe.ac.in or crpc.coordinator@mitaoe.ac.in',
        identifierExample: 'officer@mitaoe.ac.in'
    },
    [USER_ROLES.DEPARTMENT_COORDINATOR]: {
        role: 'DEPARTMENT_COORDINATOR',
        roleKey: 'department-coordinator',
        name: 'Department Coordinator',
        portalTitle: 'Department Academic Coordinator Portal',
        shortRole: 'Dept Coordinator',
        subtitle: 'Academic Clearances & Placement Tracking (Read-Only)',
        description: 'Departmental student monitoring, academic eligibility verification, and department placement analytics.',
        icon: UserCheck,
        homePath: '/coordinator/dashboard',
        loginPath: '/login/crpc',
        primaryColor: '#A77735',
        primaryHover: '#8a5f25',
        pageBg: '#FAF4E9',
        secondaryBg: '#F5E7CE',
        borderColor: '#E8D4B0',
        textColor: '#92400E',
        accentBadge: 'bg-amber-50 text-amber-800 border-amber-200',
        badgeClass: 'bg-[#FAF4E9] text-[#92400E] border-[#E8D4B0]',
        activeNavClass: 'bg-[#F5E7CE] text-[#92400E] font-bold shadow-2xs',
        identifierLabel: 'Faculty Institutional ID / Email',
        identifierPlaceholder: 'e.g. coordinator@mitaoe.ac.in or coordinator.cse@mitaoe.ac.in',
        identifierExample: 'coordinator@mitaoe.ac.in'
    },
    [USER_ROLES.COMPANY_RECRUITER]: {
        role: 'COMPANY_RECRUITER',
        roleKey: 'company-recruiter',
        name: 'Company Recruiter',
        portalTitle: 'Corporate Recruitment Partner Workspace',
        shortRole: 'Recruiter',
        subtitle: 'Talent Acquisition & Drive Pipeline',
        description: 'Corporate hiring portal for publishing campus hiring requirements, reviewing eligible candidates, managing applicant rounds, and issuing offer letters.',
        icon: Building2,
        homePath: '/company/dashboard',
        loginPath: '/login/company',
        primaryColor: '#38865B',
        primaryHover: '#2a6946',
        pageBg: '#EFF7F0',
        secondaryBg: '#D6EED9',
        borderColor: '#B7E2BE',
        textColor: '#166534',
        accentBadge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        badgeClass: 'bg-[#EFF7F0] text-[#166534] border-[#B7E2BE]',
        activeNavClass: 'bg-[#D6EED9] text-[#166534] font-bold shadow-2xs',
        identifierLabel: 'Corporate Work Email',
        identifierPlaceholder: 'e.g. recruiter@company.com or devika.sen@google.com',
        identifierExample: 'recruiter@company.com'
    }
};

// Aliases for legacy role keys to guarantee zero regressions
ROLE_THEMES.CRPC_OFFICER = ROLE_THEMES[USER_ROLES.CRPC_COORDINATOR];
ROLE_THEMES.CRPC_SUPER_ADMIN = ROLE_THEMES[USER_ROLES.CRPC_COORDINATOR];
ROLE_THEMES.DEPT_COORDINATOR = ROLE_THEMES[USER_ROLES.DEPARTMENT_COORDINATOR];
ROLE_THEMES.COMPANY_INTERVIEWER = ROLE_THEMES[USER_ROLES.COMPANY_RECRUITER];

export const getThemeForRole = (role) => {
    const normalized = normalizeRole(role);
    return ROLE_THEMES[normalized] || ROLE_THEMES[role] || ROLE_THEMES.STUDENT;
};

export const getThemeByRoleKey = (roleKey) => {
    const match = Object.values(ROLE_THEMES).find(t => t.roleKey === roleKey);
    return match || ROLE_THEMES.STUDENT;
};
