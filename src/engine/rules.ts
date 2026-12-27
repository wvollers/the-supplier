import type {
  BalanceMetric,
  BalanceRule,
  CostRangeRule,
  KingdomCard,
  MechanicTag,
  RuleEvaluationItem,
} from '../types/dominion';

export const METRIC_LABELS: Record<BalanceMetric, string> = {
  village: '+2 Actions (Villages)',
  trashing: 'Trashing',
  plusBuy: '+Buy',
  draw: 'Draw (+2 Cards)',
  attack: 'Attacks',
  reactionIfAttack: 'Reaction if Attacks',
};

export function cardMatchesMetric(card: KingdomCard, metric: BalanceMetric): boolean {
  if (metric === 'reactionIfAttack') {
    return card.tags.includes('reaction');
  }
  return card.tags.includes(metric as MechanicTag);
}

export function countMetric(cards: readonly KingdomCard[], metric: BalanceMetric): number {
  let count = 0;
  for (const card of cards) {
    if (cardMatchesMetric(card, metric)) count++;
  }
  return count;
}

export function formatRuleDescription(rule: BalanceRule): string {
  const label = METRIC_LABELS[rule.metric];
  if (rule.metric === 'reactionIfAttack') {
    return `Include Reaction when Attacks exist`;
  }
  switch (rule.comparator) {
    case 'none':
      return `No ${label}`;
    case 'atLeast':
      return `At least ${rule.count} ${label}`;
    case 'atMost':
      return `At most ${rule.count} ${label}`;
    case 'whenPresent':
      return `Include Reaction when Attacks exist`;
  }
}

export function evaluateSingleRule(cards: readonly KingdomCard[], rule: BalanceRule): RuleEvaluationItem {
  const label = formatRuleDescription(rule);

  if (rule.metric === 'reactionIfAttack') {
    const attackCount = countMetric(cards, 'attack');
    const reactionCount = countMetric(cards, 'reactionIfAttack');
    const satisfied = attackCount === 0 || reactionCount >= Math.max(1, rule.count);
    const summary =
      attackCount === 0
        ? 'No Attacks in kingdom'
        : satisfied
          ? `${reactionCount} Reaction${reactionCount === 1 ? '' : 's'} for ${attackCount} Attack${attackCount === 1 ? '' : 's'}`
          : `${attackCount} Attack${attackCount === 1 ? '' : 's'} with ${reactionCount} Reaction${reactionCount === 1 ? '' : 's'}`;

    return {
      ruleId: rule.id,
      metric: rule.metric,
      label,
      priority: rule.priority,
      satisfied,
      actualCount: reactionCount,
      summary,
    };
  }

  const actualCount = countMetric(cards, rule.metric);
  let satisfied = true;
  if (rule.comparator === 'none') {
    satisfied = actualCount === 0;
  } else if (rule.comparator === 'atLeast') {
    satisfied = actualCount >= rule.count;
  } else if (rule.comparator === 'atMost') {
    satisfied = actualCount <= rule.count;
  }

  return {
    ruleId: rule.id,
    metric: rule.metric,
    label,
    priority: rule.priority,
    satisfied,
    actualCount,
    summary: `${actualCount} in kingdom`,
  };
}

export function isPureCoinCard(card: KingdomCard): boolean {
  return (card.cost.potions ?? 0) === 0 && (card.cost.debt ?? 0) === 0;
}

export function cardMatchesPureCoinCost(card: KingdomCard, coins: number): boolean {
  return isPureCoinCard(card) && card.cost.coins === coins;
}

export function cardInPureCoinRange(card: KingdomCard, minCoins: number, maxCoins: number): boolean {
  return isPureCoinCard(card) && card.cost.coins >= minCoins && card.cost.coins <= maxCoins;
}

export function formatCostRangeLabel(rule: CostRangeRule): string {
  const range =
    rule.minCoins === rule.maxCoins
      ? `${rule.minCoins} Coins`
      : `${rule.minCoins}–${rule.maxCoins} Coins`;
  if (rule.mode === 'cover') return `Cover ${range}`;
  if (rule.mode === 'only') return `Only ${range}`;
  return `Cover & stay in ${range}`;
}

