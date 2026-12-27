import { getEligibleCardsForExpansionSet } from '../data/catalog';
import type {
  BalanceRule,
  CostRangeRule,
  ExpansionSetPreset,
  GeneratedKingdom,
  HouseRulesPreset,
  KingdomCard,
  LandscapeCard,
} from '../types/dominion';
import { cryptoRandom, pickRandom, sampleUnique, shuffle, type RngFn } from './random';
import {
  cardInPureCoinRange,
  cardMatchesMetric,
  cardMatchesPureCoinCost,
  countMetric,
  evaluateBalanceRules,
  preflightValidateRules,
} from './rules';
import { resolveOfficialSetup } from './setup';

const KINGDOM_SIZE = 10;
const UNIFORM_SAMPLE_ATTEMPTS = 250;
const GUIDED_SEARCH_ATTEMPTS = 120;

export interface GenerateKingdomOptions {
  expansionSet: ExpansionSetPreset;
  houseRules: HouseRulesPreset;
  lockedCards?: KingdomCard[];
  lockedLandscapes?: LandscapeCard[];
  rng?: RngFn;
}

export type GenerateKingdomResult =
  | { ok: true; kingdom: GeneratedKingdom }
  | { ok: false; conflicts: string[] };

interface CandidateScore {
  cards: KingdomCard[];
  hardViolations: number;
  softViolations: number;
}

function scoreCandidate(
  cards: KingdomCard[],
  rules: readonly BalanceRule[],
  costRangeRule?: CostRangeRule,
): CandidateScore {
  const { hardViolations, softViolations } = evaluateBalanceRules(cards, rules, costRangeRule);
  return {
    cards,
    hardViolations: hardViolations.length,
    softViolations: softViolations.length,
  };
}

/**
 * Checks whether adding `card` to `current` would immediately exceed a Required
 * `none` or `atMost` cap.
 */
function violatesHardCap(
  current: readonly KingdomCard[],
  card: KingdomCard,
  requiredRules: readonly BalanceRule[],
): boolean {
  for (const rule of requiredRules) {
    if (rule.metric === 'reactionIfAttack') continue;
    if (!cardMatchesMetric(card, rule.metric)) continue;

    if (rule.comparator === 'none') return true;
    if (rule.comparator === 'atMost') {
      if (countMetric(current, rule.metric) >= rule.count) return true;
    }
  }
  return false;
}

/**
 * Builds one randomized guided candidate by shuffling both pool and rule order,
 * satisfying Required minimums first, then Preferred minimums, filling remaining
 * slots uniformly at random, and applying a light randomized swap repair pass.
 */
