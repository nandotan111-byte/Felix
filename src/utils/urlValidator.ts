export interface UrlValidationResult {
  valid: boolean;
  normalized: string;
  error?: string;
}

/**
 * Validates external application URLs safely.
 * Allows empty string (unconfigured) or valid http:/https: URLs only.
 * Explicitly blocks javascript:, data:, file:, vbscript:, and malformed schemes.
 */
export function validateExternalAppUrl(rawUrl: string): UrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: true, normalized: '' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      normalized: '',
      error: 'Please enter a valid URL starting with https:// or http://',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      normalized: '',
      error: 'Only http:// and https:// URLs are permitted for security.',
    };
  }

  return {
    valid: true,
    normalized: parsed.toString(),
  };
}
