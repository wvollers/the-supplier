import type {
  CardCost,
  CardType,
  ExpansionId,
  ExpansionMeta,
  KingdomCard,
  LandscapeCard,
  LandscapeType,
  LinkedSelectionKind,
  MechanicTag,
  SetupDependency,
} from '../types/dominion';

export const EXPANSIONS: ExpansionMeta[] = [
  { id: 'base-1e', name: 'Dominion (1st Ed.)', shortName: 'Base 1E', group: 'Base', edition: '1E', releaseOrder: 1, defaultInModern2E: false },
  { id: 'base-2e', name: 'Dominion (2nd Ed.)', shortName: 'Base 2E', group: 'Base', edition: '2E', releaseOrder: 2, defaultInModern2E: true },
  { id: 'intrigue-1e', name: 'Intrigue (1st Ed.)', shortName: 'Intrigue 1E', group: 'Intrigue', edition: '1E', releaseOrder: 3, defaultInModern2E: false },
  { id: 'intrigue-2e', name: 'Intrigue (2nd Ed.)', shortName: 'Intrigue 2E', group: 'Intrigue', edition: '2E', releaseOrder: 4, defaultInModern2E: true },
  { id: 'seaside-1e', name: 'Seaside (1st Ed.)', shortName: 'Seaside 1E', group: 'Seaside', edition: '1E', releaseOrder: 5, defaultInModern2E: false },
  { id: 'seaside-2e', name: 'Seaside (2nd Ed.)', shortName: 'Seaside 2E', group: 'Seaside', edition: '2E', releaseOrder: 6, defaultInModern2E: true },
  { id: 'alchemy', name: 'Alchemy', shortName: 'Alchemy', group: 'Alchemy', releaseOrder: 7, defaultInModern2E: true },
  { id: 'prosperity-1e', name: 'Prosperity (1st Ed.)', shortName: 'Prosperity 1E', group: 'Prosperity', edition: '1E', releaseOrder: 8, defaultInModern2E: false },
  { id: 'prosperity-2e', name: 'Prosperity (2nd Ed.)', shortName: 'Prosperity 2E', group: 'Prosperity', edition: '2E', releaseOrder: 9, defaultInModern2E: true },
  { id: 'cornucopia-1e', name: 'Cornucopia (1st Ed.)', shortName: 'Cornucopia 1E', group: 'Cornucopia', edition: '1E', releaseOrder: 10, defaultInModern2E: false },
  { id: 'cornucopia-2e', name: 'Cornucopia (2nd Ed.)', shortName: 'Cornucopia 2E', group: 'Cornucopia', edition: '2E', releaseOrder: 11, defaultInModern2E: true },
  { id: 'hinterlands-1e', name: 'Hinterlands (1st Ed.)', shortName: 'Hinterlands 1E', group: 'Hinterlands', edition: '1E', releaseOrder: 12, defaultInModern2E: false },
  { id: 'hinterlands-2e', name: 'Hinterlands (2nd Ed.)', shortName: 'Hinterlands 2E', group: 'Hinterlands', edition: '2E', releaseOrder: 13, defaultInModern2E: true },
  { id: 'dark-ages', name: 'Dark Ages', shortName: 'Dark Ages', group: 'Dark Ages', releaseOrder: 14, defaultInModern2E: true },
  { id: 'guilds-1e', name: 'Guilds (1st Ed.)', shortName: 'Guilds 1E', group: 'Guilds', edition: '1E', releaseOrder: 15, defaultInModern2E: false },
  { id: 'guilds-2e', name: 'Guilds (2nd Ed.)', shortName: 'Guilds 2E', group: 'Guilds', edition: '2E', releaseOrder: 16, defaultInModern2E: true },
  { id: 'adventures', name: 'Adventures', shortName: 'Adventures', group: 'Adventures', releaseOrder: 17, hasLandscapes: true, defaultInModern2E: true },
  { id: 'empires', name: 'Empires', shortName: 'Empires', group: 'Empires', releaseOrder: 18, hasLandscapes: true, defaultInModern2E: true },
  { id: 'nocturne', name: 'Nocturne', shortName: 'Nocturne', group: 'Nocturne', releaseOrder: 19, defaultInModern2E: true },
  { id: 'renaissance', name: 'Renaissance', shortName: 'Renaissance', group: 'Renaissance', releaseOrder: 20, hasLandscapes: true, defaultInModern2E: true },
  { id: 'menagerie', name: 'Menagerie', shortName: 'Menagerie', group: 'Menagerie', releaseOrder: 21, hasLandscapes: true, defaultInModern2E: true },
  { id: 'allies', name: 'Allies', shortName: 'Allies', group: 'Allies', releaseOrder: 22, hasLandscapes: true, defaultInModern2E: true },
  { id: 'plunder', name: 'Plunder', shortName: 'Plunder', group: 'Plunder', releaseOrder: 23, hasLandscapes: true, defaultInModern2E: true },
  { id: 'rising-sun', name: 'Rising Sun', shortName: 'Rising Sun', group: 'Rising Sun', releaseOrder: 24, hasLandscapes: true, defaultInModern2E: true },
  { id: 'promo', name: 'Promo Cards', shortName: 'Promo', group: 'Promo', releaseOrder: 25, hasLandscapes: true, defaultInModern2E: false },
];