function buildGuidedCandidate(
  unlockedPool: readonly KingdomCard[],
  lockedCards: readonly KingdomCard[],
  rules: readonly BalanceRule[],
  rng: RngFn,
  costRangeRule?: CostRangeRule,
): KingdomCard[] {
  const activeRules = rules.filter((r) => r.enabled);
  const requiredRules = activeRules.filter((r) => r.priority === 'required');
  const preferredRules = activeRules.filter((r) => r.priority === 'preferred');

  const requireOnlyRange =
    costRangeRule?.enabled &&
    costRangeRule.priority === 'required' &&
    (costRangeRule.mode === 'only' || costRangeRule.mode === 'coverAndOnly');
  const preferOnlyRange =
    costRangeRule?.enabled &&
    costRangeRule.priority === 'preferred' &&
    (costRangeRule.mode === 'only' || costRangeRule.mode === 'coverAndOnly');

  const effectivePool =
    requireOnlyRange && costRangeRule
      ? unlockedPool.filter((c) => cardInPureCoinRange(c, costRangeRule.minCoins, costRangeRule.maxCoins))
      : unlockedPool;

  const chosen: KingdomCard[] = [...lockedCards];
  const chosenIds = new Set<string>(chosen.map((c) => c.id));
  const shuffledPool = shuffle(effectivePool, rng);

  const pickOneMatching = (predicate: (c: KingdomCard) => boolean, respectHardCaps: boolean): KingdomCard | undefined => {
    const candidates = shuffledPool.filter(
      (c) => !chosenIds.has(c.id) && predicate(c) && (!respectHardCaps || !violatesHardCap(chosen, c, requiredRules)),
    );
    return pickRandom(candidates, rng);
  };

  const fillCostCoverage = (rule: CostRangeRule) => {
    if (rule.mode !== 'cover' && rule.mode !== 'coverAndOnly') return;
    const costs: number[] = [];
    for (let c = rule.minCoins; c <= rule.maxCoins; c++) costs.push(c);
    for (const targetCost of shuffle(costs, rng)) {
      if (chosen.length >= KINGDOM_SIZE) break;
      if (chosen.some((card) => cardMatchesPureCoinCost(card, targetCost))) continue;
      const picked = pickOneMatching((card) => cardMatchesPureCoinCost(card, targetCost), true);
      if (picked) {
        chosen.push(picked);
        chosenIds.add(picked.id);
      }
    }
  };

  const fillMinRules = (ruleList: readonly BalanceRule[]) => {
    for (const rule of shuffle(ruleList, rng)) {
      if (chosen.length >= KINGDOM_SIZE) break;
      if (rule.metric === 'reactionIfAttack') {
        const attacks = countMetric(chosen, 'attack');
        if (attacks > 0) {
          const needed = Math.max(1, rule.count) - countMetric(chosen, 'reactionIfAttack');
          for (let i = 0; i < needed && chosen.length < KINGDOM_SIZE; i++) {
            const picked = pickOneMatching((c) => cardMatchesMetric(c, 'reactionIfAttack'), true);
            if (!picked) break;
            chosen.push(picked);
            chosenIds.add(picked.id);
          }
        }
        continue;
      }

      if (rule.comparator !== 'atLeast') continue;
      const needed = rule.count - countMetric(chosen, rule.metric);
      for (let i = 0; i < needed && chosen.length < KINGDOM_SIZE; i++) {
        const picked = pickOneMatching((c) => cardMatchesMetric(c, rule.metric), true);
        if (!picked) break;
        chosen.push(picked);
        chosenIds.add(picked.id);
      }
    }
  };

  // 1. Fill Required minimums & Required cost coverage in randomized order
  if (costRangeRule?.enabled && costRangeRule.priority === 'required') {
    fillCostCoverage(costRangeRule);
  }
  fillMinRules(requiredRules);
  // 2. Fill Preferred minimums & Preferred cost coverage in randomized order
  if (costRangeRule?.enabled && costRangeRule.priority === 'preferred') {
    fillCostCoverage(costRangeRule);
  }
  fillMinRules(preferredRules);

  // 3. Fill remaining slots uniformly at random, respecting hard caps (and soft caps/range if possible)
  const softCapRules = preferredRules.filter((r) => r.comparator === 'none' || r.comparator === 'atMost');
  while (chosen.length < KINGDOM_SIZE) {
    const strictCandidates = shuffledPool.filter(
      (c) =>
        !chosenIds.has(c.id) &&
        !violatesHardCap(chosen, c, requiredRules) &&
        !violatesHardCap(chosen, c, softCapRules) &&
        (!preferOnlyRange ||
          !costRangeRule ||
          cardInPureCoinRange(c, costRangeRule.minCoins, costRangeRule.maxCoins)),
    );
    const hardOnlyCandidates =
      strictCandidates.length > 0
        ? strictCandidates
        : shuffledPool.filter((c) => !chosenIds.has(c.id) && !violatesHardCap(chosen, c, requiredRules));
    const fallbackCandidates =
      hardOnlyCandidates.length > 0
        ? hardOnlyCandidates
        : shuffledPool.filter((c) => !chosenIds.has(c.id));

    const picked = pickRandom(fallbackCandidates, rng);
    if (!picked) break;
    chosen.push(picked);
    chosenIds.add(picked.id);
  }

  // 4. Randomized local 1-swap repair pass (helps resolve Reaction-if-Attack or multi-tag tightness)
  const lockedCount = lockedCards.length;
  let currentScore = scoreCandidate(chosen, activeRules, costRangeRule);
  if (currentScore.hardViolations > 0 || currentScore.softViolations > 0) {
    const maxSwaps = 24;
    for (let step = 0; step < maxSwaps; step++) {
      if (currentScore.hardViolations === 0 && currentScore.softViolations === 0) break;
      if (chosen.length <= lockedCount) break;

      const slotIdx = lockedCount + Math.floor(rng() * (chosen.length - lockedCount));
      const alternatives = shuffle(
        effectivePool.filter((c) => !chosenIds.has(c.id)),
        rng,
      ).slice(0, 25);

      let improved = false;
      for (const alt of alternatives) {
        const trial = [...chosen];
        trial[slotIdx] = alt;
        const trialScore = scoreCandidate(trial, activeRules, costRangeRule);
        const isBetter =
          trialScore.hardViolations < currentScore.hardViolations ||
          (trialScore.hardViolations === currentScore.hardViolations &&
            trialScore.softViolations < currentScore.softViolations);

        if (isBetter) {
          chosenIds.delete(chosen[slotIdx].id);
          chosen[slotIdx] = alt;
          chosenIds.add(alt.id);
          currentScore = trialScore;
          improved = true;
          break;
        }
      }
      if (!improved && step > 10 && currentScore.hardViolations === 0) break;
    }
  }

  return chosen;
}