export function evaluateCostRangeRule(
  cards: readonly KingdomCard[],
  rule: CostRangeRule,
): RuleEvaluationItem {
  const missingCosts: number[] = [];
  for (let c = rule.minCoins; c <= rule.maxCoins; c++) {
    if (!cards.some((card) => cardMatchesPureCoinCost(card, c))) {
      missingCosts.push(c);
    }
  }
  const outOfRangeCount = cards.filter(
    (card) => !cardInPureCoinRange(card, rule.minCoins, rule.maxCoins),
  ).length;

  const needsCover = rule.mode === 'cover' || rule.mode === 'coverAndOnly';
  const needsOnly = rule.mode === 'only' || rule.mode === 'coverAndOnly';

  const satisfied =
    (!needsCover || missingCosts.length === 0) && (!needsOnly || outOfRangeCount === 0);

  const details: string[] = [];
  if (needsCover && missingCosts.length > 0) {
    details.push(`missing ${missingCosts.join(', ')}`);
  }
  if (needsOnly && outOfRangeCount > 0) {
    details.push(`${outOfRangeCount} outside range`);
  }

  return {
    ruleId: 'rule-costRange',
    metric: 'costRange',
    label: formatCostRangeLabel(rule),
    priority: rule.priority,
    satisfied,
    actualCount: cards.length - outOfRangeCount,
    summary: satisfied ? 'Cost range satisfied' : details.join('; '),
  };
}

export function evaluateBalanceRules(
  cards: readonly KingdomCard[],
  rules: readonly BalanceRule[],
  costRangeRule?: CostRangeRule,
): {
  evaluations: RuleEvaluationItem[];
  hardViolations: RuleEvaluationItem[];
  softViolations: RuleEvaluationItem[];
} {
  const activeRules = rules.filter((r) => r.enabled);
  const evaluations = activeRules.map((rule) => evaluateSingleRule(cards, rule));
  if (costRangeRule?.enabled) {
    evaluations.push(evaluateCostRangeRule(cards, costRangeRule));
  }
  const hardViolations = evaluations.filter((e) => e.priority === 'required' && !e.satisfied);
  const softViolations = evaluations.filter((e) => e.priority === 'preferred' && !e.satisfied);
  return { evaluations, hardViolations, softViolations };
}

export interface PreflightResult {
  ok: boolean;
  conflicts: string[];
}

/**
 * Checks whether all Required (Hard) rules are mathematically feasible before rolling,
 * returning specific conflict explanations if they are impossible to satisfy together.
 */
