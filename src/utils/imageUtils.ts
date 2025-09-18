/**
 * Utility functions for handling images in the Wedding Studio frontend
 */

// For static files, we need the server base URL without any API prefix
const SERVER_BASE_URL = process.env.REACT_APP_API_URL?.replace('/api/v1', '') || 'http://localhost:8000';

/**
 * Convert a relative image URL to an absolute URL
 * @param imageUrl - The image URL (can be relative or absolute)
 * @returns Full absolute URL or null if no image
 */
export const getFullImageUrl = (imageUrl: string | null | undefined): string | null => {
  if (!imageUrl) return null;
  if (imageUrl.startsWith('http') || imageUrl.startsWith('data:')) return imageUrl; // Already full URL or data URL
  
  // Static files are served from the server root, not under /api/v1
  const fullUrl = `${SERVER_BASE_URL}${imageUrl}`;
  return fullUrl;
};

/**
 * Get profile image URL with fallback
 * @param user - User object with profile_image_url
 * @returns Full profile image URL or null
 */
export const getUserProfileImageUrl = (user: { profile_image_url?: string } | null): string | null => {
  return getFullImageUrl(user?.profile_image_url);
};
