export const MAX_NAME_LENGTH = 80;
export const MAX_NOTES_LENGTH = 1000;

/**
 * Strips ASCII control characters (except newlines when allowed) and enforces max length.
 */
export function sanitizeSingleLineInput(raw: string, maxLength = MAX_NAME_LENGTH): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .slice(0, maxLength);
}

/**
 * Finalizes a user-entered preset/kingdom name (trims whitespace, falls back if blank).
 */
export function finalizeName(raw: string, fallback: string, maxLength = MAX_NAME_LENGTH): string {
  const cleaned = sanitizeSingleLineInput(raw, maxLength).replace(/\s+/g, ' ').trim();
  return cleaned.length > 0 ? cleaned : fallback;
}

/**
 * Sanitizes multi-line notes (strips control chars except \n and \t, caps length).
 */
export function sanitizeNotes(raw: string, maxLength = MAX_NOTES_LENGTH): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .slice(0, maxLength);
}
