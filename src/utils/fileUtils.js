/**
 * File validation and upload helpers for Campus Placement Coordination Portal
 * Preserves exact file type checks, size limits, and user-facing notifications.
 */
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_PHOTO_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
/**
 * Validates candidate profile photo against institutional guidelines:
 * Must be JPEG, PNG, or WebP, under 2MB.
 */
export function validateProfilePhoto(file) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return {
            valid: false,
            error: {
                title: 'Invalid File Type',
                message: 'Please upload a JPEG, PNG, or WebP image file.'
            }
        };
    }
    if (file.size > MAX_PHOTO_SIZE_BYTES) {
        return {
            valid: false,
            error: {
                title: 'File Too Large',
                message: 'Profile photo size must be less than 2MB.'
            }
        };
    }
    return { valid: true };
}
/**
 * Reads a File as base64 data URL string.
 */
export function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
    });
}
/**
 * Formats bytes to human-readable size string.
 */
export function formatFileSizeKb(bytes) {
    return `${Math.round(bytes / 1024)} KB`;
}
