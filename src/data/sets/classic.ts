import type { ExpansionId, KingdomCard } from '../../types/dominion';
import { defineCard } from '../expansions';

const B_BOTH: ExpansionId[] = ['base-1e', 'base-2e'];
const B_1E: ExpansionId[] = ['base-1e'];
const B_2E: ExpansionId[] = ['base-2e'];

const I_BOTH: ExpansionId[] = ['intrigue-1e', 'intrigue-2e'];
const I_1E: ExpansionId[] = ['intrigue-1e'];
const I_2E: ExpansionId[] = ['intrigue-2e'];

const S_BOTH: ExpansionId[] = ['seaside-1e', 'seaside-2e'];
const S_1E: ExpansionId[] = ['seaside-1e'];
const S_2E: ExpansionId[] = ['seaside-2e'];

export const BASE_CARDS: KingdomCard[] = [
  // Shared Base 1E + 2E (19)
  defineCard({ name: 'Cellar', expansions: B_BOTH, expansionLabel: 'Base', cost: 2, types: ['Action'], text: '+1 Action. Discard any number of cards, then draw that many.', tags: ['sifter'] }),
  defineCard({ name: 'Chapel', expansions: B_BOTH, expansionLabel: 'Base', cost: 2, types: ['Action'], text: 'Trash up to 4 cards from your hand.', tags: ['trashing'] }),
  defineCard({ name: 'Moat', expansions: B_BOTH, expansionLabel: 'Base', cost: 2, types: ['Action', 'Reaction'], text: '+2 Cards. Reveal to be unaffected by an Attack.', tags: ['draw', 'reaction'] }),
  defineCard({ name: 'Village', expansions: B_BOTH, expansionLabel: 'Base', cost: 3, types: ['Action'], text: '+1 Card, +2 Actions.', tags: ['village'] }),
  defineCard({ name: 'Workshop', expansions: B_BOTH, expansionLabel: 'Base', cost: 3, types: ['Action'], text: 'Gain a card costing up to 4 Coins.', tags: ['gainer'] }),
  defineCard({ name: 'Bureaucrat', expansions: B_BOTH, expansionLabel: 'Base', cost: 4, types: ['Action', 'Attack'], text: 'Gain a Silver onto your deck. Others topdeck a Victory card.', tags: ['attack', 'gainer'] }),
  defineCard({ name: 'Gardens', expansions: B_BOTH, expansionLabel: 'Base', cost: 4, types: ['Victory'], text: 'Worth 1 VP per 10 cards you have (round down).', tags: ['altVP'] }),
  defineCard({ name: 'Militia', expansions: B_BOTH, expansionLabel: 'Base', cost: 4, types: ['Action', 'Attack'], text: '+2 Coins. Each other player discards down to 3 cards in hand.', tags: ['attack'] }),
  defineCard({ name: 'Moneylender', expansions: B_BOTH, expansionLabel: 'Base', cost: 4, types: ['Action'], text: 'You may trash a Copper from your hand for +3 Coins.', tags: ['trashing'] }),
  defineCard({ name: 'Remodel', expansions: B_BOTH, expansionLabel: 'Base', cost: 4, types: ['Action'], text: 'Trash a card from your hand. Gain a card costing up to 2 Coins more.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Smithy', expansions: B_BOTH, expansionLabel: 'Base', cost: 4, types: ['Action'], text: '+3 Cards.', tags: ['draw'] }),
  defineCard({ name: 'Throne Room', expansions: B_BOTH, expansionLabel: 'Base', cost: 4, types: ['Action'], text: 'You may play an Action card from your hand twice.', tags: [] }),
  defineCard({ name: 'Council Room', expansions: B_BOTH, expansionLabel: 'Base', cost: 5, types: ['Action'], text: '+4 Cards, +1 Buy. Each other player draws a card.', tags: ['draw', 'plusBuy'] }),
  defineCard({ name: 'Festival', expansions: B_BOTH, expansionLabel: 'Base', cost: 5, types: ['Action'], text: '+2 Actions, +1 Buy, +2 Coins.', tags: ['village', 'plusBuy'] }),
  defineCard({ name: 'Laboratory', expansions: B_BOTH, expansionLabel: 'Base', cost: 5, types: ['Action'], text: '+2 Cards, +1 Action.', tags: ['draw'] }),
  defineCard({ name: 'Library', expansions: B_BOTH, expansionLabel: 'Base', cost: 5, types: ['Action'], text: 'Draw until you have 7 cards in hand, skipping any Actions you choose.', tags: ['draw'] }),
  defineCard({ name: 'Market', expansions: B_BOTH, expansionLabel: 'Base', cost: 5, types: ['Action'], text: '+1 Card, +1 Action, +1 Buy, +1 Coin.', tags: ['plusBuy'] }),
  defineCard({ name: 'Mine', expansions: B_BOTH, expansionLabel: 'Base', cost: 5, types: ['Action'], text: 'Trash a Treasure from your hand; gain a Treasure costing up to 3 Coins more to hand.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Witch', expansions: B_BOTH, expansionLabel: 'Base', cost: 5, types: ['Action', 'Attack'], text: '+2 Cards. Each other player gains a Curse.', tags: ['draw', 'attack', 'curser'] }),
  // Base 1E only (6)
  defineCard({ name: 'Chancellor', expansions: B_1E, expansionLabel: 'Base', cost: 3, types: ['Action'], text: '+2 Coins. You may immediately put your deck into your discard pile.', tags: [] }),
  defineCard({ name: 'Woodcutter', expansions: B_1E, expansionLabel: 'Base', cost: 3, types: ['Action'], text: '+1 Buy, +2 Coins.', tags: ['plusBuy'] }),
  defineCard({ name: 'Feast', expansions: B_1E, expansionLabel: 'Base', cost: 4, types: ['Action'], text: 'Trash this card. Gain a card costing up to 5 Coins.', tags: ['gainer'] }),
  defineCard({ name: 'Spy', expansions: B_1E, expansionLabel: 'Base', cost: 4, types: ['Action', 'Attack'], text: '+1 Card, +1 Action. Reveal top card of each deck and discard or put back.', tags: ['attack'] }),
  defineCard({ name: 'Thief', expansions: B_1E, expansionLabel: 'Base', cost: 4, types: ['Action', 'Attack'], text: 'Others reveal top 2 cards; trash a Treasure and optionally gain it.', tags: ['attack'] }),
  defineCard({ name: 'Adventurer', expansions: B_1E, expansionLabel: 'Base', cost: 6, types: ['Action'], text: 'Reveal cards from your deck until 2 Treasures are revealed; put them in hand.', tags: ['draw'] }),
  // Base 2E only (7)
  defineCard({ name: 'Harbinger', expansions: B_2E, expansionLabel: 'Base', cost: 3, types: ['Action'], text: '+1 Card, +1 Action. You may topdeck a card from your discard pile.', tags: [] }),
  defineCard({ name: 'Merchant', expansions: B_2E, expansionLabel: 'Base', cost: 3, types: ['Action'], text: '+1 Card, +1 Action. First time you play a Silver this turn, +1 Coin.', tags: [] }),
  defineCard({ name: 'Vassal', expansions: B_2E, expansionLabel: 'Base', cost: 3, types: ['Action'], text: '+2 Coins. Discard top card of your deck; if it is an Action, you may play it.', tags: [] }),
  defineCard({ name: 'Poacher', expansions: B_2E, expansionLabel: 'Base', cost: 4, types: ['Action'], text: '+1 Card, +1 Action, +1 Coin. Discard a card per empty Supply pile.', tags: [] }),
  defineCard({ name: 'Bandit', expansions: B_2E, expansionLabel: 'Base', cost: 5, types: ['Action', 'Attack'], text: 'Gain a Gold. Others reveal top 2 cards and trash a non-Copper Treasure.', tags: ['attack', 'gainer'] }),
  defineCard({ name: 'Sentry', expansions: B_2E, expansionLabel: 'Base', cost: 5, types: ['Action'], text: '+1 Card, +1 Action. Look at top 2 cards: trash, discard, or topdeck any.', tags: ['trashing'] }),
  defineCard({ name: 'Artisan', expansions: B_2E, expansionLabel: 'Base', cost: 6, types: ['Action'], text: 'Gain a card costing up to 5 Coins to your hand. Topdeck a card from hand.', tags: ['gainer'] }),
];

