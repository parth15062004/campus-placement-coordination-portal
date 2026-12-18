/**
 * Toast Notifications Hook
 */
import { usePlacement } from '../context/PlacementContext';
export function useToast() {
    const { showToast, removeToast, toasts } = usePlacement();
    return { showToast, removeToast, toasts };
}
