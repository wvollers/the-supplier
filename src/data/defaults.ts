import type { BalanceRule, CostRangeRule, ExpansionSetPreset, HouseRulesPreset } from '../types/dominion';
import { EXPANSIONS } from './expansions';

export function createDefaultCostRangeRule(overrides?: Partial<CostRangeRule>): CostRangeRule {
  return {
    enabled: false,
    mode: 'cover',
    minCoins: 2,
    maxCoins: 5,
    priority: 'preferred',
    ...(overrides ?? {}),
  };
}

export function createDefaultBalanceRules(overrides?: Partial<Record<BalanceRule['metric'], Partial<BalanceRule>>>): BalanceRule[] {
  const base: BalanceRule[] = [
    { id: 'rule-village', metric: 'village', enabled: true, comparator: 'atLeast', count: 1, priority: 'preferred' },
    { id: 'rule-trashing', metric: 'trashing', enabled: true, comparator: 'atLeast', count: 1, priority: 'preferred' },
    { id: 'rule-plusBuy', metric: 'plusBuy', enabled: true, comparator: 'atLeast', count: 1, priority: 'preferred' },
    { id: 'rule-draw', metric: 'draw', enabled: true, comparator: 'atLeast', count: 1, priority: 'preferred' },
    { id: 'rule-attack', metric: 'attack', enabled: false, comparator: 'atMost', count: 2, priority: 'preferred' },
    { id: 'rule-reactionIfAttack', metric: 'reactionIfAttack', enabled: true, comparator: 'whenPresent', count: 1, priority: 'preferred' },
  ];

  if (!overrides) return base;
  return base.map((rule) => ({
    ...rule,
    ...(overrides[rule.metric] ?? {}),
  }));
}

export const DEFAULT_EXPANSION_SETS: ExpansionSetPreset[] = [
  {
    id: 'exp-all-modern-2e',
    name: 'All Official Sets (2nd Ed.)',
    enabledExpansions: EXPANSIONS.filter((e) => e.defaultInModern2E).map((e) => e.id),
    enabledPromos: [],
  },
  {
    id: 'exp-base-only',
    name: 'Base Game Only (2nd Ed.)',
    enabledExpansions: ['base-2e'],
    enabledPromos: [],
  },
];

export const DEFAULT_HOUSE_RULES: HouseRulesPreset[] = [
  {
    id: 'rules-balanced',
    name: 'Balanced Default',
    balanceRules: createDefaultBalanceRules(),
    costRangeRule: createDefaultCostRangeRule(),
    bannedCardIds: [],
    colonyRule: 'official',
    sheltersRule: 'official',
    landscapeSettings: { mode: 'official', count: 2 },
  },
  {
    id: 'rules-colony-table',
    name: 'Always Colony & Balanced',
    balanceRules: createDefaultBalanceRules({
      village: { priority: 'required' },
      trashing: { priority: 'required' },
    }),
    costRangeRule: createDefaultCostRangeRule(),
    bannedCardIds: [],
    colonyRule: 'always',
    sheltersRule: 'official',
    landscapeSettings: { mode: 'official', count: 2 },
  },
  {
    id: 'rules-no-attacks',
    name: 'Friendly (No Attacks)',
    balanceRules: createDefaultBalanceRules({
      attack: { enabled: true, comparator: 'none', count: 0, priority: 'required' },
      reactionIfAttack: { enabled: false },
    }),
    costRangeRule: createDefaultCostRangeRule(),
    bannedCardIds: [],
    colonyRule: 'official',
    sheltersRule: 'official',
    landscapeSettings: { mode: 'official', count: 2 },
  },
];
