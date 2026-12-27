import { describe, expect, it } from 'vitest';
import { DEFAULT_EXPANSION_SETS, DEFAULT_HOUSE_RULES } from '../data/defaults';
import {
  applyBackup,
  createBackupPayload,
  getDefaultAppState,
  loadAppState,
  parseBackupJson,
  saveAppState,
} from './persistence';

function makeMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe('Persistence & JSON Backup', () => {
  it('saves and reloads app state from storage cleanly', () => {
    const store = makeMemoryStorage();
    const initial = getDefaultAppState();
    const customSet = {
      id: 'exp-bobs-house',
      name: "Bob's House",
      enabledExpansions: ['base-2e' as const, 'seaside-2e' as const],
      enabledPromos: ['governor'],
    };

    const next = {
      ...initial,
      expansionSets: [...initial.expansionSets, customSet],
      activeExpansionSetId: customSet.id,
    };
    saveAppState(next, store);

    const loaded = loadAppState(store);
    expect(loaded.activeExpansionSetId).toBe('exp-bobs-house');
    expect(loaded.expansionSets.some((s) => s.name === "Bob's House")).toBe(true);
  });

  it('exports, validates, merges, and replaces JSON backups cleanly', () => {
    const payload = createBackupPayload(
      [
        {
          id: 'exp-travel',
          name: 'Travel Box',
          enabledExpansions: ['base-2e', 'prosperity-2e'],
          enabledPromos: [],
        },
      ],
      [DEFAULT_HOUSE_RULES[1]],
      [],
    );

    const json = JSON.stringify(payload, null, 2);
    const parsed = parseBackupJson(json);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    const baseState = getDefaultAppState();
    const merged = applyBackup(baseState, parsed.payload, 'merge');
    expect(merged.expansionSets.length).toBe(DEFAULT_EXPANSION_SETS.length + 1);
    expect(merged.expansionSets.some((s) => s.id === 'exp-travel')).toBe(true);

    const replaced = applyBackup(baseState, parsed.payload, 'replace');
    expect(replaced.expansionSets.length).toBe(1);
    expect(replaced.activeExpansionSetId).toBe('exp-travel');
  });

  it('rejects invalid or wrong-version JSON backups with clear errors', () => {
    expect(parseBackupJson('not json').ok).toBe(false);
    expect(parseBackupJson(JSON.stringify({ version: 99 })).ok).toBe(false);
  });
});