/**
 * Generates a fresh, unbiased randomized Kingdom obeying all Required (Hard) rules
 * and maximizing Preferred (Soft) rules.
 */
export function generateKingdom(options: GenerateKingdomOptions): GenerateKingdomResult {
  const { expansionSet, houseRules } = options;
  const lockedCards = options.lockedCards ?? [];
  const lockedLandscapes = options.lockedLandscapes ?? [];
  const rng = options.rng ?? cryptoRandom;

  const bannedSet = new Set(houseRules.bannedCardIds);
  const eligible = getEligibleCardsForExpansionSet(expansionSet).filter((c) => !bannedSet.has(c.id));

  const costRangeRule = houseRules.costRangeRule;
  const preflight = preflightValidateRules(
    eligible,
    lockedCards,
    houseRules.balanceRules,
    KINGDOM_SIZE,
    costRangeRule,
  );
  if (!preflight.ok) {
    return { ok: false, conflicts: preflight.conflicts };
  }

  const lockedIds = new Set(lockedCards.map((c) => c.id));
  const unlockedPool = eligible.filter((c) => !lockedIds.has(c.id));
  const stage1Pool =
    costRangeRule?.enabled &&
    costRangeRule.priority === 'required' &&
    (costRangeRule.mode === 'only' || costRangeRule.mode === 'coverAndOnly')
      ? unlockedPool.filter((c) => cardInPureCoinRange(c, costRangeRule.minCoins, costRangeRule.maxCoins))
      : unlockedPool;
  const slotsNeeded = KINGDOM_SIZE - lockedCards.length;

  let bestHardZeroCandidates: CandidateScore[] = [];
  let bestSoftViolations = Number.POSITIVE_INFINITY;

  // Stage 1: Fast pure uniform sampling (mathematically uniform randomness whenever it hits!)
  for (let i = 0; i < UNIFORM_SAMPLE_ATTEMPTS; i++) {
    const draw = [...lockedCards, ...sampleUnique(stage1Pool, slotsNeeded, rng)];
    const scored = scoreCandidate(draw, houseRules.balanceRules, costRangeRule);
    if (scored.hardViolations === 0) {
      if (scored.softViolations === 0) {
        // Immediate unbiased match!
        bestHardZeroCandidates = [scored];
        bestSoftViolations = 0;
        break;
      }
      if (scored.softViolations < bestSoftViolations) {
        bestSoftViolations = scored.softViolations;
        bestHardZeroCandidates = [scored];
      } else if (scored.softViolations === bestSoftViolations) {
        bestHardZeroCandidates.push(scored);
      }
    }
  }

  // Stage 2: Randomized guided search when pure sampling didn't hit a perfect Hard+Soft match
  if (bestHardZeroCandidates.length === 0 || bestSoftViolations > 0) {
    for (let i = 0; i < GUIDED_SEARCH_ATTEMPTS; i++) {
      const candidate = buildGuidedCandidate(
        unlockedPool,
        lockedCards,
        houseRules.balanceRules,
        rng,
        costRangeRule,
      );
      const scored = scoreCandidate(candidate, houseRules.balanceRules, costRangeRule);
      if (scored.hardViolations === 0) {
        if (scored.softViolations < bestSoftViolations) {
          bestSoftViolations = scored.softViolations;
          bestHardZeroCandidates = [scored];
        } else if (scored.softViolations === bestSoftViolations) {
          bestHardZeroCandidates.push(scored);
        }
        // Gather a handful of perfect solutions before picking uniformly among them
        if (bestSoftViolations === 0 && bestHardZeroCandidates.length >= 8) {
          break;
        }
      }
    }
  }

  if (bestHardZeroCandidates.length === 0) {
    return {
      ok: false,
      conflicts: [
        'Could not find a 10-card combination that satisfies all Required rules simultaneously with your current Expansion Set and Banned Cards. Try marking one or more rules as Preferred or enabling more expansions.',
      ],
    };
  }

  // Pick uniformly among the best-scoring valid candidates
  const winner = pickRandom(bestHardZeroCandidates, rng)!;
  const { evaluations, softViolations } = evaluateBalanceRules(
    winner.cards,
    houseRules.balanceRules,
    costRangeRule,
  );
  const relaxedSoftRules = softViolations.map((s) => s.label);

  const kingdom = resolveOfficialSetup({
    cards: winner.cards,
    expansionSet,
    houseRules,
    ruleEvaluations: evaluations,
    relaxedSoftRules,
    preserve:
      lockedLandscapes.length > 0
        ? {
            landscapes: lockedLandscapes,
            lockedLandscapeIds: lockedLandscapes.map((l) => l.id),
          }
        : undefined,
    rng,
  });

  return { ok: true, kingdom };
}