export function preflightValidateRules(
  availablePool: readonly KingdomCard[],
  lockedCards: readonly KingdomCard[],
  rules: readonly BalanceRule[],
  kingdomSize = 10,
  costRangeRule?: CostRangeRule,
): PreflightResult {
  const conflicts: string[] = [];

  if (lockedCards.length > kingdomSize) {
    conflicts.push(`You have ${lockedCards.length} locked cards, which exceeds the ${kingdomSize}-card kingdom size.`);
    return { ok: false, conflicts };
  }

  const lockedIds = new Set(lockedCards.map((c) => c.id));
  const unlockedPool = availablePool.filter((c) => !lockedIds.has(c.id));
  const slotsNeeded = kingdomSize - lockedCards.length;

  if (unlockedPool.length < slotsNeeded) {
    conflicts.push(
      `Only ${unlockedPool.length + lockedCards.length} eligible card${unlockedPool.length + lockedCards.length === 1 ? '' : 's'} available (after bans) — need at least ${kingdomSize} cards to build a kingdom.`,
    );
    return { ok: false, conflicts };
  }

  const requiredRules = rules.filter((r) => r.enabled && r.priority === 'required');

  // Determine which cards are strictly forbidden by Required 'none' or saturated 'atMost' rules
  const hardZeroMetrics = new Set<BalanceMetric>();
  for (const rule of requiredRules) {
    if (rule.metric === 'reactionIfAttack') continue;
    const lockedCount = countMetric(lockedCards, rule.metric);

    if (rule.comparator === 'none') {
      if (lockedCount > 0) {
        conflicts.push(
          `Required rule "${formatRuleDescription(rule)}" conflicts with ${lockedCount} locked ${METRIC_LABELS[rule.metric]} card${lockedCount === 1 ? '' : 's'}.`,
        );
      }
      hardZeroMetrics.add(rule.metric);
    } else if (rule.comparator === 'atMost') {
      if (lockedCount > rule.count) {
        conflicts.push(
          `Required rule "${formatRuleDescription(rule)}" conflicts with ${lockedCount} locked ${METRIC_LABELS[rule.metric]} card${lockedCount === 1 ? '' : 's'}.`,
        );
      } else if (lockedCount === rule.count) {
        hardZeroMetrics.add(rule.metric);
      }
    }
  }

  // Filter pool to cards allowed under hard zero / saturated cap rules
  const requireOnlyCostRange =
    costRangeRule?.enabled &&
    costRangeRule.priority === 'required' &&
    (costRangeRule.mode === 'only' || costRangeRule.mode === 'coverAndOnly');

  if (requireOnlyCostRange && costRangeRule) {
    const outOfRangeLocked = lockedCards.filter(
      (c) => !cardInPureCoinRange(c, costRangeRule.minCoins, costRangeRule.maxCoins),
    );
    if (outOfRangeLocked.length > 0) {
      conflicts.push(
        `Required rule "${formatCostRangeLabel(costRangeRule)}" conflicts with locked card${outOfRangeLocked.length === 1 ? '' : 's'} outside that Coin range (${outOfRangeLocked.map((c) => c.name).join(', ')}).`,
      );
    }
  }

  const allowedPool = unlockedPool.filter((card) => {
    for (const metric of hardZeroMetrics) {
      if (cardMatchesMetric(card, metric)) return false;
    }
    if (requireOnlyCostRange && costRangeRule) {
      if (!cardInPureCoinRange(card, costRangeRule.minCoins, costRangeRule.maxCoins)) {
        return false;
      }
    }
    return true;
  });

  if (allowedPool.length < slotsNeeded) {
    conflicts.push(
      `Only ${allowedPool.length} unlocked card${allowedPool.length === 1 ? '' : 's'} remain after applying Required exclusion/cap/cost-range rules — need ${slotsNeeded} more cards.`,
    );
  }

  // Check Required Cost Range coverage (at least 1 pure-Coin card for each cost in min..max)
  if (
    costRangeRule?.enabled &&
    costRangeRule.priority === 'required' &&
    (costRangeRule.mode === 'cover' || costRangeRule.mode === 'coverAndOnly')
  ) {
    const uncoveredCosts: number[] = [];
    const impossibleCosts: number[] = [];
    for (let c = costRangeRule.minCoins; c <= costRangeRule.maxCoins; c++) {
      if (lockedCards.some((card) => cardMatchesPureCoinCost(card, c))) continue;
      uncoveredCosts.push(c);
      if (!allowedPool.some((card) => cardMatchesPureCoinCost(card, c))) {
        impossibleCosts.push(c);
      }
    }
    if (impossibleCosts.length > 0) {
      conflicts.push(
        `Required rule "${formatCostRangeLabel(costRangeRule)}" cannot be met: no eligible pure-Coin card costs ${impossibleCosts.join(', ')} Coin(s) in your active Expansion Set (after bans & caps).`,
      );
    }
    if (uncoveredCosts.length > slotsNeeded) {
      conflicts.push(
        `Required rule "${formatCostRangeLabel(costRangeRule)}" needs ${uncoveredCosts.length} uncovered costs (${uncoveredCosts.join(', ')}), but only ${slotsNeeded} unlocked slot${slotsNeeded === 1 ? '' : 's'} remain.`,
      );
    }
  }

  // Check contradictions between atLeast and atMost/none on the same metric
  const minByMetric = new Map<BalanceMetric, number>();
  const maxByMetric = new Map<BalanceMetric, number>();
  for (const rule of requiredRules) {
    if (rule.metric === 'reactionIfAttack') continue;
    if (rule.comparator === 'atLeast') {
      minByMetric.set(rule.metric, Math.max(minByMetric.get(rule.metric) ?? 0, rule.count));
    } else if (rule.comparator === 'atMost') {
      maxByMetric.set(rule.metric, Math.min(maxByMetric.get(rule.metric) ?? kingdomSize, rule.count));
    } else if (rule.comparator === 'none') {
      maxByMetric.set(rule.metric, 0);
    }
  }

  for (const [metric, minVal] of minByMetric.entries()) {
    const maxVal = maxByMetric.get(metric);
    if (maxVal !== undefined && minVal > maxVal) {
      conflicts.push(
        `Conflicting Required rules for ${METRIC_LABELS[metric]}: cannot require at least ${minVal} and at most ${maxVal}.`,
      );
    }
  }

  // Check each Required atLeast rule has enough matching cards in allowedPool + lockedCards
  for (const rule of requiredRules) {
    if (rule.metric === 'reactionIfAttack') continue;
    if (rule.comparator !== 'atLeast') continue;

    const lockedMatches = countMetric(lockedCards, rule.metric);
    const needed = Math.max(0, rule.count - lockedMatches);
    if (needed > slotsNeeded) {
      conflicts.push(
        `Required rule "${formatRuleDescription(rule)}" needs ${needed} more card${needed === 1 ? '' : 's'}, but only ${slotsNeeded} unlocked slot${slotsNeeded === 1 ? '' : 's'} remain.`,
      );
      continue;
    }

    const poolMatches = countMetric(allowedPool, rule.metric);
    if (poolMatches < needed) {
      conflicts.push(
        `Required rule "${formatRuleDescription(rule)}" needs ${needed} more matching card${needed === 1 ? '' : 's'}, but only ${poolMatches} eligible card${poolMatches === 1 ? '' : 's'} exist in your active Expansion Set (after bans & caps).`,
      );
    }
  }

  // Check Reaction-if-Attack rule when Attacks are guaranteed (either locked or Required >= 1)
  const reactionRule = requiredRules.find((r) => r.metric === 'reactionIfAttack');
  if (reactionRule) {
    const lockedAttacks = countMetric(lockedCards, 'attack');
    const requiredMinAttacks = minByMetric.get('attack') ?? 0;
    const attacksGuaranteed = lockedAttacks > 0 || requiredMinAttacks > 0;
    const lockedReactions = countMetric(lockedCards, 'reactionIfAttack');
    const neededReactions = Math.max(1, reactionRule.count) - lockedReactions;

    if (attacksGuaranteed && neededReactions > 0) {
      const poolReactions = countMetric(allowedPool, 'reactionIfAttack');
      if (poolReactions < neededReactions) {
        conflicts.push(
          `Required rule "Include Reaction when Attacks exist" cannot be met: Attacks are required/locked, but only ${poolReactions} eligible Reaction card${poolReactions === 1 ? '' : 's'} exist in your active Expansion Set.`,
        );
      } else if (neededReactions > slotsNeeded) {
        conflicts.push(
          `Required rule "Include Reaction when Attacks exist" needs ${neededReactions} slot${neededReactions === 1 ? '' : 's'}, but only ${slotsNeeded} unlocked slot${slotsNeeded === 1 ? '' : 's'} remain.`,
        );
      }
    }
  }

  // Check non-overlapping capacity: total unique cards that match at least one required atLeast metric
  const atLeastRules = requiredRules.filter((r) => r.comparator === 'atLeast' && r.metric !== 'reactionIfAttack');
  if (atLeastRules.length > 1) {
    const sumNeeded = atLeastRules.reduce(
      (acc, r) => acc + Math.max(0, r.count - countMetric(lockedCards, r.metric)),
      0,
    );
    // Check if there are enough distinct cards or overlapping cards — specifically if NO card overlaps,
    // verify the union of matching cards has at least the max single requirement (already checked)
    // and check if sumNeeded > slotsNeeded when no card matches >= 2 of these metrics.
    if (sumNeeded > slotsNeeded) {
      const metrics = atLeastRules.map((r) => r.metric);
      const hasMultiTagCard = allowedPool.some(
        (card) => metrics.filter((m) => cardMatchesMetric(card, m)).length >= 2,
      );
      if (!hasMultiTagCard) {
        conflicts.push(
          `Required minimum rules together require ${sumNeeded} slots with no overlapping multi-tag cards available, but only ${slotsNeeded} unlocked slots remain.`,
        );
      }
    }
  }

  return { ok: conflicts.length === 0, conflicts };
}
