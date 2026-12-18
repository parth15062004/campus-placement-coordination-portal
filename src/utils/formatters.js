/**
 * Standard data formatters for Campus Placement Coordination Portal
 * Pure deterministic formatting functions.
 */
/**
 * Format CTC to standard display string: ₹14.50 LPA
 */
export function formatCtc(ctcLpa) {
    return `₹${ctcLpa.toFixed(2)} LPA`;
}
/**
 * Format ISO date string into readable institutional date: e.g. "15 Dec 2026"
 */
export function formatDisplayDate(dateStr) {
    if (!dateStr)
        return 'N/A';
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime()))
            return dateStr;
        return d.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    }
    catch {
        return dateStr;
    }
}
/**
 * Format date with time: e.g. "15 Dec 2026, 10:30 AM"
 */
export function formatDateTime(dateStr) {
    if (!dateStr)
        return 'N/A';
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime()))
            return dateStr;
        return d.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    catch {
        return dateStr;
    }
}
