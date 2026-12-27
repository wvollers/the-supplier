export type ExpansionId =
  | 'base-1e'
  | 'base-2e'
  | 'intrigue-1e'
  | 'intrigue-2e'
  | 'seaside-1e'
  | 'seaside-2e'
  | 'alchemy'
  | 'prosperity-1e'
  | 'prosperity-2e'
  | 'cornucopia-1e'
  | 'cornucopia-2e'
  | 'hinterlands-1e'
  | 'hinterlands-2e'
  | 'dark-ages'
  | 'guilds-1e'
  | 'guilds-2e'
  | 'adventures'
  | 'empires'
  | 'nocturne'
  | 'renaissance'
  | 'menagerie'
  | 'allies'
  | 'plunder'
  | 'rising-sun'
  | 'promo';

export interface ExpansionMeta {
  id: ExpansionId;
  name: string;
  shortName: string;
  group: string;
  edition?: '1E' | '2E';
  releaseOrder: number;
  hasLandscapes?: boolean;
  defaultInModern2E: boolean;
}

export type CardType =
  | 'Action'
  | 'Treasure'
  | 'Victory'
  | 'Reaction'
  | 'Duration'
  | 'Night'
  | 'Reserve'
  | 'Attack'
  | 'Liaison'
  | 'Omen'
  | 'Command'
  | 'Doom'
  | 'Fate'
  | 'Gathering'
  | 'Heirloom'
  | 'Looter'
  | 'Traveller'
  | 'Shadow'
  | 'Castle'
  | 'Knight'
  | 'Augur'
  | 'Clash'
  | 'Fort'
  | 'Odyssey'
  | 'Townsfolk'
  | 'Wizard';

export type LandscapeType =
  | 'Event'
  | 'Landmark'
  | 'Project'
  | 'Way'
  | 'Trait'
  | 'Ally'
  | 'Prophecy';

export type MechanicTag =
  | 'village'
  | 'trashing'
  | 'plusBuy'
  | 'draw'
  | 'attack'
  | 'reaction'
  | 'curser'
  | 'altVP'
  | 'gainer'
  | 'sifter';

export interface CardCost {
  coins: number;
  potions?: number;
  debt?: number;
  overpay?: boolean;
  asterisk?: boolean;
}

export type SetupItemKind =
  | 'heirloom'
  | 'non-supply'
  | 'supply-pile'
  | 'mat'
  | 'token'
  | 'deck'
  | 'artifact'
  | 'starting-rule';

export interface SetupDependency {
  kind: SetupItemKind;
  name: string;
  detail?: string;
}

export type LinkedSelectionKind =
  | 'bane'
  | 'mouse'
  | 'ferryman'
  | 'riverboat'
  | 'druid-boons'
  | 'obelisk-target'
  | 'trait-target'
  | 'approaching-army';

export interface KingdomCard {
  id: string;
  name: string;
  /** Every edition/expansion box this card appears in (prevents 1E/2E duplication). */
  expansions: ExpansionId[];
  /** Human-readable group name for sorting/display (e.g., "Base", "Seaside"). */
  expansionLabel: string;
  cost: CardCost;
  types: CardType[];
  text: string;
  tags: MechanicTag[];
  setup?: SetupDependency[];
  linkedSelection?: LinkedSelectionKind;
  isSplitPile?: boolean;
  splitCards?: string[];
}

export interface LandscapeCard {
  id: string;
  name: string;
  expansion: ExpansionId;
  expansionLabel: string;
  landscapeType: LandscapeType;
  cost?: CardCost;
  text: string;
  setup?: SetupDependency[];
  linkedSelection?: LinkedSelectionKind;
}

export interface ExpansionSetPreset {
  id: string;
  name: string;
  enabledExpansions: ExpansionId[];
  /** Individual Promo card/landscape IDs enabled in this expansion set. */
  enabledPromos: string[];
}

export type RulePriority = 'required' | 'preferred';

export type BalanceMetric =
  | 'village'
  | 'trashing'
  | 'plusBuy'
  | 'draw'
  | 'attack'
  | 'reactionIfAttack';

export type BalanceComparator = 'atLeast' | 'atMost' | 'none' | 'whenPresent';

export interface BalanceRule {
  id: string;
  metric: BalanceMetric;
  enabled: boolean;
  comparator: BalanceComparator;
  count: number;
  priority: RulePriority;
}

export type TriStateSetupRule = 'official' | 'always' | 'never';

export interface LandscapeSettings {
  /** 'official' picks 0-2 random non-Ally/non-Prophecy landscapes; 'fixed' picks exact count. */
  mode: 'official' | 'fixed';
  count: 0 | 1 | 2;
}

export type CostRangeMode = 'cover' | 'only' | 'coverAndOnly';

export interface CostRangeRule {
  enabled: boolean;
  mode: CostRangeMode;
  minCoins: number;
  maxCoins: number;
  priority: RulePriority;
}

export interface HouseRulesPreset {
  id: string;
  name: string;
  balanceRules: BalanceRule[];
  costRangeRule?: CostRangeRule;
  bannedCardIds: string[];
  colonyRule: TriStateSetupRule;
  sheltersRule: TriStateSetupRule;
  landscapeSettings: LandscapeSettings;
}

export interface RuleEvaluationItem {
  ruleId: string;
  metric: BalanceMetric | 'costRange';
  label: string;
  priority: RulePriority;
  satisfied: boolean;
  actualCount: number;
  summary: string;
}

export interface LinkedCardAssignment {
  kind: 'bane' | 'mouse' | 'ferryman' | 'riverboat' | 'approaching-army';
  sourceName: string;
  card: KingdomCard;
  label: string;
}

export interface TraitAssignment {
  trait: LandscapeCard;
  targetCardId: string;
  targetCardName: string;
}

export interface SetupChecklistItem {
  kind: SetupItemKind;
  name: string;
  detail?: string;
  sources: string[];
}

export interface GeneratedKingdom {
  cards: KingdomCard[];
  landscapes: LandscapeCard[];
  ally?: LandscapeCard;
  prophecy?: LandscapeCard;
  linkedCards: LinkedCardAssignment[];
  traitAssignments: TraitAssignment[];
  obeliskTargetCardId?: string;
  obeliskTargetCardName?: string;
  druidBoons?: string[];
  useColony: boolean;
  useShelters: boolean;
  colonyNote?: string;
  sheltersNote?: string;
  setupChecklist: SetupChecklistItem[];
  ruleEvaluations: RuleEvaluationItem[];
  relaxedSoftRules: string[];
  generatedAt: string;
}

export type KingdomRating = 'good' | 'bad' | 'unrated';

export interface SavedKingdom {
  id: string;
  name: string;
  rating: KingdomRating;
  notes: string;
  savedAt: string;
  expansionSetName: string;
  houseRulesName: string;
  kingdom: GeneratedKingdom;
}

export interface AppBackupPayload {
  version: 1;
  exportedAt: string;
  expansionSets: ExpansionSetPreset[];
  houseRules: HouseRulesPreset[];
  savedKingdoms: SavedKingdom[];
}
