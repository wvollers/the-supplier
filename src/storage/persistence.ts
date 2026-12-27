import { DEFAULT_EXPANSION_SETS, DEFAULT_HOUSE_RULES, createDefaultCostRangeRule } from '../data/defaults';
import { finalizeName, sanitizeNotes } from '../utils/validation';
import type {
  AppBackupPayload,
  ExpansionSetPreset,
  GeneratedKingdom,
  HouseRulesPreset,
  SavedKingdom,
} from '../types/dominion';

export const STORAGE_KEY = 'the-supplier.state.v1';

export interface PersistedAppState {
  expansionSets: ExpansionSetPreset[];
  houseRules: HouseRulesPreset[];
  savedKingdoms: SavedKingdom[];
  activeExpansionSetId: string;
  activeHouseRulesId: string;
  currentKingdom: GeneratedKingdom | null;
  lockedCardIds: string[];
}

export function getDefaultAppState(): PersistedAppState {
  return {
    expansionSets: DEFAULT_EXPANSION_SETS,
    houseRules: DEFAULT_HOUSE_RULES,
    savedKingdoms: [],
    activeExpansionSetId: DEFAULT_EXPANSION_SETS[0].id,
    activeHouseRulesId: DEFAULT_HOUSE_RULES[0].id,
    currentKingdom: null,
    lockedCardIds: [],
  };
}

export function loadAppState(storage?: Storage): PersistedAppState {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  const defaults = getDefaultAppState();
  if (!store) return defaults;

  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;

    const expansionSets =
      Array.isArray(parsed.expansionSets) && parsed.expansionSets.length > 0
        ? parsed.expansionSets
        : defaults.expansionSets;
    const houseRules =
      Array.isArray(parsed.houseRules) && parsed.houseRules.length > 0
        ? parsed.houseRules.map((r) => ({
            ...r,
            costRangeRule: r.costRangeRule ?? createDefaultCostRangeRule(),
          }))
        : defaults.houseRules;
    const savedKingdoms = Array.isArray(parsed.savedKingdoms) ? parsed.savedKingdoms : [];

    const activeExpansionSetId = expansionSets.some((s) => s.id === parsed.activeExpansionSetId)
      ? (parsed.activeExpansionSetId as string)
      : expansionSets[0].id;
    const activeHouseRulesId = houseRules.some((r) => r.id === parsed.activeHouseRulesId)
      ? (parsed.activeHouseRulesId as string)
      : houseRules[0].id;

    return {
      expansionSets,
      houseRules,
      savedKingdoms,
      activeExpansionSetId,
      activeHouseRulesId,
      currentKingdom: parsed.currentKingdom ?? null,
      lockedCardIds: Array.isArray(parsed.lockedCardIds) ? parsed.lockedCardIds : [],
    };
  } catch {
    return defaults;
  }
}

export function saveAppState(state: PersistedAppState, storage?: Storage): void {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createBackupPayload(
  expansionSets: ExpansionSetPreset[],
  houseRules: HouseRulesPreset[],
  savedKingdoms: SavedKingdom[],
): AppBackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    expansionSets,
    houseRules,
    savedKingdoms,
  };
}

export type ParseBackupResult =
  | { ok: true; payload: AppBackupPayload }
  | { ok: false; error: string };

export function parseBackupJson(rawText: string): ParseBackupResult {
  try {
    const parsed = JSON.parse(rawText) as Partial<AppBackupPayload>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Backup file must contain a JSON object.' };
    }
    if (parsed.version !== 1) {
      return { ok: false, error: 'Unsupported backup version. Expected a v1 backup from The Supplier.' };
    }
    if (!Array.isArray(parsed.expansionSets) || !Array.isArray(parsed.houseRules) || !Array.isArray(parsed.savedKingdoms)) {
      return { ok: false, error: 'Backup file is missing expansionSets, houseRules, or savedKingdoms.' };
    }
    return {
      ok: true,
      payload: {
        version: 1,
        exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
        expansionSets: parsed.expansionSets.map((s, idx) => ({
          ...s,
          name: finalizeName(typeof s?.name === 'string' ? s.name : '', `Expansion Set ${idx + 1}`),
        })),
        houseRules: parsed.houseRules.map((r, idx) => ({
          ...r,
          name: finalizeName(typeof r?.name === 'string' ? r.name : '', `House Rules ${idx + 1}`),
          costRangeRule: r?.costRangeRule ?? createDefaultCostRangeRule(),
        })),
        savedKingdoms: parsed.savedKingdoms.map((k, idx) => ({
          ...k,
          name: finalizeName(typeof k?.name === 'string' ? k.name : '', `Saved Kingdom ${idx + 1}`),
          notes: sanitizeNotes(typeof k?.notes === 'string' ? k.notes : ''),
        })),
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON. Make sure you selected a valid backup file.' };
  }
}

function mergeById<T extends { id: string }>(existing: readonly T[], incoming: readonly T[]): T[] {
  const map = new Map<string, T>();
  for (const item of existing) map.set(item.id, item);
  for (const item of incoming) map.set(item.id, item);
  return Array.from(map.values());
}

export function applyBackup(
  current: PersistedAppState,
  payload: AppBackupPayload,
  mode: 'merge' | 'replace',
): PersistedAppState {
  if (mode === 'replace') {
    const expansionSets =
      payload.expansionSets.length > 0 ? payload.expansionSets : DEFAULT_EXPANSION_SETS;
    const houseRules =
      payload.houseRules.length > 0 ? payload.houseRules : DEFAULT_HOUSE_RULES;

    return {
      ...current,
      expansionSets,
      houseRules,
      savedKingdoms: payload.savedKingdoms,
      activeExpansionSetId: expansionSets.some((s) => s.id === current.activeExpansionSetId)
        ? current.activeExpansionSetId
        : expansionSets[0].id,
      activeHouseRulesId: houseRules.some((r) => r.id === current.activeHouseRulesId)
        ? current.activeHouseRulesId
        : houseRules[0].id,
    };
  }

  return {
    ...current,
    expansionSets: mergeById(current.expansionSets, payload.expansionSets),
    houseRules: mergeById(current.houseRules, payload.houseRules),
    savedKingdoms: mergeById(current.savedKingdoms, payload.savedKingdoms),
  };
}

export function generateId(prefix: string): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return `${prefix}-${globalThis.crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