export const EXPANSION_BY_ID: Record<ExpansionId, ExpansionMeta> = Object.fromEntries(
  EXPANSIONS.map((e) => [e.id, e]),
) as Record<ExpansionId, ExpansionMeta>;

/** The 12 official Boons from Nocturne (used for Druid setup). */
export const NOCTURNE_BOONS: string[] = [
  'The Earth\'s Gift',
  'The Field\'s Gift',
  'The Flame\'s Gift',
  'The Forest\'s Gift',
  'The Moon\'s Gift',
  'The Mountain\'s Gift',
  'The River\'s Gift',
  'The Sea\'s Gift',
  'The Sky\'s Gift',
  'The Sun\'s Gift',
  'The Swamp\'s Gift',
  'The Wind\'s Gift',
];

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

interface CardSpec {
  id?: string;
  name: string;
  expansions: ExpansionId[];
  expansionLabel: string;
  cost: number | CardCost;
  types: CardType[];
  text: string;
  tags?: MechanicTag[];
  setup?: SetupDependency[];
  linkedSelection?: LinkedSelectionKind;
  isSplitPile?: boolean;
  splitCards?: string[];
}

export function defineCard(spec: CardSpec): KingdomCard {
  const cost: CardCost = typeof spec.cost === 'number' ? { coins: spec.cost } : spec.cost;
  const tagSet = new Set<MechanicTag>(spec.tags ?? []);
  if (spec.types.includes('Attack')) tagSet.add('attack');
  if (spec.types.includes('Reaction')) tagSet.add('reaction');

  const setup: SetupDependency[] = [...(spec.setup ?? [])];
  if ((cost.potions ?? 0) > 0 && !setup.some((s) => s.name === 'Potion')) {
    setup.push({ kind: 'supply-pile', name: 'Potion', detail: 'Add Potion pile to Supply' });
  }
  if ((cost.debt ?? 0) > 0 && !setup.some((s) => s.name === 'Debt Tokens')) {
    setup.push({ kind: 'token', name: 'Debt Tokens' });
  }
  if (spec.types.includes('Reserve') && !setup.some((s) => s.name === 'Tavern Mat')) {
    setup.push({ kind: 'mat', name: 'Tavern Mat' });
  }
  if (spec.types.includes('Looter') && !setup.some((s) => s.name === 'Ruins')) {
    setup.push({ kind: 'supply-pile', name: 'Ruins', detail: 'Add Ruins pile to Supply' });
  }
  if (spec.types.includes('Fate') && spec.linkedSelection !== 'druid-boons' && !setup.some((s) => s.name === 'Boons Deck')) {
    setup.push({ kind: 'deck', name: 'Boons Deck', detail: 'Shuffle the Boons deck' });
  }
  if (spec.types.includes('Doom') && !setup.some((s) => s.name === 'Hexes Deck')) {
    setup.push({ kind: 'deck', name: 'Hexes Deck', detail: 'Shuffle Hexes deck + States (Deluded/Envious, Miserable)' });
  }
  if (spec.types.includes('Liaison') && !setup.some((s) => s.name === 'Favor Tokens & Mat')) {
    setup.push({ kind: 'mat', name: 'Favor Tokens & Mat', detail: 'Each player starts with 1 Favor' });
  }
  if (spec.types.includes('Omen') && !setup.some((s) => s.name === 'Sun Tokens')) {
    setup.push({ kind: 'token', name: 'Sun Tokens', detail: 'Place Sun tokens on the active Prophecy' });
  }

  return {
    id: spec.id ?? slugify(spec.name),
    name: spec.name,
    expansions: spec.expansions,
    expansionLabel: spec.expansionLabel,
    cost,
    types: spec.types,
    text: spec.text,
    tags: Array.from(tagSet),
    setup: setup.length > 0 ? setup : undefined,
    linkedSelection: spec.linkedSelection,
    isSplitPile: spec.isSplitPile,
    splitCards: spec.splitCards,
  };
}

interface LandscapeSpec {
  id?: string;
  name: string;
  expansion: ExpansionId;
  expansionLabel: string;
  landscapeType: LandscapeType;
  cost?: number | CardCost;
  text: string;
  setup?: SetupDependency[];
  linkedSelection?: LinkedSelectionKind;
}

export function defineLandscape(spec: LandscapeSpec): LandscapeCard {
  const cost: CardCost | undefined =
    spec.cost === undefined
      ? undefined
      : typeof spec.cost === 'number'
        ? { coins: spec.cost }
        : spec.cost;

  const setup: SetupDependency[] = [...(spec.setup ?? [])];
  if ((cost?.debt ?? 0) > 0 && !setup.some((s) => s.name === 'Debt Tokens')) {
    setup.push({ kind: 'token', name: 'Debt Tokens' });
  }
  if (spec.landscapeType === 'Project' && !setup.some((s) => s.name === 'Player Cube Tokens')) {
    setup.push({ kind: 'token', name: 'Player Cube Tokens', detail: '2 wood cubes per player for Projects' });
  }

  return {
    id: spec.id ?? `${slugify(spec.landscapeType)}-${slugify(spec.name)}`,
    name: spec.name,
    expansion: spec.expansion,
    expansionLabel: spec.expansionLabel,
    landscapeType: spec.landscapeType,
    cost,
    text: spec.text,
    setup: setup.length > 0 ? setup : undefined,
    linkedSelection: spec.linkedSelection ?? (spec.landscapeType === 'Trait' ? 'trait-target' : undefined),
  };
}
