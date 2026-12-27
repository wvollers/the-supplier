import {
  ALL_LANDSCAPES,
  NOCTURNE_BOONS,
  getEligibleCardsForExpansionSet,
  getEligibleLandscapesForExpansionSet,
} from '../data/catalog';
import type {
  ExpansionSetPreset,
  GeneratedKingdom,
  HouseRulesPreset,
  KingdomCard,
  LandscapeCard,
  LinkedCardAssignment,
  RuleEvaluationItem,
  SetupChecklistItem,
  SetupDependency,
  SetupItemKind,
  TraitAssignment,
} from '../types/dominion';
import { cryptoRandom, pickRandom, sampleUnique, type RngFn } from './random';

const CHECKLIST_KIND_ORDER: Record<SetupItemKind, number> = {
  'starting-rule': 0,
  heirloom: 1,
  'supply-pile': 2,
  'non-supply': 3,
  mat: 4,
  deck: 5,
  artifact: 6,
  token: 7,
};

export interface SetupPreservation {
  landscapes?: LandscapeCard[];
  lockedLandscapeIds?: string[];
  ally?: LandscapeCard;
  prophecy?: LandscapeCard;
  linkedCards?: LinkedCardAssignment[];
  traitAssignments?: TraitAssignment[];
  obeliskTargetCardId?: string;
  druidBoons?: string[];
  useColony?: boolean;
  useShelters?: boolean;
}

export interface ResolveSetupOptions {
  cards: KingdomCard[];
  expansionSet: ExpansionSetPreset;
  houseRules: HouseRulesPreset;
  ruleEvaluations: RuleEvaluationItem[];
  relaxedSoftRules: string[];
  preserve?: SetupPreservation;
  rng?: RngFn;
}

function hasExactCoinCost(card: KingdomCard, minCoins: number, maxCoins: number): boolean {
  return (
    (card.cost.potions ?? 0) === 0 &&
    (card.cost.debt ?? 0) === 0 &&
    card.cost.coins >= minCoins &&
    card.cost.coins <= maxCoins
  );
}

function isProsperityCard(card: KingdomCard): boolean {
  return card.expansions.includes('prosperity-1e') || card.expansions.includes('prosperity-2e');
}

function isDarkAgesCard(card: KingdomCard): boolean {
  return card.expansions.includes('dark-ages');
}

function pickCandidateNotInSet(
  eligible: readonly KingdomCard[],
  bannedIds: ReadonlySet<string>,
  excludedIds: ReadonlySet<string>,
  predicate: (card: KingdomCard) => boolean,
  rng: RngFn,
): KingdomCard | undefined {
  const preferred = eligible.filter(
    (c) => !excludedIds.has(c.id) && !bannedIds.has(c.id) && predicate(c),
  );
  if (preferred.length > 0) return pickRandom(preferred, rng);

  // Fallback: ignore bans if banning everything left no legal card for a mandatory linked slot
  const fallback = eligible.filter((c) => !excludedIds.has(c.id) && predicate(c));
  return pickRandom(fallback, rng);
}

function selectLandscapes(
  eligibleLandscapes: readonly LandscapeCard[],
  houseRules: HouseRulesPreset,
  preserve: SetupPreservation | undefined,
  rng: RngFn,
): LandscapeCard[] {
  const nonAuto = eligibleLandscapes.filter(
    (l) => l.landscapeType !== 'Ally' && l.landscapeType !== 'Prophecy',
  );
  if (nonAuto.length === 0) return [];

  // When swapping a single card, preserve existing landscapes directly if passed
  if (preserve?.landscapes && !preserve.lockedLandscapeIds) {
    return preserve.landscapes;
  }

  const lockedIds = new Set(preserve?.lockedLandscapeIds ?? []);
  const keptLocked = (preserve?.landscapes ?? []).filter((l) => lockedIds.has(l.id));

  let targetCount: number;
  if (houseRules.landscapeSettings.mode === 'fixed') {
    targetCount = houseRules.landscapeSettings.count;
  } else {
    // Official mode: 0 up to landscapeSettings.count (default 2)
    const maxCount = houseRules.landscapeSettings.count;
    if (maxCount === 0) {
      targetCount = 0;
    } else if (maxCount === 1) {
      targetCount = rng() < 0.6 ? 1 : 0;
    } else {
      const roll = rng();
      targetCount = roll < 0.15 ? 0 : roll < 0.55 ? 1 : 2;
    }
  }

  targetCount = Math.max(targetCount, keptLocked.length);
  targetCount = Math.min(targetCount, nonAuto.length);

  const keptIdSet = new Set(keptLocked.map((l) => l.id));
  const remaining = nonAuto.filter((l) => !keptIdSet.has(l.id));
  const needed = Math.max(0, targetCount - keptLocked.length);
  return [...keptLocked, ...sampleUnique(remaining, needed, rng)];
}