export interface SwapCardOptions {
  currentKingdom: GeneratedKingdom;
  cardIdToReplace: string;
  expansionSet: ExpansionSetPreset;
  houseRules: HouseRulesPreset;
  rng?: RngFn;
}

export type SwapCardResult =
  | { ok: true; kingdom: GeneratedKingdom; swappedIn: KingdomCard }
  | { ok: false; reason: string };

/**
 * 1-tap smart random swap: evaluates ALL eligible replacement cards in the pool,
 * picks uniformly at random from the tier that best preserves Required (then Preferred) rules,
 * and recalculates linked setup items cleanly.
 */
export function swapSingleCard(options: SwapCardOptions): SwapCardResult {
  const { currentKingdom, cardIdToReplace, expansionSet, houseRules } = options;
  const rng = options.rng ?? cryptoRandom;

  const slotIndex = currentKingdom.cards.findIndex((c) => c.id === cardIdToReplace);
  if (slotIndex === -1) {
    return { ok: false, reason: 'Card not found in the current kingdom.' };
  }

  const bannedSet = new Set(houseRules.bannedCardIds);
  const currentIds = new Set(currentKingdom.cards.map((c) => c.id));
  const candidates = getEligibleCardsForExpansionSet(expansionSet).filter(
    (c) => !currentIds.has(c.id) && !bannedSet.has(c.id),
  );

  if (candidates.length === 0) {
    return { ok: false, reason: 'No other eligible cards are available in this Expansion Set to swap in.' };
  }

  let bestHard = Number.POSITIVE_INFINITY;
  let bestSoft = Number.POSITIVE_INFINITY;
  let bestTier: Array<{ card: KingdomCard; cards: KingdomCard[] }> = [];

  for (const candidate of candidates) {
    const trialCards = [...currentKingdom.cards];
    trialCards[slotIndex] = candidate;
    const scored = scoreCandidate(trialCards, houseRules.balanceRules, houseRules.costRangeRule);

    if (
      scored.hardViolations < bestHard ||
      (scored.hardViolations === bestHard && scored.softViolations < bestSoft)
    ) {
      bestHard = scored.hardViolations;
      bestSoft = scored.softViolations;
      bestTier = [{ card: candidate, cards: trialCards }];
    } else if (scored.hardViolations === bestHard && scored.softViolations === bestSoft) {
      bestTier.push({ card: candidate, cards: trialCards });
    }
  }

  const currentHardCount = evaluateBalanceRules(
    currentKingdom.cards,
    houseRules.balanceRules,
    houseRules.costRangeRule,
  ).hardViolations.length;
  if (currentHardCount === 0 && bestHard > 0) {
    return {
      ok: false,
      reason: 'No replacement card can keep all Required House Rules satisfied. Use "Pick manually" if you want to override a rule.',
    };
  }

  const picked = pickRandom(bestTier, rng)!;
  const { evaluations, softViolations } = evaluateBalanceRules(
    picked.cards,
    houseRules.balanceRules,
    houseRules.costRangeRule,
  );

  const nextKingdom = resolveOfficialSetup({
    cards: picked.cards,
    expansionSet,
    houseRules,
    ruleEvaluations: evaluations,
    relaxedSoftRules: softViolations.map((s) => s.label),
    preserve: {
      landscapes: currentKingdom.landscapes,
      ally: currentKingdom.ally,
      prophecy: currentKingdom.prophecy,
      linkedCards: currentKingdom.linkedCards,
      traitAssignments: currentKingdom.traitAssignments,
      obeliskTargetCardId: currentKingdom.obeliskTargetCardId,
      druidBoons: currentKingdom.druidBoons,
      useColony: currentKingdom.useColony,
      useShelters: currentKingdom.useShelters,
    },
    rng,
  });

  return { ok: true, kingdom: nextKingdom, swappedIn: picked.card };
}