export const INTRIGUE_CARDS: KingdomCard[] = [
  // Shared Intrigue 1E + 2E (19)
  defineCard({ name: 'Courtyard', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 2, types: ['Action'], text: '+3 Cards. Put a card from your hand onto your deck.', tags: ['draw'] }),
  defineCard({ name: 'Pawn', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 2, types: ['Action'], text: 'Choose two: +1 Card; +1 Action; +1 Buy; +1 Coin.', tags: ['plusBuy'] }),
  defineCard({ name: 'Masquerade', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 3, types: ['Action'], text: '+2 Cards. Pass a card left, then you may trash a card from your hand.', tags: ['draw', 'trashing'] }),
  defineCard({ name: 'Shanty Town', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 3, types: ['Action'], text: '+2 Actions. Reveal hand; if you have no Actions in hand, +2 Cards.', tags: ['village', 'draw'] }),
  defineCard({ name: 'Steward', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 3, types: ['Action'], text: 'Choose one: +2 Cards; or +2 Coins; or trash 2 cards from your hand.', tags: ['draw', 'trashing'] }),
  defineCard({ name: 'Swindler', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 3, types: ['Action', 'Attack'], text: '+2 Coins. Others trash their top card and gain a card of equal cost you choose.', tags: ['attack'] }),
  defineCard({ name: 'Wishing Well', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 3, types: ['Action'], text: '+1 Card, +1 Action. Name a card; reveal top card and put in hand if matched.', tags: [] }),
  defineCard({ name: 'Baron', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 4, types: ['Action'], text: '+1 Buy. Discard an Estate for +4 Coins, otherwise gain an Estate.', tags: ['plusBuy', 'gainer'] }),
  defineCard({ name: 'Bridge', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 4, types: ['Action'], text: '+1 Buy, +1 Coin. Cards cost 1 Coin less this turn (min 0 Coins).', tags: ['plusBuy'] }),
  defineCard({ name: 'Conspirator', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 4, types: ['Action'], text: '+2 Coins. If you played 3+ Actions this turn, +1 Card and +1 Action.', tags: [] }),
  defineCard({ name: 'Ironworks', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 4, types: ['Action'], text: 'Gain a card up to 4 Coins; bonus +Action/+Coin/+Card by its types.', tags: ['gainer'] }),
  defineCard({ name: 'Mining Village', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 4, types: ['Action'], text: '+1 Card, +2 Actions. You may trash this for +2 Coins.', tags: ['village'] }),
  defineCard({ name: 'Duke', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 5, types: ['Victory'], text: 'Worth 1 VP per Duchy you have.', tags: ['altVP'] }),
  defineCard({ name: 'Minion', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 5, types: ['Action', 'Attack'], text: '+1 Action. Choose +2 Coins, or discard hand for +4 Cards (others with 5+ discard to 4).', tags: ['attack', 'draw'] }),
  defineCard({ name: 'Torturer', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 5, types: ['Action', 'Attack'], text: '+3 Cards. Others discard 2 cards or gain a Curse to hand.', tags: ['draw', 'attack', 'curser'] }),
  defineCard({ name: 'Trading Post', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 5, types: ['Action'], text: 'Trash 2 cards from your hand. If you did, gain a Silver to hand.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Upgrade', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 5, types: ['Action'], text: '+1 Card, +1 Action. Trash a card from hand; gain one costing exactly 1 Coin more.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Harem', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 6, types: ['Treasure', 'Victory'], text: '2 Coins and 2 VP.', tags: ['altVP'] }),
  defineCard({ name: 'Nobles', expansions: I_BOTH, expansionLabel: 'Intrigue', cost: 6, types: ['Action', 'Victory'], text: '2 VP. Choose one: +3 Cards; or +2 Actions.', tags: ['village', 'draw', 'altVP'] }),
  // Intrigue 1E only (6)
  defineCard({ name: 'Secret Chamber', expansions: I_1E, expansionLabel: 'Intrigue', cost: 2, types: ['Action', 'Reaction'], text: 'Discard cards for +1 Coin each. On Attack, draw 2 and topdeck 2.', tags: ['reaction'] }),
  defineCard({ name: 'Great Hall', expansions: I_1E, expansionLabel: 'Intrigue', cost: 3, types: ['Action', 'Victory'], text: '+1 Card, +1 Action. 1 VP.', tags: ['altVP'] }),
  defineCard({ name: 'Coppersmith', expansions: I_1E, expansionLabel: 'Intrigue', cost: 4, types: ['Action'], text: 'Copper produces an extra 1 Coin this turn.', tags: [] }),
  defineCard({ name: 'Scout', expansions: I_1E, expansionLabel: 'Intrigue', cost: 4, types: ['Action'], text: '+1 Action. Reveal top 4 cards; Victory to hand, rest back on deck.', tags: [] }),
  defineCard({ name: 'Saboteur', expansions: I_1E, expansionLabel: 'Intrigue', cost: 5, types: ['Action', 'Attack'], text: 'Others reveal until a 3+ Coins card, trash it, may gain a card costing 2 Coins less.', tags: ['attack'] }),
  defineCard({ name: 'Tribute', expansions: I_1E, expansionLabel: 'Intrigue', cost: 5, types: ['Action'], text: 'Left player reveals top 2 cards; gain bonuses by distinct card types.', tags: ['village', 'draw'] }),
  // Intrigue 2E only (7)
  defineCard({ name: 'Lurker', expansions: I_2E, expansionLabel: 'Intrigue', cost: 2, types: ['Action'], text: '+1 Action. Trash an Action from Supply, or gain an Action from the trash.', tags: ['gainer'] }),
  defineCard({ name: 'Diplomat', expansions: I_2E, expansionLabel: 'Intrigue', cost: 4, types: ['Action', 'Reaction'], text: '+2 Cards; if 5 or fewer in hand, +2 Actions. On Attack with 5+ cards, draw 2 discard 3.', tags: ['draw', 'village', 'reaction'] }),
  defineCard({ name: 'Mill', expansions: I_2E, expansionLabel: 'Intrigue', cost: 4, types: ['Action', 'Victory'], text: '+1 Card, +1 Action. May discard 2 cards for +2 Coins. 1 VP.', tags: ['altVP'] }),
  defineCard({ name: 'Secret Passage', expansions: I_2E, expansionLabel: 'Intrigue', cost: 4, types: ['Action'], text: '+2 Cards, +1 Action. Insert a card from hand anywhere in your deck.', tags: ['draw'] }),
  defineCard({ name: 'Courtier', expansions: I_2E, expansionLabel: 'Intrigue', cost: 5, types: ['Action'], text: 'Reveal a card; choose 1 per type: +1 Action, +1 Buy, +3 Coins, or gain Gold.', tags: ['plusBuy', 'gainer'] }),
  defineCard({ name: 'Patrol', expansions: I_2E, expansionLabel: 'Intrigue', cost: 5, types: ['Action'], text: '+3 Cards. Reveal top 4 cards; Victory/Curses to hand, rest back on deck.', tags: ['draw'] }),
  defineCard({ name: 'Replace', expansions: I_2E, expansionLabel: 'Intrigue', cost: 5, types: ['Action', 'Attack'], text: 'Trash a card; gain one up to 2 Coins more (topdeck Actions/Treasures; Victory gives others a Curse).', tags: ['trashing', 'attack', 'curser', 'gainer'] }),
];

