/**
 * Storage and Persistence Service for Campus Placement Coordination Portal
 * Handles local storage synchronization with safe fallbacks and seed reloading.
 */
import { INITIAL_INSTITUTION_SETTINGS, INITIAL_COMPANIES, INITIAL_STUDENTS, INITIAL_DRIVES, INITIAL_APPLICATIONS, INITIAL_ASSESSMENTS, INITIAL_INTERVIEWS, INITIAL_OFFERS, INITIAL_NOTIFICATIONS, INITIAL_ANNOUNCEMENTS, INITIAL_AUDIT_LOGS } from './seedData';
export const STORAGE_KEYS = {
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
    AUDIT_LOGS: 'cpcp_audit_logs'
};
export function safeGetItem(key, fallback) {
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
export function safeSetItem(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    }
    catch (e) {
        console.warn(`Failed to set localStorage key ${key}`, e);
    }
}
export function resetLocalStorageToSeed() {
    try {
        safeSetItem(STORAGE_KEYS.SETTINGS, INITIAL_INSTITUTION_SETTINGS);
        safeSetItem(STORAGE_KEYS.COMPANIES, INITIAL_COMPANIES);
        safeSetItem(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
        safeSetItem(STORAGE_KEYS.DRIVES, INITIAL_DRIVES);
        safeSetItem(STORAGE_KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
        safeSetItem(STORAGE_KEYS.ASSESSMENTS, INITIAL_ASSESSMENTS);
        safeSetItem(STORAGE_KEYS.ATTEMPTS, []);
        safeSetItem(STORAGE_KEYS.INTERVIEWS, INITIAL_INTERVIEWS);
        safeSetItem(STORAGE_KEYS.OFFERS, INITIAL_OFFERS);
        safeSetItem(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
        safeSetItem(STORAGE_KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS);
        safeSetItem(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
        console.info('Placement demo data reset to institutional baseline successfully.');
    }
    catch (e) {
        console.error('Failed to reset demo data in localStorage', e);
    }
}
