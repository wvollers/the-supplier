import { describe, expect, it } from 'vitest';
import {
  MAX_NAME_LENGTH,
  MAX_NOTES_LENGTH,
  finalizeName,
  sanitizeNotes,
  sanitizeSingleLineInput,
} from './validation';

describe('Input Sanitization & Validation', () => {
  it('strips control characters and caps name length', () => {
    const dirty = 'House\x00Rules\nTest\t123';
    expect(sanitizeSingleLineInput(dirty)).toBe('House Rules Test 123');
    expect(sanitizeSingleLineInput('a'.repeat(200)).length).toBe(MAX_NAME_LENGTH);
  });

  it('falls back to a safe default name when input is blank or whitespace', () => {
    expect(finalizeName('   \n\t  ', 'Untitled Rules')).toBe('Untitled Rules');
    expect(finalizeName('  No   Attacks  ', 'Fallback')).toBe('No Attacks');
  });

  it('preserves newlines in notes while stripping other control chars and capping length', () => {
    expect(sanitizeNotes('Line 1\nLine 2\x00!')).toBe('Line 1\nLine 2!');
    expect(sanitizeNotes('x'.repeat(2000)).length).toBe(MAX_NOTES_LENGTH);
  });
});