export function compileSetupChecklist(
  cards: readonly KingdomCard[],
  linkedCards: readonly LinkedCardAssignment[],
  landscapes: readonly LandscapeCard[],
  ally: LandscapeCard | undefined,
  prophecy: LandscapeCard | undefined,
  useColony: boolean,
  useShelters: boolean,
  druidBoons?: readonly string[],
): SetupChecklistItem[] {
  const map = new Map<string, SetupChecklistItem>();

  const addDep = (dep: SetupDependency, sourceName: string) => {
    const key = `${dep.kind}::${dep.name}`;
    const existing = map.get(key);
    if (existing) {
      if (!existing.sources.includes(sourceName)) {
        existing.sources.push(sourceName);
      }
      if (!existing.detail && dep.detail) {
        existing.detail = dep.detail;
      }
    } else {
      map.set(key, {
        kind: dep.kind,
        name: dep.name,
        detail: dep.detail,
        sources: [sourceName],
      });
    }
  };

  if (useColony) {
    addDep(
      { kind: 'supply-pile', name: 'Platinum & Colony', detail: 'Add Platinum and Colony piles to Supply' },
      'Base Supply',
    );
  }
  if (useShelters) {
    addDep(
      { kind: 'starting-rule', name: 'Shelters', detail: 'Replace starting 3 Estates with Hovel, Necropolis, and Overgrown Estate' },
      'Starting Hand',
    );
  }

  for (const card of cards) {
    for (const dep of card.setup ?? []) {
      addDep(dep, card.name);
    }
  }
  for (const linked of linkedCards) {
    for (const dep of linked.card.setup ?? []) {
      addDep(dep, `${linked.card.name} (${linked.label})`);
    }
  }
  for (const landscape of landscapes) {
    for (const dep of landscape.setup ?? []) {
      addDep(dep, landscape.name);
    }
  }
  if (ally) {
    for (const dep of ally.setup ?? []) {
      addDep(dep, ally.name);
    }
  }
  if (prophecy) {
    for (const dep of prophecy.setup ?? []) {
      addDep(dep, prophecy.name);
    }
  }

  // Smart Druid / Boons / Will-o'-Wisp handling:
  // If Druid is the ONLY Fate card, only set aside its 3 Boons and only include Will-o'-Wisp
  // when "The Swamp's Gift" is one of those 3 Boons.
  const allInvolvedCards = [...cards, ...linkedCards.map((l) => l.card)];
  const hasDruid = allInvolvedCards.some((c) => c.linkedSelection === 'druid-boons');
  const otherFateCards = allInvolvedCards.filter(
    (c) => c.types.includes('Fate') && c.linkedSelection !== 'druid-boons',
  );

  if (hasDruid && druidBoons && druidBoons.length > 0) {
    addDep(
      {
        kind: 'deck',
        name: '3 Set-Aside Boons',
        detail: druidBoons.join(', '),
      },
      'Druid',
    );
    if (druidBoons.includes("The Swamp's Gift")) {
      addDep(
        {
          kind: 'non-supply',
          name: "Will-o'-Wisp",
          detail: "Needed for The Swamp's Gift",
        },
        "Druid (The Swamp's Gift)",
      );
    }
  }

  if (otherFateCards.length > 0) {
    addDep(
      {
        kind: 'non-supply',
        name: "Will-o'-Wisp",
        detail: "Needed for The Swamp's Gift in the Boons deck",
      },
      otherFateCards.map((c) => c.name).join(', '),
    );
  }

  return Array.from(map.values()).sort((a, b) => {
    const kindDiff = CHECKLIST_KIND_ORDER[a.kind] - CHECKLIST_KIND_ORDER[b.kind];
    if (kindDiff !== 0) return kindDiff;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Resolves all official Dominion setup rules for a 10-card Kingdom:
 * Landscapes, Ally (Liaisons), Prophecy (Omens), linked cards (Young Witch Bane,
 * Way of the Mouse, Ferryman, Riverboat, Approaching Army), Druid Boons,
 * Obelisk target, Trait targets, Colony/Platinum & Shelters, and full Setup Checklist.
 */
export function resolveOfficialSetup(options: ResolveSetupOptions): GeneratedKingdom {
  const { cards, expansionSet, houseRules, ruleEvaluations, relaxedSoftRules, preserve } = options;
  const rng = options.rng ?? cryptoRandom;

  const eligibleCards = getEligibleCardsForExpansionSet(expansionSet);
  const eligibleLandscapes = getEligibleLandscapesForExpansionSet(expansionSet);
  const bannedIds = new Set(houseRules.bannedCardIds);
  const kingdomIds = new Set(cards.map((c) => c.id));

  // 1. Non-Ally / Non-Prophecy Landscapes
  const landscapes = selectLandscapes(eligibleLandscapes, houseRules, preserve, rng);

  // 2. Linked cards from Kingdom cards & Landscapes (Bane, Ferryman, Riverboat, Mouse)
  const linkedCards: LinkedCardAssignment[] = [];
  const usedIds = new Set<string>(kingdomIds);

  const tryPreserveLinked = (
    kind: LinkedCardAssignment['kind'],
    sourceName: string,
    predicate: (card: KingdomCard) => boolean,
  ): LinkedCardAssignment | undefined => {
    const existing = preserve?.linkedCards?.find(
      (l) => l.kind === kind && l.sourceName === sourceName,
    );
    if (existing && !usedIds.has(existing.card.id) && predicate(existing.card)) {
      usedIds.add(existing.card.id);
      return existing;
    }
    return undefined;
  };

  for (const card of cards) {
    if (card.linkedSelection === 'bane') {
      const pred = (c: KingdomCard) => hasExactCoinCost(c, 2, 3);
      const kept = tryPreserveLinked('bane', card.name, pred);
      if (kept) {
        linkedCards.push(kept);
      } else {
        const picked = pickCandidateNotInSet(eligibleCards, bannedIds, usedIds, pred, rng);
        if (picked) {
          usedIds.add(picked.id);
          linkedCards.push({ kind: 'bane', sourceName: card.name, card: picked, label: 'Bane Pile' });
        }
      }
    } else if (card.linkedSelection === 'ferryman') {
      const pred = (c: KingdomCard) => hasExactCoinCost(c, 3, 4);
      const kept = tryPreserveLinked('ferryman', card.name, pred);
      if (kept) {
        linkedCards.push(kept);
      } else {
        const picked = pickCandidateNotInSet(eligibleCards, bannedIds, usedIds, pred, rng);
        if (picked) {
          usedIds.add(picked.id);
          linkedCards.push({ kind: 'ferryman', sourceName: card.name, card: picked, label: 'Ferryman Extra Pile' });
        }
      }
    } else if (card.linkedSelection === 'riverboat') {
      const pred = (c: KingdomCard) =>
        hasExactCoinCost(c, 5, 5) && c.types.includes('Action') && !c.types.includes('Duration');
      const kept = tryPreserveLinked('riverboat', card.name, pred);
      if (kept) {
        linkedCards.push(kept);
      } else {
        const picked = pickCandidateNotInSet(eligibleCards, bannedIds, usedIds, pred, rng);
        if (picked) {
          usedIds.add(picked.id);
          linkedCards.push({ kind: 'riverboat', sourceName: card.name, card: picked, label: 'Riverboat Set-Aside Card' });
        }
      }
    }
  }

  for (const landscape of landscapes) {
    if (landscape.linkedSelection === 'mouse') {
      const pred = (c: KingdomCard) => hasExactCoinCost(c, 2, 3) && c.types.includes('Action');
      const kept = tryPreserveLinked('mouse', landscape.name, pred);
      if (kept) {
        linkedCards.push(kept);
      } else {
        const picked = pickCandidateNotInSet(eligibleCards, bannedIds, usedIds, pred, rng);
        if (picked) {
          usedIds.add(picked.id);
          linkedCards.push({ kind: 'mouse', sourceName: landscape.name, card: picked, label: 'Way of the Mouse Card' });
        }
      }
    }
  }

  // 3. Auto-select Ally (if any Liaison present) and Prophecy (if any Omen present)
  const allInvolvedCards = [...cards, ...linkedCards.map((l) => l.card)];
  const hasLiaison = allInvolvedCards.some((c) => c.types.includes('Liaison'));
  const hasOmen = allInvolvedCards.some((c) => c.types.includes('Omen'));

  let ally: LandscapeCard | undefined;
  if (hasLiaison) {
    if (preserve?.ally) {
      ally = preserve.ally;
    } else {
      const eligibleAllies = eligibleLandscapes.filter((l) => l.landscapeType === 'Ally');
      const fallbackAllies = ALL_LANDSCAPES.filter((l) => l.landscapeType === 'Ally');
      ally = pickRandom(eligibleAllies.length > 0 ? eligibleAllies : fallbackAllies, rng);
    }
  }

  let prophecy: LandscapeCard | undefined;
  if (hasOmen) {
    if (preserve?.prophecy) {
      prophecy = preserve.prophecy;
    } else {
      const eligibleProphecies = eligibleLandscapes.filter((l) => l.landscapeType === 'Prophecy');
      const fallbackProphecies = ALL_LANDSCAPES.filter((l) => l.landscapeType === 'Prophecy');
      prophecy = pickRandom(eligibleProphecies.length > 0 ? eligibleProphecies : fallbackProphecies, rng);
    }
  }

  // 3b. Approaching Army Prophecy adds an extra Attack Kingdom pile!
  if (prophecy?.linkedSelection === 'approaching-army') {
    const pred = (c: KingdomCard) => c.types.includes('Attack');
    const kept = tryPreserveLinked('approaching-army', prophecy.name, pred);
    if (kept) {
      linkedCards.push(kept);
    } else {
      const picked = pickCandidateNotInSet(eligibleCards, bannedIds, usedIds, pred, rng);
      if (picked) {
        usedIds.add(picked.id);
        linkedCards.push({
          kind: 'approaching-army',
          sourceName: prophecy.name,
          card: picked,
          label: 'Approaching Army Attack Pile',
        });
      }
    }
  }

  // 4. Druid → 3 random Boons
  const hasDruid = allInvolvedCards.some((c) => c.linkedSelection === 'druid-boons');
  let druidBoons: string[] | undefined;
  if (hasDruid) {
    druidBoons =
      preserve?.druidBoons && preserve.druidBoons.length === 3
        ? preserve.druidBoons
        : sampleUnique(NOCTURNE_BOONS, 3, rng);
  }

  // 5. Obelisk → random Action Supply pile in the kingdom
  const hasObelisk = landscapes.some((l) => l.linkedSelection === 'obelisk-target');
  let obeliskTargetCardId: string | undefined;
  let obeliskTargetCardName: string | undefined;
  if (hasObelisk) {
    const actionSupplyCards = [
      ...cards,
      ...linkedCards
        .filter((l) => l.kind === 'bane' || l.kind === 'ferryman' || l.kind === 'approaching-army')
        .map((l) => l.card),
    ].filter((c) => c.types.includes('Action'));

    const preservedTarget = preserve?.obeliskTargetCardId
      ? actionSupplyCards.find((c) => c.id === preserve.obeliskTargetCardId)
      : undefined;
    const chosen = preservedTarget ?? pickRandom(actionSupplyCards, rng);
    if (chosen) {
      obeliskTargetCardId = chosen.id;
      obeliskTargetCardName = chosen.name;
    }
  }

  // 6. Traits → assign each Trait to a distinct Action or Treasure Supply pile
  const traits = landscapes.filter((l) => l.landscapeType === 'Trait');
  const traitAssignments: TraitAssignment[] = [];
  if (traits.length > 0) {
    const validTargets = [
      ...cards,
      ...linkedCards
        .filter((l) => l.kind === 'bane' || l.kind === 'ferryman' || l.kind === 'approaching-army')
        .map((l) => l.card),
    ].filter((c) => c.types.includes('Action') || c.types.includes('Treasure'));

    const usedTargetIds = new Set<string>();
    for (const trait of traits) {
      const preserved = preserve?.traitAssignments?.find((ta) => ta.trait.id === trait.id);
      const preservedStillValid =
        preserved &&
        !usedTargetIds.has(preserved.targetCardId) &&
        validTargets.some((c) => c.id === preserved.targetCardId);

      if (preserved && preservedStillValid) {
        usedTargetIds.add(preserved.targetCardId);
        traitAssignments.push(preserved);
      } else {
        const remainingTargets = validTargets.filter((c) => !usedTargetIds.has(c.id));
        const chosen = pickRandom(remainingTargets, rng);
        if (chosen) {
          usedTargetIds.add(chosen.id);
          traitAssignments.push({
            trait,
            targetCardId: chosen.id,
            targetCardName: chosen.name,
          });
        }
      }
    }
  }

  // 7. Platinum / Colony & Shelters according to House Rules
  const hasProsperityEnabled =
    expansionSet.enabledExpansions.includes('prosperity-1e') ||
    expansionSet.enabledExpansions.includes('prosperity-2e');
  const hasDarkAgesEnabled = expansionSet.enabledExpansions.includes('dark-ages');

  let useColony: boolean;
  let colonyNote: string | undefined;
  if (preserve?.useColony !== undefined) {
    useColony = preserve.useColony;
  } else if (houseRules.colonyRule === 'always') {
    useColony = true;
  } else if (houseRules.colonyRule === 'never') {
    useColony = false;
  } else {
    // Official rule: proportional to Prosperity cards in the 10-card kingdom
    const prosperityCount = cards.filter(isProsperityCard).length;
    useColony = prosperityCount > 0 && rng() < prosperityCount / cards.length;
  }
  if (useColony && houseRules.colonyRule === 'always' && !hasProsperityEnabled) {
    colonyNote = 'House Rules set Platinum/Colony to Always, though Prosperity is not enabled in this Expansion Set.';
  }

  let useShelters: boolean;
  let sheltersNote: string | undefined;
  if (preserve?.useShelters !== undefined) {
    useShelters = preserve.useShelters;
  } else if (houseRules.sheltersRule === 'always') {
    useShelters = true;
  } else if (houseRules.sheltersRule === 'never') {
    useShelters = false;
  } else {
    // Official rule: proportional to Dark Ages cards in the 10-card kingdom
    const darkAgesCount = cards.filter(isDarkAgesCard).length;
    useShelters = darkAgesCount > 0 && rng() < darkAgesCount / cards.length;
  }
  if (useShelters && houseRules.sheltersRule === 'always' && !hasDarkAgesEnabled) {
    sheltersNote = 'House Rules set Shelters to Always, though Dark Ages is not enabled in this Expansion Set.';
  }

  // 8. Setup Checklist
  const setupChecklist = compileSetupChecklist(
    cards,
    linkedCards,
    landscapes,
    ally,
    prophecy,
    useColony,
    useShelters,
    druidBoons,
  );

  return {
    cards,
    landscapes,
    ally,
    prophecy,
    linkedCards,
    traitAssignments,
    obeliskTargetCardId,
    obeliskTargetCardName,
    druidBoons,
    useColony,
    useShelters,
    colonyNote,
    sheltersNote,
    setupChecklist,
    ruleEvaluations,
    relaxedSoftRules,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Updates Colony/Shelters flags manually on the table view and refreshes the Setup Checklist.
 */
export function updateBaseCardOverrides(
  kingdom: GeneratedKingdom,
  overrides: { useColony?: boolean; useShelters?: boolean },
): GeneratedKingdom {
  const useColony = overrides.useColony ?? kingdom.useColony;
  const useShelters = overrides.useShelters ?? kingdom.useShelters;
  const setupChecklist = compileSetupChecklist(
    kingdom.cards,
    kingdom.linkedCards,
    kingdom.landscapes,
    kingdom.ally,
    kingdom.prophecy,
    useColony,
    useShelters,
    kingdom.druidBoons,
  );
  return {
    ...kingdom,
    useColony,
    useShelters,
    setupChecklist,
  };
}

export function getLinkedCardPredicate(
  kind: LinkedCardAssignment['kind'],
): (card: KingdomCard) => boolean {
  switch (kind) {
    case 'bane':
      return (c) => hasExactCoinCost(c, 2, 3);
    case 'mouse':
      return (c) => hasExactCoinCost(c, 2, 3) && c.types.includes('Action');
    case 'ferryman':
      return (c) => hasExactCoinCost(c, 3, 4);
    case 'riverboat':
      return (c) =>
        hasExactCoinCost(c, 5, 5) && c.types.includes('Action') && !c.types.includes('Duration');
    case 'approaching-army':
      return (c) => c.types.includes('Attack');
  }
}

/**
 * Returns all legally eligible cards in the active Expansion Set for a linked card slot
 * (excluding cards already in the 10-card Supply or other linked slots).
 */
export function getEligibleLinkedCards(
  kind: LinkedCardAssignment['kind'],
  kingdom: GeneratedKingdom,
  expansionSet: ExpansionSetPreset,
  excludeCurrentSlotCard = true,
): KingdomCard[] {
  const predicate = getLinkedCardPredicate(kind);
  const excludedIds = new Set<string>(kingdom.cards.map((c) => c.id));
  for (const linked of kingdom.linkedCards) {
    if (excludeCurrentSlotCard || linked.kind !== kind) {
      excludedIds.add(linked.card.id);
    }
  }
  return getEligibleCardsForExpansionSet(expansionSet)
    .filter((c) => !excludedIds.has(c.id) && predicate(c))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Replaces a linked card (Bane, Mouse, Ferryman, Riverboat, Approaching Army)
 * and cleanly recalculates setup checklist & auto-triggered Allies/Prophecies.
 */
export function replaceLinkedCard(
  kingdom: GeneratedKingdom,
  kind: LinkedCardAssignment['kind'],
  replacementCard: KingdomCard,
  expansionSet: ExpansionSetPreset,
  houseRules: HouseRulesPreset,
  rng: RngFn = cryptoRandom,
): GeneratedKingdom {
  const nextLinked = kingdom.linkedCards.map((item) =>
    item.kind === kind ? { ...item, card: replacementCard } : item,
  );
  return resolveOfficialSetup({
    cards: kingdom.cards,
    expansionSet,
    houseRules,
    ruleEvaluations: kingdom.ruleEvaluations,
    relaxedSoftRules: kingdom.relaxedSoftRules,
    preserve: {
      landscapes: kingdom.landscapes,
      ally: kingdom.ally,
      prophecy: kingdom.prophecy,
      linkedCards: nextLinked,
      traitAssignments: kingdom.traitAssignments,
      obeliskTargetCardId: kingdom.obeliskTargetCardId,
      druidBoons: kingdom.druidBoons,
      useColony: kingdom.useColony,
      useShelters: kingdom.useShelters,
    },
    rng,
  });
}

/**
 * 1-tap random swap for a linked card slot (prefers unbanned eligible cards).
 */
export function swapLinkedCard(
  kingdom: GeneratedKingdom,
  kind: LinkedCardAssignment['kind'],
  expansionSet: ExpansionSetPreset,
  houseRules: HouseRulesPreset,
  rng: RngFn = cryptoRandom,
): { ok: true; kingdom: GeneratedKingdom; swappedIn: KingdomCard } | { ok: false; reason: string } {
  const allEligible = getEligibleLinkedCards(kind, kingdom, expansionSet, true);
  const bannedIds = new Set(houseRules.bannedCardIds);
  const unbanned = allEligible.filter((c) => !bannedIds.has(c.id));
  const pool = unbanned.length > 0 ? unbanned : allEligible;
  const picked = pickRandom(pool, rng);
  if (!picked) {
    return { ok: false, reason: 'No other eligible cards are available in this Collection for that slot.' };
  }
  const next = replaceLinkedCard(kingdom, kind, picked, expansionSet, houseRules, rng);
  return { ok: true, kingdom: next, swappedIn: picked };
}

/**
 * Replaces one of Druid's 3 set-aside Boons and immediately updates the Setup Checklist
 * (automatically adding or removing Will-o'-Wisp if The Swamp's Gift changes).
 */
export function replaceDruidBoon(
  kingdom: GeneratedKingdom,
  boonIndex: number,
  newBoon: string,
): GeneratedKingdom {
  if (!kingdom.druidBoons || boonIndex < 0 || boonIndex >= kingdom.druidBoons.length) {
    return kingdom;
  }
  const nextBoons = [...kingdom.druidBoons];
  nextBoons[boonIndex] = newBoon;

  const setupChecklist = compileSetupChecklist(
    kingdom.cards,
    kingdom.linkedCards,
    kingdom.landscapes,
    kingdom.ally,
    kingdom.prophecy,
    kingdom.useColony,
    kingdom.useShelters,
    nextBoons,
  );
  return {
    ...kingdom,
    druidBoons: nextBoons,
    setupChecklist,
  };
}

/**
 * 1-tap random swap for one of Druid's 3 set-aside Boons.
 */
export function swapDruidBoon(
  kingdom: GeneratedKingdom,
  boonIndex: number,
  rng: RngFn = cryptoRandom,
): GeneratedKingdom {
  if (!kingdom.druidBoons || boonIndex < 0 || boonIndex >= kingdom.druidBoons.length) {
    return kingdom;
  }
  const currentSet = new Set(kingdom.druidBoons);
  const remaining = NOCTURNE_BOONS.filter((b) => !currentSet.has(b));
  const picked = pickRandom(remaining, rng);
  if (!picked) return kingdom;
  return replaceDruidBoon(kingdom, boonIndex, picked);
}