export const SEASIDE_CARDS: KingdomCard[] = [
  // Shared Seaside 1E + 2E (18)
  defineCard({ name: 'Haven', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 2, types: ['Action', 'Duration'], text: '+1 Card, +1 Action. Set aside a card from hand for next turn.', tags: [] }),
  defineCard({ name: 'Lighthouse', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 2, types: ['Action', 'Duration'], text: '+1 Action, +1 Coin now and next turn. While in play, unaffected by Attacks.', tags: ['reaction'] }),
  defineCard({ name: 'Native Village', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 2, types: ['Action'], text: '+2 Actions. Set aside top card on Native Village mat, or take all mat cards.', tags: ['village'], setup: [{ kind: 'mat', name: 'Native Village Mat' }] }),
  defineCard({ name: 'Fishing Village', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 3, types: ['Action', 'Duration'], text: '+2 Actions, +1 Coin. Next turn: +1 Action, +1 Coin.', tags: ['village'] }),
  defineCard({ name: 'Lookout', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 3, types: ['Action'], text: '+1 Action. Look at top 3 cards: trash 1, discard 1, topdeck 1.', tags: ['trashing'] }),
  defineCard({ name: 'Smugglers', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 3, types: ['Action'], text: 'Gain a copy of a card costing up to 6 Coins that the player to your right gained last turn.', tags: ['gainer'] }),
  defineCard({ name: 'Warehouse', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 3, types: ['Action'], text: '+3 Cards, +1 Action. Discard 3 cards.', tags: ['sifter'] }),
  defineCard({ name: 'Caravan', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 4, types: ['Action', 'Duration'], text: '+1 Card, +1 Action. Next turn: +1 Card.', tags: ['draw'] }),
  defineCard({ name: 'Cutpurse', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 4, types: ['Action', 'Attack'], text: '+2 Coins. Each other player discards a Copper (or reveals hand).', tags: ['attack'] }),
  defineCard({ name: 'Island', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 4, types: ['Action', 'Victory'], text: '2 VP. Set aside this and another card from hand on your Island mat.', tags: ['altVP'], setup: [{ kind: 'mat', name: 'Island Mat' }] }),
  defineCard({ name: 'Salvager', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 4, types: ['Action'], text: '+1 Buy. Trash a card from hand for +Coins equal to its cost.', tags: ['trashing', 'plusBuy'] }),
  defineCard({ name: 'Treasure Map', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 4, types: ['Action'], text: 'Trash this and another Treasure Map from hand to gain 4 Golds onto your deck.', tags: ['gainer'] }),
  defineCard({ name: 'Bazaar', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 5, types: ['Action'], text: '+1 Card, +2 Actions, +1 Coin.', tags: ['village'] }),
  defineCard({ name: 'Merchant Ship', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 5, types: ['Action', 'Duration'], text: '+2 Coins now and +2 Coins at the start of your next turn.', tags: [] }),
  defineCard({ name: 'Outpost', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 5, types: ['Action', 'Duration'], text: 'Draw only 3 cards this Clean-up and take an extra turn.', tags: [] }),
  defineCard({ name: 'Tactician', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 5, types: ['Action', 'Duration'], text: 'Discard hand; next turn +5 Cards, +1 Action, +1 Buy.', tags: ['draw', 'plusBuy'] }),
  defineCard({ name: 'Treasury', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 5, types: ['Action'], text: '+1 Card, +1 Action, +1 Coin. May topdeck if you did not buy a Victory card.', tags: [] }),
  defineCard({ name: 'Wharf', expansions: S_BOTH, expansionLabel: 'Seaside', cost: 5, types: ['Action', 'Duration'], text: '+2 Cards, +1 Buy now and at the start of your next turn.', tags: ['draw', 'plusBuy'] }),
  // Seaside 1E only (8)
  defineCard({ name: 'Embargo', expansions: S_1E, expansionLabel: 'Seaside', cost: 2, types: ['Action'], text: '+2 Coins. Trash this; add an Embargo token to a Supply pile (buyers gain Curse).', tags: ['curser'], setup: [{ kind: 'token', name: 'Embargo Tokens' }] }),
  defineCard({ name: 'Pearl Diver', expansions: S_1E, expansionLabel: 'Seaside', cost: 2, types: ['Action'], text: '+1 Card, +1 Action. Look at bottom card of deck; may put it on top.', tags: [] }),
  defineCard({ name: 'Ambassador', expansions: S_1E, expansionLabel: 'Seaside', cost: 3, types: ['Action', 'Attack'], text: 'Return up to 2 copies of a card from hand to Supply; others gain a copy.', tags: ['trashing', 'attack'] }),
  defineCard({ name: 'Navigator', expansions: S_1E, expansionLabel: 'Seaside', cost: 4, types: ['Action'], text: '+2 Coins. Look at top 5 cards; discard all or put back in any order.', tags: [] }),
  defineCard({ name: 'Pirate Ship', expansions: S_1E, expansionLabel: 'Seaside', cost: 4, types: ['Action', 'Attack'], text: 'Attack others\' Treasures to add Coin tokens to mat, or take +1 Coin per token.', tags: ['attack'], setup: [{ kind: 'mat', name: 'Pirate Ship Mat' }, { kind: 'token', name: 'Coin Tokens' }] }),
  defineCard({ name: 'Sea Hag', expansions: S_1E, expansionLabel: 'Seaside', cost: 4, types: ['Action', 'Attack'], text: 'Each other player discards their top card and gains a Curse onto their deck.', tags: ['attack', 'curser'] }),
  defineCard({ name: 'Explorer', expansions: S_1E, expansionLabel: 'Seaside', cost: 5, types: ['Action'], text: 'Reveal a Province to gain a Gold to hand; otherwise gain a Silver to hand.', tags: ['gainer'] }),
  defineCard({ name: 'Ghost Ship', expansions: S_1E, expansionLabel: 'Seaside', cost: 5, types: ['Action', 'Attack'], text: '+2 Cards. Others with 4+ cards topdeck down to 3.', tags: ['draw', 'attack'] }),
  // Seaside 2E only (9)
  defineCard({ name: 'Astrolabe', expansions: S_2E, expansionLabel: 'Seaside', cost: 3, types: ['Treasure', 'Duration'], text: '+1 Coin, +1 Buy now and at the start of your next turn.', tags: ['plusBuy'] }),
  defineCard({ name: 'Monkey', expansions: S_2E, expansionLabel: 'Seaside', cost: 3, types: ['Action', 'Duration'], text: 'Draw a card whenever right neighbor gains one. Next turn: +1 Card.', tags: ['draw'] }),
  defineCard({ name: 'Sea Chart', expansions: S_2E, expansionLabel: 'Seaside', cost: 3, types: ['Action'], text: '+1 Card, +1 Action. Reveal top card; take it if you have a copy in play.', tags: [] }),
  defineCard({ name: 'Blockade', expansions: S_2E, expansionLabel: 'Seaside', cost: 4, types: ['Action', 'Duration', 'Attack'], text: 'Gain a card up to 4 Coins set aside for next turn; others gaining copies gain a Curse.', tags: ['attack', 'curser', 'gainer'] }),
  defineCard({ name: 'Sailor', expansions: S_2E, expansionLabel: 'Seaside', cost: 4, types: ['Action', 'Duration'], text: '+1 Action; may play a gained Duration. Next turn: +2 Coins and may trash a card.', tags: ['trashing'] }),
  defineCard({ name: 'Tide Pools', expansions: S_2E, expansionLabel: 'Seaside', cost: 4, types: ['Action', 'Duration'], text: '+3 Cards, +1 Action. At start of next turn, discard 2 cards.', tags: ['draw'] }),
  defineCard({ name: 'Corsair', expansions: S_2E, expansionLabel: 'Seaside', cost: 5, types: ['Action', 'Duration', 'Attack'], text: '+2 Coins. Until next turn, others\' first Silver/Gold played is trashed. Next turn: +1 Card.', tags: ['attack'] }),
  defineCard({ name: 'Pirate', expansions: S_2E, expansionLabel: 'Seaside', cost: 5, types: ['Action', 'Duration', 'Reaction'], text: 'Next turn gain a Treasure up to 6 Coins to hand. Play when any player gains a Treasure.', tags: ['reaction', 'gainer'] }),
  defineCard({ name: 'Sea Witch', expansions: S_2E, expansionLabel: 'Seaside', cost: 5, types: ['Action', 'Duration', 'Attack'], text: '+2 Cards. Others gain a Curse. Next turn: +2 Cards, then discard 2.', tags: ['draw', 'attack', 'curser'] }),
];

