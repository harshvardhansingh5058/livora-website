export const PLACEHOLDER_IMAGE = '/images/placeholder-furniture.svg';

/**
 * Resolve a full image URL from backend _baseUrl and filename,
 * falling back to a local placeholder SVG when unavailable.
 */
export function imageUrl(baseUrl, filename) {
  if (!filename || typeof filename !== 'string') {
    return PLACEHOLDER_IMAGE;
  }

  const trimmedFile = filename.trim();
  if (!trimmedFile) {
    return PLACEHOLDER_IMAGE;
  }

  if (/^(https?:\/\/|data:|blob:)/i.test(trimmedFile)) {
    return trimmedFile;
  }

  const trimmedBase = typeof baseUrl === 'string' ? baseUrl.trim() : '';

  // Handle paths that already start with /uploads/ (e.g. legacy user avatar paths)
  if (trimmedFile.startsWith('/uploads/')) {
    const fallbackApi =
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/website';
    const baseCandidate = /^https?:\/\//i.test(trimmedBase)
      ? trimmedBase
      : fallbackApi;
    try {
      const origin = new URL(baseCandidate).origin;
      return `${origin}${trimmedFile}`;
    } catch {
      // Fall through to standard concatenation
    }
  }

  if (!trimmedBase) {
    return trimmedFile.startsWith('/') ? trimmedFile : PLACEHOLDER_IMAGE;
  }

  const cleanBase = trimmedBase.replace(/\/+$/, '');
  const cleanFile = trimmedFile.replace(/^\/+/, '');
  return `${cleanBase}/${cleanFile}`;
}
