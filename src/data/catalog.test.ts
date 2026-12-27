import { describe, expect, it } from 'vitest';
import {
  ALL_CARDS,
  ALL_LANDSCAPES,
  CARD_BY_ID,
  EXPANSIONS,
  NOCTURNE_BOONS,
  formatCost,
  getCostSortValue,
  getEligibleCardsForExpansionSet,
  getEligibleLandscapesForExpansionSet,
} from './catalog';
import { DEFAULT_EXPANSION_SETS, DEFAULT_HOUSE_RULES } from './defaults';
import type { ExpansionId, ExpansionSetPreset } from '../types/dominion';

function countCardsInExpansion(expId: ExpansionId): number {
  return ALL_CARDS.filter((c) => c.expansions.includes(expId)).length;
}

function countLandscapesInExpansion(expId: ExpansionId): number {
  return ALL_LANDSCAPES.filter((l) => l.expansion === expId).length;
}

describe('Dominion Official Card & Landscape Catalog Integrity', () => {
  it('has unique IDs for all cards and all landscapes', () => {
    const cardIds = new Set(ALL_CARDS.map((c) => c.id));
    expect(cardIds.size).toBe(ALL_CARDS.length);

    const landscapeIds = new Set(ALL_LANDSCAPES.map((l) => l.id));
    expect(landscapeIds.size).toBe(ALL_LANDSCAPES.length);
  });

  it('has non-empty names, descriptions, types, and valid expansion references on every card', () => {
    const validExpIds = new Set(EXPANSIONS.map((e) => e.id));
    for (const card of ALL_CARDS) {
      expect(card.name.trim().length).toBeGreaterThan(0);
      expect(card.text.trim().length).toBeGreaterThan(0);
      expect(card.types.length).toBeGreaterThan(0);
      expect(card.expansions.length).toBeGreaterThan(0);
      for (const exp of card.expansions) {
        expect(validExpIds.has(exp)).toBe(true);
      }
      expect(card.cost.coins).toBeGreaterThanOrEqual(0);
      expect(card.text).not.toContain('$');
      for (const dep of card.setup ?? []) {
        expect(dep.name).not.toContain('$');
        expect(dep.detail ?? '').not.toContain('$');
      }
    }
    for (const landscape of ALL_LANDSCAPES) {
      expect(landscape.text).not.toContain('$');
      for (const dep of landscape.setup ?? []) {
        expect(dep.name).not.toContain('$');
        expect(dep.detail ?? '').not.toContain('$');
      }
    }
  });

  it('matches official Kingdom pile counts for every expansion and edition', () => {
    expect(countCardsInExpansion('base-1e')).toBe(25);
    expect(countCardsInExpansion('base-2e')).toBe(26);
    expect(countCardsInExpansion('intrigue-1e')).toBe(25);
    expect(countCardsInExpansion('intrigue-2e')).toBe(26);
    expect(countCardsInExpansion('seaside-1e')).toBe(26);
    expect(countCardsInExpansion('seaside-2e')).toBe(27);
    expect(countCardsInExpansion('alchemy')).toBe(12);
    expect(countCardsInExpansion('prosperity-1e')).toBe(25);
    expect(countCardsInExpansion('prosperity-2e')).toBe(25);
    expect(countCardsInExpansion('cornucopia-1e')).toBe(13);
    expect(countCardsInExpansion('cornucopia-2e')).toBe(13);
    expect(countCardsInExpansion('hinterlands-1e')).toBe(26);
    expect(countCardsInExpansion('hinterlands-2e')).toBe(26);
    expect(countCardsInExpansion('dark-ages')).toBe(35);
    expect(countCardsInExpansion('guilds-1e')).toBe(13);
    expect(countCardsInExpansion('guilds-2e')).toBe(13);
    expect(countCardsInExpansion('adventures')).toBe(30);
    expect(countCardsInExpansion('empires')).toBe(24);
    expect(countCardsInExpansion('nocturne')).toBe(33);
    expect(countCardsInExpansion('renaissance')).toBe(25);
    expect(countCardsInExpansion('menagerie')).toBe(30);
    expect(countCardsInExpansion('allies')).toBe(31);
    expect(countCardsInExpansion('plunder')).toBe(40);
    expect(countCardsInExpansion('rising-sun')).toBe(25);
    expect(countCardsInExpansion('promo')).toBe(11);
  });

  it('matches official Landscape counts for every expansion with Landscapes', () => {
    expect(countLandscapesInExpansion('adventures')).toBe(20);
    expect(countLandscapesInExpansion('empires')).toBe(34); // 13 Events + 21 Landmarks
    expect(countLandscapesInExpansion('renaissance')).toBe(20); // 20 Projects
    expect(countLandscapesInExpansion('menagerie')).toBe(40); // 20 Events + 20 Ways
    expect(countLandscapesInExpansion('allies')).toBe(23); // 23 Allies
    expect(countLandscapesInExpansion('plunder')).toBe(30); // 15 Events + 15 Traits
    expect(countLandscapesInExpansion('rising-sun')).toBe(25); // 10 Events + 15 Prophecies
    expect(countLandscapesInExpansion('promo')).toBe(1); // Summon
  });

  it('deduplicates shared cards when both 1st and 2nd Editions are enabled', () => {
    const bothBase: ExpansionSetPreset = {
      id: 'test-both-base',
      name: 'Base 1E + 2E',
      enabledExpansions: ['base-1e', 'base-2e'],
      enabledPromos: [],
    };
    const pool = getEligibleCardsForExpansionSet(bothBase);
    // 19 shared + 6 1E-only + 7 2E-only = 32 unique cards
    expect(pool.length).toBe(32);
    expect(pool.filter((c) => c.name === 'Village').length).toBe(1);
    expect(pool.some((c) => c.name === 'Woodcutter')).toBe(true);
    expect(pool.some((c) => c.name === 'Artisan')).toBe(true);
  });

  it('correctly wires special linked selections, Heirlooms, and auto-derived setup dependencies', () => {
    expect(CARD_BY_ID['young-witch']?.linkedSelection).toBe('bane');
    expect(CARD_BY_ID['ferryman']?.linkedSelection).toBe('ferryman');
    expect(CARD_BY_ID['riverboat']?.linkedSelection).toBe('riverboat');
    expect(CARD_BY_ID['druid']?.linkedSelection).toBe('druid-boons');
    expect(NOCTURNE_BOONS.length).toBe(12);

    const mouse = ALL_LANDSCAPES.find((l) => l.name === 'Way of the Mouse');
    expect(mouse?.linkedSelection).toBe('mouse');

    const obelisk = ALL_LANDSCAPES.find((l) => l.name === 'Obelisk');
    expect(obelisk?.linkedSelection).toBe('obelisk-target');

    const army = ALL_LANDSCAPES.find((l) => l.name === 'Approaching Army');
    expect(army?.linkedSelection).toBe('approaching-army');

    // Verify all 7 Nocturne Heirlooms are attached to the exact right cards
    const heirloomOwners: Record<string, string> = {
      pixie: 'Goat',
      tracker: 'Pouch',
      fool: 'Lucky Coin',
      'secret-cave': 'Magic Lamp',
      cemetery: 'Haunted Mirror',
      shepherd: 'Pasture',
      pooka: 'Cursed Gold',
    };
    for (const [cardId, heirloom] of Object.entries(heirloomOwners)) {
      const card = CARD_BY_ID[cardId];
      expect(card).toBeDefined();
      expect(card.setup?.some((s) => s.kind === 'heirloom' && s.name === heirloom)).toBe(true);
    }

    // Verify auto-derived dependencies (Potion, Debt, Tavern Mat, Ruins, Liaison Favor, Omen Sun)
    expect(CARD_BY_ID['alchemist'].setup?.some((s) => s.name === 'Potion')).toBe(true);
    expect(CARD_BY_ID['engineer'].setup?.some((s) => s.name === 'Debt Tokens')).toBe(true);
    expect(CARD_BY_ID['ratcatcher'].setup?.some((s) => s.name === 'Tavern Mat')).toBe(true);
    expect(CARD_BY_ID['marauder'].setup?.some((s) => s.name === 'Ruins')).toBe(true);
    expect(CARD_BY_ID['bauble'].setup?.some((s) => s.name === 'Favor Tokens & Mat')).toBe(true);
    expect(CARD_BY_ID['tea-house'].setup?.some((s) => s.name === 'Sun Tokens')).toBe(true);
  });

  it('supports individual promo selection and formats costs cleanly', () => {
    const withPromos: ExpansionSetPreset = {
      id: 'test-promos',
      name: 'Base + 2 Promos',
      enabledExpansions: ['base-2e'],
      enabledPromos: ['governor', 'event-summon'],
    };
    const cards = getEligibleCardsForExpansionSet(withPromos);
    const landscapes = getEligibleLandscapesForExpansionSet(withPromos);
    expect(cards.some((c) => c.id === 'governor')).toBe(true);
    expect(cards.some((c) => c.id === 'stash')).toBe(false);
    expect(landscapes.some((l) => l.id === 'event-summon')).toBe(true);

    expect(formatCost({ coins: 4 })).toBe('4 Coins');
    expect(formatCost({ coins: 1 })).toBe('1 Coin');
    expect(formatCost({ coins: 3, potions: 1 })).toBe('3 Coins + 1 Potion');
    expect(formatCost({ coins: 0, debt: 8 })).toBe('8 Debt');
    expect(formatCost({ coins: 4, debt: 3 })).toBe('4 Coins + 3 Debt');
    expect(formatCost({ coins: 2, overpay: true })).toBe('2+ Coins');

    // Cost sorting: Coin value primary, Potion/Debt break ties only
    expect(getCostSortValue(CARD_BY_ID['cellar'].cost)).toBeLessThan(
      getCostSortValue(CARD_BY_ID['apothecary'].cost),
    );
    expect(getCostSortValue(CARD_BY_ID['apothecary'].cost)).toBeLessThan(
      getCostSortValue(CARD_BY_ID['lookout'].cost),
    );
  });

  it('ships valid default presets with Official Rules as default Colony/Shelters setting', () => {
    expect(DEFAULT_EXPANSION_SETS.length).toBeGreaterThanOrEqual(2);
    expect(DEFAULT_HOUSE_RULES[0].colonyRule).toBe('official');
    expect(DEFAULT_HOUSE_RULES[0].sheltersRule).toBe('official');
  });
});
