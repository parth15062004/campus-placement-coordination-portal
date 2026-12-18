/**
 * Authentication and Current User Hook
 * Provides role information and session actions.
 */
import { usePlacement } from '../context/PlacementContext';
export function useAuth() {
    const { currentUser, studentProfile, login, loginWithRole, loginWithPortal, logout, switchUser } = usePlacement();
    return {
        currentUser,
        studentProfile,
        role: currentUser?.role,
        isAuthenticated: !!currentUser,
        login,
        loginWithRole,
        loginWithPortal,
        logout,
        switchUser
    };
}
