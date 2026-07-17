import { Request } from 'express';

/** Resolve a short language code from Accept-Language (e.g. "en-US" → "en"). */
export function resolveRequestLang(request: Request, fallback = 'en'): string {
  const header = request.headers['accept-language'];
  if (!header || typeof header !== 'string') {
    return fallback;
  }
  return header.split(',')[0]?.split('-')[0]?.trim() || fallback;
}
