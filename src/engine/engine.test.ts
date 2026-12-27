import { describe, expect, it } from 'vitest';
import { CARD_BY_ID, LANDSCAPE_BY_ID } from '../data/catalog';
import { DEFAULT_EXPANSION_SETS, DEFAULT_HOUSE_RULES, createDefaultBalanceRules } from '../data/defaults';
import type { ExpansionSetPreset, HouseRulesPreset } from '../types/dominion';
import { formatKingdomAsText } from './formatText';
import { countMetric } from './rules';
import {
  replaceDruidBoon,
  resolveOfficialSetup,
  swapLinkedCard,
  updateBaseCardOverrides,
} from './setup';
import {
  generateKingdom,
  previewManualReplacement,
  replaceCardManually,
  swapSingleCard,
} from './solver';

const ALL_2E = DEFAULT_EXPANSION_SETS[0];
const BASE_2E = DEFAULT_EXPANSION_SETS[1];

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('Constraint Solver & Rule Validation', () => {
  it('generates a valid 10-card kingdom obeying all Required rules', () => {
    const rules: HouseRulesPreset = {
      id: 'strict-test',
      name: 'Strict Test',
      balanceRules: createDefaultBalanceRules({
        village: { enabled: true, comparator: 'atLeast', count: 2, priority: 'required' },
        trashing: { enabled: true, comparator: 'atLeast', count: 2, priority: 'required' },
        plusBuy: { enabled: true, comparator: 'atLeast', count: 1, priority: 'required' },
        attack: { enabled: true, comparator: 'none', count: 0, priority: 'required' },
        reactionIfAttack: { enabled: false },
      }),
      bannedCardIds: ['chapel', 'village'],
      colonyRule: 'official',
      sheltersRule: 'official',
      landscapeSettings: { mode: 'fixed', count: 1 },
    };

    const result = generateKingdom({
      expansionSet: ALL_2E,
      houseRules: rules,
      rng: makeSeededRng(42),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.kingdom.cards.length).toBe(10);
    expect(new Set(result.kingdom.cards.map((c) => c.id)).size).toBe(10);
    expect(result.kingdom.cards.some((c) => c.id === 'chapel' || c.id === 'village')).toBe(false);
    expect(countMetric(result.kingdom.cards, 'village')).toBeGreaterThanOrEqual(2);
    expect(countMetric(result.kingdom.cards, 'trashing')).toBeGreaterThanOrEqual(2);
    expect(countMetric(result.kingdom.cards, 'plusBuy')).toBeGreaterThanOrEqual(1);
    expect(countMetric(result.kingdom.cards, 'attack')).toBe(0);
    expect(result.kingdom.landscapes.length).toBe(1);
    expect(result.kingdom.relaxedSoftRules.length).toBe(0);
  });

  it('detects impossible Required rules upfront with clear conflict messages', () => {
    const impossibleRules: HouseRulesPreset = {
      id: 'impossible',
      name: 'Impossible',
      balanceRules: createDefaultBalanceRules({
        attack: { enabled: true, comparator: 'none', count: 0, priority: 'required' },
      }),
      bannedCardIds: [],
      colonyRule: 'official',
      sheltersRule: 'official',
      landscapeSettings: { mode: 'fixed', count: 0 },
    };

    // Locking Witch (an Attack) conflicts with Required "No Attacks"
    const res1 = generateKingdom({
      expansionSet: BASE_2E,
      houseRules: impossibleRules,
      lockedCards: [CARD_BY_ID['witch']],
    });
    expect(res1.ok).toBe(false);
    if (!res1.ok) {
      expect(res1.conflicts.some((c) => c.includes('Attacks'))).toBe(true);
    }

    // Requiring 5 Villages in Base 2E (which only has Village and Festival = 2 Villages!)
    const tooManyVillages: HouseRulesPreset = {
      ...impossibleRules,
      balanceRules: createDefaultBalanceRules({
        village: { enabled: true, comparator: 'atLeast', count: 5, priority: 'required' },
        attack: { enabled: false },
      }),
    };
    const res2 = generateKingdom({
      expansionSet: BASE_2E,
      houseRules: tooManyVillages,
    });
    expect(res2.ok).toBe(false);
    if (!res2.ok) {
      expect(res2.conflicts.some((c) => c.includes('Villages'))).toBe(true);
    }
  });

  it('relaxes Preferred (Soft) rules gracefully when they cannot be met and reports them', () => {
    // In Alchemy alone (12 cards), there are ZERO Reaction cards, and 2 Attacks (Familiar, Scrying Pool)
    const alchemyOnly: ExpansionSetPreset = {
      id: 'alchemy-only',
      name: 'Alchemy Only',
      enabledExpansions: ['alchemy'],
      enabledPromos: [],
    };
    const rulesWithImpossibleSoft: HouseRulesPreset = {
      id: 'soft-relax',
      name: 'Soft Relax Test',
      balanceRules: createDefaultBalanceRules({
        village: { enabled: true, comparator: 'atLeast', count: 1, priority: 'required' },
        trashing: { enabled: true, comparator: 'atLeast', count: 5, priority: 'preferred' }, // Alchemy only has 2 trashers!
        plusBuy: { enabled: false },
        draw: { enabled: false },
        attack: { enabled: false },
        reactionIfAttack: { enabled: false },
      }),
      bannedCardIds: [],
      colonyRule: 'never',
      sheltersRule: 'never',
      landscapeSettings: { mode: 'fixed', count: 0 },
    };

    const result = generateKingdom({
      expansionSet: alchemyOnly,
      houseRules: rulesWithImpossibleSoft,
      rng: makeSeededRng(7),
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(countMetric(result.kingdom.cards, 'village')).toBeGreaterThanOrEqual(1);
    expect(result.kingdom.relaxedSoftRules.length).toBe(1);
    expect(result.kingdom.relaxedSoftRules[0]).toContain('Trashing');
  });

  it('produces genuinely varied, non-repeating kingdoms across repeated rolls under identical rules', () => {
    const signatures = new Set<string>();
    const cardAppearances = new Map<string, number>();
    const rolls = 40;

    for (let i = 0; i < rolls; i++) {
      const res = generateKingdom({
        expansionSet: ALL_2E,
        houseRules: DEFAULT_HOUSE_RULES[1], // Required Village + Trashing, Preferred Draw + Buy + Reaction
      });
      expect(res.ok).toBe(true);
      if (!res.ok) continue;

      const sig = res.kingdom.cards
        .map((c) => c.id)
        .sort()
        .join(',');
      signatures.add(sig);
      for (const c of res.kingdom.cards) {
        cardAppearances.set(c.id, (cardAppearances.get(c.id) ?? 0) + 1);
      }
    }

    // All 40 rolls should be distinct, and no single card should dominate every roll
    expect(signatures.size).toBe(rolls);
    const maxAppearances = Math.max(...cardAppearances.values());
    expect(maxAppearances).toBeLessThan(15);
    expect(cardAppearances.size).toBeGreaterThan(150);
  });

  it('preserves locked cards across rerolls', () => {
    const locked = [CARD_BY_ID['chapel'], CARD_BY_ID['smithy'], CARD_BY_ID['market']];
    const res = generateKingdom({
      expansionSet: ALL_2E,
      houseRules: DEFAULT_HOUSE_RULES[0],
      lockedCards: locked,
      rng: makeSeededRng(99),
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    const ids = new Set(res.kingdom.cards.map((c) => c.id));
    for (const c of locked) {
      expect(ids.has(c.id)).toBe(true);
    }
    expect(res.kingdom.cards.length).toBe(10);
  });

  it('enforces Cost Range rules (cover, only, coverAndOnly) using pure Coin costs only', () => {
    // 1. Cover 2-5 Coins
    const coverRules: HouseRulesPreset = {
      ...DEFAULT_HOUSE_RULES[0],
      costRangeRule: { enabled: true, mode: 'cover', minCoins: 2, maxCoins: 5, priority: 'required' },
    };
    const coverRes = generateKingdom({
      expansionSet: ALL_2E,
      houseRules: coverRules,
      rng: makeSeededRng(501),
    });
    expect(coverRes.ok).toBe(true);
    if (coverRes.ok) {
      for (const cost of [2, 3, 4, 5]) {
        expect(
          coverRes.kingdom.cards.some(
            (c) => (c.cost.potions ?? 0) === 0 && (c.cost.debt ?? 0) === 0 && c.cost.coins === cost,
          ),
        ).toBe(true);
      }
    }

    // 2. Only 4-8 Coins (all expensive, no Potions or Debt)
    const onlyRules: HouseRulesPreset = {
      ...DEFAULT_HOUSE_RULES[0],
      balanceRules: createDefaultBalanceRules({
        village: { enabled: false },
        trashing: { enabled: false },
        plusBuy: { enabled: false },
        draw: { enabled: false },
        attack: { enabled: false },
        reactionIfAttack: { enabled: false },
      }),
      costRangeRule: { enabled: true, mode: 'only', minCoins: 4, maxCoins: 8, priority: 'required' },
    };
    const onlyRes = generateKingdom({
      expansionSet: ALL_2E,
      houseRules: onlyRules,
      rng: makeSeededRng(502),
    });
    expect(onlyRes.ok).toBe(true);
    if (onlyRes.ok) {
      for (const card of onlyRes.kingdom.cards) {
        expect(card.cost.potions ?? 0).toBe(0);
        expect(card.cost.debt ?? 0).toBe(0);
        expect(card.cost.coins).toBeGreaterThanOrEqual(4);
        expect(card.cost.coins).toBeLessThanOrEqual(8);
      }
    }

    // 3. Conflict detection when locking a 2-Coin card under Required "Only 4-8 Coins"
    const conflictRes = generateKingdom({
      expansionSet: ALL_2E,
      houseRules: onlyRules,
      lockedCards: [CARD_BY_ID['chapel']],
    });
    expect(conflictRes.ok).toBe(false);
    if (!conflictRes.ok) {
      expect(conflictRes.conflicts.some((c) => c.includes('Only 4–8 Coins'))).toBe(true);
    }
  });
});

describe('Official Dominion Setup Engine', () => {
  it('resolves Young Witch (Bane), Ferryman, Riverboat, Druid, Liaison/Ally, Omen/Prophecy, Obelisk, Way of the Mouse, and Traits', () => {
    const specialCards = [
      CARD_BY_ID['young-witch'],
      CARD_BY_ID['ferryman'],
      CARD_BY_ID['riverboat'],
      CARD_BY_ID['druid'],
      CARD_BY_ID['bauble'], // Liaison
      CARD_BY_ID['tea-house'], // Omen
      CARD_BY_ID['baker'], // Starting Coffers
      CARD_BY_ID['pixie'], // Heirloom: Goat
      CARD_BY_ID['marauder'], // Ruins + Spoils
      CARD_BY_ID['village'],
    ];

    const kingdom = resolveOfficialSetup({
      cards: specialCards,
      expansionSet: ALL_2E,
      houseRules: {
        ...DEFAULT_HOUSE_RULES[0],
        colonyRule: 'always',
        sheltersRule: 'always',
      },
      ruleEvaluations: [],
      relaxedSoftRules: [],
      preserve: {
        landscapes: [
          LANDSCAPE_BY_ID['way-way-of-the-mouse'],
          LANDSCAPE_BY_ID['landmark-obelisk'],
          LANDSCAPE_BY_ID['trait-cheap'],
        ],
        prophecy: LANDSCAPE_BY_ID['prophecy-approaching-army'],
      },
      rng: makeSeededRng(1234),
    });

    // Bane (2-3 Coins)
    const bane = kingdom.linkedCards.find((l) => l.kind === 'bane');
    expect(bane).toBeDefined();
    expect(bane!.card.cost.coins).toBeGreaterThanOrEqual(2);
    expect(bane!.card.cost.coins).toBeLessThanOrEqual(3);

    // Ferryman (3-4 Coins)
    const ferryman = kingdom.linkedCards.find((l) => l.kind === 'ferryman');
    expect(ferryman).toBeDefined();
    expect(ferryman!.card.cost.coins).toBeGreaterThanOrEqual(3);
    expect(ferryman!.card.cost.coins).toBeLessThanOrEqual(4);

    // Riverboat (5 Coin non-Duration Action)
    const riverboat = kingdom.linkedCards.find((l) => l.kind === 'riverboat');
    expect(riverboat).toBeDefined();
    expect(riverboat!.card.cost.coins).toBe(5);
    expect(riverboat!.card.types).toContain('Action');
    expect(riverboat!.card.types).not.toContain('Duration');

    // Way of the Mouse (2-3 Coin Action)
    const mouse = kingdom.linkedCards.find((l) => l.kind === 'mouse');
    expect(mouse).toBeDefined();
    expect(mouse!.card.types).toContain('Action');
    expect(mouse!.card.cost.coins).toBeGreaterThanOrEqual(2);
    expect(mouse!.card.cost.coins).toBeLessThanOrEqual(3);

    // Approaching Army extra Attack pile
    const army = kingdom.linkedCards.find((l) => l.kind === 'approaching-army');
    expect(army).toBeDefined();
    expect(army!.card.types).toContain('Attack');

    // Druid -> 3 unique Boons
    expect(kingdom.druidBoons?.length).toBe(3);
    expect(new Set(kingdom.druidBoons).size).toBe(3);

    // Auto Ally & Prophecy
    expect(kingdom.ally?.landscapeType).toBe('Ally');
    expect(kingdom.prophecy?.name).toBe('Approaching Army');

    // Obelisk target is an Action card in supply
    expect(kingdom.obeliskTargetCardId).toBeDefined();
    expect(kingdom.traitAssignments.length).toBe(1);
    expect(kingdom.traitAssignments[0].trait.name).toBe('Cheap');

    // Colony & Shelters + Checklist completeness
    expect(kingdom.useColony).toBe(true);
    expect(kingdom.useShelters).toBe(true);
    const checklistNames = kingdom.setupChecklist.map((i) => i.name);
    expect(checklistNames).toContain('Platinum & Colony');
    expect(checklistNames).toContain('Shelters');
    expect(checklistNames).toContain('Goat');
    expect(checklistNames).toContain('Baker Starting Coffers');
    expect(checklistNames).toContain('Ruins');
    expect(checklistNames).toContain('Spoils');
    expect(checklistNames).toContain('Favor Tokens & Mat');
    expect(checklistNames).toContain('Sun Tokens');

    // Export text contains no dollar signs
    const text = formatKingdomAsText(kingdom, 'Test Kingdom');
    expect(text).not.toContain('$');
    expect(text).toContain('Bane Pile');
    expect(text).toContain('Druid Boons');
  });

  it('adds a subtle reminder note when Colony or Shelters is set to Always without Prosperity/Dark Ages enabled', () => {
    const res = generateKingdom({
      expansionSet: BASE_2E,
      houseRules: {
        ...DEFAULT_HOUSE_RULES[0],
        colonyRule: 'always',
        sheltersRule: 'always',
      },
      rng: makeSeededRng(55),
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.kingdom.useColony).toBe(true);
    expect(res.kingdom.useShelters).toBe(true);
    expect(res.kingdom.colonyNote).toContain('Prosperity');
    expect(res.kingdom.sheltersNote).toContain('Dark Ages');

    // Manual override updates checklist immediately
    const toggled = updateBaseCardOverrides(res.kingdom, { useColony: false });
    expect(toggled.useColony).toBe(false);
    expect(toggled.setupChecklist.some((i) => i.name === 'Platinum & Colony')).toBe(false);
  });

  it('handles 1-tap smart random swap and manual replacement while recalculating dependencies', () => {
    const rules: HouseRulesPreset = {
      id: 'swap-test',
      name: 'Swap Test',
      balanceRules: createDefaultBalanceRules({
        attack: { enabled: true, comparator: 'none', count: 0, priority: 'required' },
        reactionIfAttack: { enabled: false },
      }),
      bannedCardIds: [],
      colonyRule: 'never',
      sheltersRule: 'never',
      landscapeSettings: { mode: 'fixed', count: 0 },
    };

    const initial = generateKingdom({
      expansionSet: ALL_2E,
      houseRules: rules,
      lockedCards: [CARD_BY_ID['tea-house']], // Omen -> triggers Prophecy!
      rng: makeSeededRng(101),
    });
    expect(initial.ok).toBe(true);
    if (!initial.ok) return;
    expect(initial.kingdom.prophecy).toBeDefined();

    // 1-tap smart swap keeps No Attacks satisfied
    const targetId = initial.kingdom.cards[0].id;
    const swapped = swapSingleCard({
      currentKingdom: initial.kingdom,
      cardIdToReplace: targetId,
      expansionSet: ALL_2E,
      houseRules: rules,
      rng: makeSeededRng(202),
    });
    expect(swapped.ok).toBe(true);
    if (!swapped.ok) return;
    expect(swapped.kingdom.cards.some((c) => c.id === targetId)).toBe(false);
    expect(countMetric(swapped.kingdom.cards, 'attack')).toBe(0);

    // Previewing a manual replacement with Witch (Attack) warns about breaking "No Attacks"
    const preview = previewManualReplacement(
      swapped.kingdom,
      swapped.kingdom.cards[0].id,
      CARD_BY_ID['witch'],
      rules,
    );
    expect(preview.keepsRequiredRules).toBe(false);
    expect(preview.brokenRequiredLabels.some((l) => l.includes('Attacks'))).toBe(true);

    // Manual override still succeeds and flags the broken rule cleanly
    const overridden = replaceCardManually({
      currentKingdom: swapped.kingdom,
      cardIdToReplace: swapped.kingdom.cards[0].id,
      replacementCard: CARD_BY_ID['witch'],
      expansionSet: ALL_2E,
      houseRules: rules,
      rng: makeSeededRng(303),
    });
    expect(overridden.cards.some((c) => c.id === 'witch')).toBe(true);
    expect(overridden.ruleEvaluations.some((e) => e.priority === 'required' && !e.satisfied)).toBe(true);
  });

  it('only includes Will-o\'-Wisp for Druid when The Swamp\'s Gift is active and supports swapping Boons & Linked Cards', () => {
    const druidOnlyKingdom = resolveOfficialSetup({
      cards: [
        CARD_BY_ID['druid'],
        CARD_BY_ID['young-witch'],
        CARD_BY_ID['village'],
        CARD_BY_ID['smithy'],
        CARD_BY_ID['market'],
        CARD_BY_ID['chapel'],
        CARD_BY_ID['moat'],
        CARD_BY_ID['cellar'],
        CARD_BY_ID['workshop'],
        CARD_BY_ID['militia'],
      ],
      expansionSet: ALL_2E,
      houseRules: { ...DEFAULT_HOUSE_RULES[0], colonyRule: 'never', sheltersRule: 'never' },
      ruleEvaluations: [],
      relaxedSoftRules: [],
      preserve: {
        landscapes: [],
        druidBoons: ["The Earth's Gift", "The Field's Gift", "The Wind's Gift"],
      },
      rng: makeSeededRng(707),
    });

    // Without The Swamp's Gift (and no other Fate card), no Will-o'-Wisp or shuffled Boons Deck!
    expect(druidOnlyKingdom.setupChecklist.some((i) => i.name === "Will-o'-Wisp")).toBe(false);
    expect(druidOnlyKingdom.setupChecklist.some((i) => i.name === 'Boons Deck')).toBe(false);
    expect(druidOnlyKingdom.setupChecklist.some((i) => i.name === '3 Set-Aside Boons')).toBe(true);

    // Selecting The Swamp's Gift immediately adds Will-o'-Wisp
    const withSwamp = replaceDruidBoon(druidOnlyKingdom, 0, "The Swamp's Gift");
    expect(withSwamp.druidBoons?.[0]).toBe("The Swamp's Gift");
    expect(withSwamp.setupChecklist.some((i) => i.name === "Will-o'-Wisp")).toBe(true);

    // Replacing The Swamp's Gift back out removes Will-o'-Wisp again
    const withoutSwamp = replaceDruidBoon(withSwamp, 0, "The Sun's Gift");
    expect(withoutSwamp.setupChecklist.some((i) => i.name === "Will-o'-Wisp")).toBe(false);

    // Swapping Young Witch's Bane picks another valid 2-3 pure Coin card
    const originalBaneId = druidOnlyKingdom.linkedCards.find((l) => l.kind === 'bane')!.card.id;
    const swappedBane = swapLinkedCard(
      druidOnlyKingdom,
      'bane',
      ALL_2E,
      DEFAULT_HOUSE_RULES[0],
      makeSeededRng(808),
    );
    expect(swappedBane.ok).toBe(true);
    if (swappedBane.ok) {
      expect(swappedBane.swappedIn.id).not.toBe(originalBaneId);
      expect(swappedBane.swappedIn.cost.coins).toBeGreaterThanOrEqual(2);
      expect(swappedBane.swappedIn.cost.coins).toBeLessThanOrEqual(3);
      expect(swappedBane.swappedIn.cost.potions ?? 0).toBe(0);
      expect(swappedBane.swappedIn.cost.debt ?? 0).toBe(0);
    }
  });
});