export interface ManualReplaceOptions {
  currentKingdom: GeneratedKingdom;
  cardIdToReplace: string;
  replacementCard: KingdomCard;
  expansionSet: ExpansionSetPreset;
  houseRules: HouseRulesPreset;
  rng?: RngFn;
}

/**
 * Manually replaces a card in the kingdom with a user-selected card,
 * re-evaluating House Rules (allowing overrides) and updating linked setup dependencies.
 */
export function replaceCardManually(options: ManualReplaceOptions): GeneratedKingdom {
  const { currentKingdom, cardIdToReplace, replacementCard, expansionSet, houseRules } = options;
  const rng = options.rng ?? cryptoRandom;

  const slotIndex = currentKingdom.cards.findIndex((c) => c.id === cardIdToReplace);
  if (slotIndex === -1) return currentKingdom;

  const nextCards = [...currentKingdom.cards];
  nextCards[slotIndex] = replacementCard;

  const { evaluations, softViolations } = evaluateBalanceRules(
    nextCards,
    houseRules.balanceRules,
    houseRules.costRangeRule,
  );

  return resolveOfficialSetup({
    cards: nextCards,
    expansionSet,
    houseRules,
    ruleEvaluations: evaluations,
    relaxedSoftRules: softViolations.map((s) => s.label),
    preserve: {
      landscapes: currentKingdom.landscapes,
      ally: currentKingdom.ally,
      prophecy: currentKingdom.prophecy,
      linkedCards: currentKingdom.linkedCards,
      traitAssignments: currentKingdom.traitAssignments,
      obeliskTargetCardId: currentKingdom.obeliskTargetCardId,
      druidBoons: currentKingdom.druidBoons,
      useColony: currentKingdom.useColony,
      useShelters: currentKingdom.useShelters,
    },
    rng,
  });
}

/**
 * Evaluates whether manually slotting `candidate` into `cardIdToReplace` would keep all
 * Required House Rules satisfied (useful for displaying live hints inside the Manual Pick modal).
 */
export function previewManualReplacement(
  currentKingdom: GeneratedKingdom,
  cardIdToReplace: string,
  candidate: KingdomCard,
  houseRules: HouseRulesPreset,
): { keepsRequiredRules: boolean; brokenRequiredLabels: string[] } {
  const slotIndex = currentKingdom.cards.findIndex((c) => c.id === cardIdToReplace);
  if (slotIndex === -1) return { keepsRequiredRules: true, brokenRequiredLabels: [] };

  const trial = [...currentKingdom.cards];
  trial[slotIndex] = candidate;
  const { hardViolations } = evaluateBalanceRules(
    trial,
    houseRules.balanceRules,
    houseRules.costRangeRule,
  );
  return {
    keepsRequiredRules: hardViolations.length === 0,
    brokenRequiredLabels: hardViolations.map((v) => v.label),
  };
}
