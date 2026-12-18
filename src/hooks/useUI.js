/**
 * UI State and Notifications Hook
 */
import { usePlacement } from '../context/PlacementContext';
export function useUI() {
    const { notifications, unreadNotificationCount, markNotificationAsRead, markAllNotificationsAsRead, announcements, createAnnouncement, settings, updateSettings, auditLogs, resetAllDemoData, showToast, removeToast, toasts } = usePlacement();
    return {
        notifications,
        unreadNotificationCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        announcements,
        createAnnouncement,
        settings,
        updateSettings,
        auditLogs,
        resetAllDemoData,
        showToast,
        removeToast,
        toasts
    };
}