export const ALCHEMY_CARDS: KingdomCard[] = [
  defineCard({ name: 'Herbalist', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: 2, types: ['Action'], text: '+1 Buy, +1 Coin. In Clean-up, may topdeck a Treasure you have in play.', tags: ['plusBuy'] }),
  defineCard({ name: 'Transmute', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: { coins: 0, potions: 1 }, types: ['Action'], text: 'Trash a card: Action→Duchy, Treasure→Transmute, Victory→Gold.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Vineyard', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: { coins: 0, potions: 1 }, types: ['Victory'], text: 'Worth 1 VP per 3 Action cards you have (round down).', tags: ['altVP'] }),
  defineCard({ name: 'Apothecary', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: { coins: 2, potions: 1 }, types: ['Action'], text: '+1 Card, +1 Action. Reveal top 4: Coppers/Potions to hand, rest back on deck.', tags: ['draw'] }),
  defineCard({ name: 'Scrying Pool', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: { coins: 2, potions: 1 }, types: ['Action', 'Attack'], text: '+1 Action. Spy top card of each deck, then reveal until a non-Action into hand.', tags: ['draw', 'attack'] }),
  defineCard({ name: 'University', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: { coins: 2, potions: 1 }, types: ['Action'], text: '+2 Actions. You may gain an Action card costing up to 5 Coins.', tags: ['village', 'gainer'] }),
  defineCard({ name: 'Alchemist', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: { coins: 3, potions: 1 }, types: ['Action'], text: '+2 Cards, +1 Action. May topdeck this if you have a Potion in play.', tags: ['draw'] }),
  defineCard({ name: 'Familiar', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: { coins: 3, potions: 1 }, types: ['Action', 'Attack'], text: '+1 Card, +1 Action. Each other player gains a Curse.', tags: ['attack', 'curser'] }),
  defineCard({ name: 'Philosopher\'s Stone', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: { coins: 3, potions: 1 }, types: ['Treasure'], text: 'Worth 1 Coin per 5 cards in your deck and discard pile (round down).', tags: [] }),
  defineCard({ name: 'Golem', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: { coins: 4, potions: 1 }, types: ['Action'], text: 'Reveal from deck until 2 non-Golem Actions; play them in either order.', tags: ['village'] }),
  defineCard({ name: 'Apprentice', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: 5, types: ['Action'], text: '+1 Action. Trash a card from hand; +1 Card per Coin (+2 if Potion in cost).', tags: ['trashing', 'draw'] }),
  defineCard({ name: 'Possession', expansions: ['alchemy'], expansionLabel: 'Alchemy', cost: { coins: 6, potions: 1 }, types: ['Action'], text: 'Take an extra turn controlling left player\'s hand; you receive cards they gain.', tags: [] }),
];
