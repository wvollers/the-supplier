import type {
  CardCost,
  ExpansionId,
  ExpansionSetPreset,
  KingdomCard,
  LandscapeCard,
} from '../types/dominion';
import { EXPANSIONS, EXPANSION_BY_ID, NOCTURNE_BOONS } from './expansions';
import { ALCHEMY_CARDS, BASE_CARDS, INTRIGUE_CARDS, SEASIDE_CARDS } from './sets/classic';
import {
  CORNUCOPIA_CARDS,
  DARK_AGES_CARDS,
  GUILDS_CARDS,
  HINTERLANDS_CARDS,
  PROSPERITY_CARDS,
} from './sets/midEra';
import {
  ADVENTURES_CARDS,
  ADVENTURES_LANDSCAPES,
  EMPIRES_CARDS,
  EMPIRES_LANDSCAPES,
  NOCTURNE_CARDS,
} from './sets/modernA';
import {
  ALLIES_CARDS,
  ALLIES_LANDSCAPES,
  MENAGERIE_CARDS,
  MENAGERIE_LANDSCAPES,
  RENAISSANCE_CARDS,
  RENAISSANCE_LANDSCAPES,
} from './sets/modernB';
import {
  PLUNDER_CARDS,
  PLUNDER_LANDSCAPES,
  PROMO_CARDS,
  PROMO_LANDSCAPES,
  RISING_SUN_CARDS,
  RISING_SUN_LANDSCAPES,
} from './sets/latest';

export { EXPANSIONS, EXPANSION_BY_ID, NOCTURNE_BOONS };

export const ALL_CARDS: KingdomCard[] = [
  ...BASE_CARDS,
  ...INTRIGUE_CARDS,
  ...SEASIDE_CARDS,
  ...ALCHEMY_CARDS,
  ...PROSPERITY_CARDS,
  ...CORNUCOPIA_CARDS,
  ...HINTERLANDS_CARDS,
  ...DARK_AGES_CARDS,
  ...GUILDS_CARDS,
  ...ADVENTURES_CARDS,
  ...EMPIRES_CARDS,
  ...NOCTURNE_CARDS,
  ...RENAISSANCE_CARDS,
  ...MENAGERIE_CARDS,
  ...ALLIES_CARDS,
  ...PLUNDER_CARDS,
  ...RISING_SUN_CARDS,
  ...PROMO_CARDS,
];

export const ALL_LANDSCAPES: LandscapeCard[] = [
  ...ADVENTURES_LANDSCAPES,
  ...EMPIRES_LANDSCAPES,
  ...RENAISSANCE_LANDSCAPES,
  ...MENAGERIE_LANDSCAPES,
  ...ALLIES_LANDSCAPES,
  ...PLUNDER_LANDSCAPES,
  ...RISING_SUN_LANDSCAPES,
  ...PROMO_LANDSCAPES,
];

export const ALL_PROMO_CARDS: KingdomCard[] = PROMO_CARDS;
export const ALL_PROMO_LANDSCAPES: LandscapeCard[] = PROMO_LANDSCAPES;

export const CARD_BY_ID: Record<string, KingdomCard> = Object.fromEntries(
  ALL_CARDS.map((card) => [card.id, card]),
);

export const LANDSCAPE_BY_ID: Record<string, LandscapeCard> = Object.fromEntries(
  ALL_LANDSCAPES.map((item) => [item.id, item]),
);

/**
 * Returns all unique Kingdom cards available for a given ExpansionSetPreset.
 * Cards shared between 1st and 2nd Edition appear only once even when both editions are enabled.
 */
export function getEligibleCardsForExpansionSet(preset: ExpansionSetPreset): KingdomCard[] {
  const enabledSet = new Set<ExpansionId>(preset.enabledExpansions);
  const enabledPromoSet = new Set<string>(preset.enabledPromos);

  return ALL_CARDS.filter((card) => {
    if (card.expansions.includes('promo')) {
      return enabledPromoSet.has(card.id) || enabledSet.has('promo');
    }
    return card.expansions.some((exp) => enabledSet.has(exp));
  });
}

/**
 * Returns all Landscapes available for a given ExpansionSetPreset.
 */
export function getEligibleLandscapesForExpansionSet(preset: ExpansionSetPreset): LandscapeCard[] {
  const enabledSet = new Set<ExpansionId>(preset.enabledExpansions);
  const enabledPromoSet = new Set<string>(preset.enabledPromos);

  return ALL_LANDSCAPES.filter((landscape) => {
    if (landscape.expansion === 'promo') {
      return enabledPromoSet.has(landscape.id) || enabledSet.has('promo');
    }
    return enabledSet.has(landscape.expansion);
  });
}

export function formatCost(cost?: CardCost): string {
  if (!cost) return '—';
  const parts: string[] = [];
  if (cost.coins > 0 || (!cost.potions && !cost.debt)) {
    const suffix = `${cost.overpay ? '+' : ''}${cost.asterisk ? '*' : ''}`;
    const unit = cost.coins === 1 && !cost.overpay ? 'Coin' : 'Coins';
    parts.push(`${cost.coins}${suffix} ${unit}`);
  }
  if (cost.potions && cost.potions > 0) {
    parts.push(cost.potions === 1 ? '1 Potion' : `${cost.potions} Potions`);
  }
  if (cost.debt && cost.debt > 0) {
    parts.push(`${cost.debt} Debt`);
  }
  return parts.join(' + ');
}

export function getCostSortValue(cost: CardCost): number {
  return cost.coins * 100 + (cost.potions ?? 0) * 150 + (cost.debt ?? 0) * 10;
}
