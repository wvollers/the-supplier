import type { ExpansionId, KingdomCard } from '../../types/dominion';
import { defineCard } from '../expansions';

const P_BOTH: ExpansionId[] = ['prosperity-1e', 'prosperity-2e'];
const P_1E: ExpansionId[] = ['prosperity-1e'];
const P_2E: ExpansionId[] = ['prosperity-2e'];

const C_BOTH: ExpansionId[] = ['cornucopia-1e', 'cornucopia-2e'];
const C_1E: ExpansionId[] = ['cornucopia-1e'];
const C_2E: ExpansionId[] = ['cornucopia-2e'];

const H_BOTH: ExpansionId[] = ['hinterlands-1e', 'hinterlands-2e'];
const H_1E: ExpansionId[] = ['hinterlands-1e'];
const H_2E: ExpansionId[] = ['hinterlands-2e'];

const G_BOTH: ExpansionId[] = ['guilds-1e', 'guilds-2e'];
const G_1E: ExpansionId[] = ['guilds-1e'];
const G_2E: ExpansionId[] = ['guilds-2e'];

export const PROSPERITY_CARDS: KingdomCard[] = [
  // Shared Prosperity 1E + 2E (16)
  defineCard({ name: 'Watchtower', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 3, types: ['Action', 'Reaction'], text: 'Draw until 6 cards in hand. Reveal when gaining a card to trash or topdeck it.', tags: ['draw', 'trashing', 'reaction'] }),
  defineCard({ name: 'Bishop', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 4, types: ['Action'], text: '+1 Coin, +1 VP. Trash a card for half its cost in VP; others may trash a card.', tags: ['trashing', 'altVP'], setup: [{ kind: 'token', name: 'VP Tokens' }] }),
  defineCard({ name: 'Monument', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 4, types: ['Action'], text: '+2 Coins, +1 VP.', tags: ['altVP'], setup: [{ kind: 'token', name: 'VP Tokens' }] }),
  defineCard({ name: 'Quarry', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 4, types: ['Treasure'], text: '1 Coin. While in play, Action cards cost 2 Coins less (min 0 Coins).', tags: [] }),
  defineCard({ name: 'Worker\'s Village', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 4, types: ['Action'], text: '+1 Card, +2 Actions, +1 Buy.', tags: ['village', 'plusBuy'] }),
  defineCard({ name: 'City', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 5, types: ['Action'], text: '+1 Card, +2 Actions. Bonus +Card on 1 empty pile, +1 Coin/+1 Buy on 2 empty piles.', tags: ['village', 'plusBuy', 'draw'] }),
  defineCard({ name: 'Mint', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 5, types: ['Action'], text: 'Reveal a Treasure from hand to gain a copy. When bought, trash your Treasures in play.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Rabble', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 5, types: ['Action', 'Attack'], text: '+3 Cards. Others reveal top 3, discard Actions/Treasures, topdeck the rest.', tags: ['draw', 'attack'] }),
  defineCard({ name: 'Vault', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 5, types: ['Action'], text: '+2 Cards. Discard any number for +1 Coin each; others may discard 2 to draw 1.', tags: ['draw'] }),
  defineCard({ name: 'Bank', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 7, types: ['Treasure'], text: 'Worth 1 Coin per Treasure you have in play (including this).', tags: [] }),
  defineCard({ name: 'Expand', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 7, types: ['Action'], text: 'Trash a card from hand; gain a card costing up to 3 Coins more.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Forge', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 7, types: ['Action'], text: 'Trash any number of cards from hand; gain a card costing their exact total.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Grand Market', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 6, types: ['Action'], text: '+1 Card, +1 Action, +1 Buy, +2 Coins. Cannot buy if you have Copper in play.', tags: ['plusBuy'] }),
  defineCard({ name: 'Hoard', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 6, types: ['Treasure'], text: '2 Coins. While in play, when you buy a Victory card, gain a Gold.', tags: ['gainer'] }),
  defineCard({ name: 'King\'s Court', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: 7, types: ['Action'], text: 'You may play an Action card from your hand three times.', tags: [] }),
  defineCard({ name: 'Peddler', expansions: P_BOTH, expansionLabel: 'Prosperity', cost: { coins: 8, asterisk: true }, types: ['Action'], text: '+1 Card, +1 Action, +1 Coin. In your Buy phase, costs 2 Coins less per Action in play.', tags: [] }),
  // Prosperity 1E only (9)
  defineCard({ name: 'Loan', expansions: P_1E, expansionLabel: 'Prosperity', cost: 3, types: ['Treasure'], text: '1 Coin. Reveal from deck until a Treasure; trash or discard it.', tags: ['trashing'] }),
  defineCard({ name: 'Trade Route', expansions: P_1E, expansionLabel: 'Prosperity', cost: 3, types: ['Action'], text: '+1 Buy. Trash a card from hand. +1 Coin per token on the Trade Route mat.', tags: ['trashing', 'plusBuy'], setup: [{ kind: 'mat', name: 'Trade Route Mat' }, { kind: 'token', name: 'Coin Tokens', detail: '1 token per Victory pile' }] }),
  defineCard({ name: 'Talisman', expansions: P_1E, expansionLabel: 'Prosperity', cost: 4, types: ['Treasure'], text: '1 Coin. When you buy a non-Victory card costing up to 4 Coins, gain a copy.', tags: ['gainer'] }),
  defineCard({ name: 'Contraband', expansions: P_1E, expansionLabel: 'Prosperity', cost: 5, types: ['Treasure'], text: '3 Coins, +1 Buy. Left neighbor names a card you cannot buy this turn.', tags: ['plusBuy'] }),
  defineCard({ name: 'Counting House', expansions: P_1E, expansionLabel: 'Prosperity', cost: 5, types: ['Action'], text: 'Put any number of Coppers from your discard pile into your hand.', tags: [] }),
  defineCard({ name: 'Mountebank', expansions: P_1E, expansionLabel: 'Prosperity', cost: 5, types: ['Action', 'Attack'], text: '+2 Coins. Others discard a Curse or gain a Curse and a Copper.', tags: ['attack', 'curser'] }),
  defineCard({ name: 'Royal Seal', expansions: P_1E, expansionLabel: 'Prosperity', cost: 5, types: ['Treasure'], text: '2 Coins. While in play, you may topdeck any card you gain.', tags: [] }),
  defineCard({ name: 'Venture', expansions: P_1E, expansionLabel: 'Prosperity', cost: 5, types: ['Treasure'], text: '1 Coin. Reveal cards until a Treasure; discard others and play that Treasure.', tags: [] }),
  defineCard({ name: 'Goons', expansions: P_1E, expansionLabel: 'Prosperity', cost: 6, types: ['Action', 'Attack'], text: '+1 Buy, +2 Coins. Others discard to 3. While in play, +1 VP per card bought.', tags: ['attack', 'plusBuy', 'altVP'], setup: [{ kind: 'token', name: 'VP Tokens' }] }),
  // Prosperity 2E only (9)
  defineCard({ name: 'Anvil', expansions: P_2E, expansionLabel: 'Prosperity', cost: 3, types: ['Treasure'], text: '1 Coin. You may discard a Treasure to gain a card costing up to 4 Coins.', tags: ['gainer'] }),
  defineCard({ name: 'Clerk', expansions: P_2E, expansionLabel: 'Prosperity', cost: 4, types: ['Action', 'Reaction', 'Attack'], text: '+2 Coins. Others with 5+ cards topdeck 1. Play at start of turn for its effect.', tags: ['attack', 'reaction'] }),
  defineCard({ name: 'Investment', expansions: P_2E, expansionLabel: 'Prosperity', cost: 4, types: ['Treasure'], text: 'Trash a card from hand. Choose +1 Coin, or trash this for +1 VP per unique Treasure in hand.', tags: ['trashing', 'altVP'], setup: [{ kind: 'token', name: 'VP Tokens' }] }),
  defineCard({ name: 'Tiara', expansions: P_2E, expansionLabel: 'Prosperity', cost: 4, types: ['Treasure'], text: '+1 Buy. May topdeck gained cards this turn; may play a Treasure twice.', tags: ['plusBuy'] }),
  defineCard({ name: 'Charlatan', expansions: P_2E, expansionLabel: 'Prosperity', cost: 5, types: ['Action', 'Attack'], text: '+3 Coins. Others gain a Curse. In this game, Curses are also Treasures worth 1 Coin.', tags: ['attack', 'curser'] }),
  defineCard({ name: 'Collection', expansions: P_2E, expansionLabel: 'Prosperity', cost: 5, types: ['Treasure'], text: '2 Coins, +1 Buy. This turn, when you gain an Action card, +1 VP.', tags: ['plusBuy', 'altVP'], setup: [{ kind: 'token', name: 'VP Tokens' }] }),
  defineCard({ name: 'Crystal Ball', expansions: P_2E, expansionLabel: 'Prosperity', cost: 5, types: ['Treasure'], text: '1 Coin. Look at top card of deck; may trash, discard, or play it.', tags: ['trashing'] }),
  defineCard({ name: 'Magnate', expansions: P_2E, expansionLabel: 'Prosperity', cost: 5, types: ['Action'], text: 'Reveal your hand. +1 Card per Treasure in your hand.', tags: ['draw'] }),
  defineCard({ name: 'War Chest', expansions: P_2E, expansionLabel: 'Prosperity', cost: 5, types: ['Treasure'], text: 'Left neighbor names a card; gain a different card costing up to 5 Coins.', tags: ['gainer'] }),
];

export const CORNUCOPIA_CARDS: KingdomCard[] = [
  // Shared Cornucopia 1E + 2E (8)
  defineCard({ name: 'Hamlet', expansions: C_BOTH, expansionLabel: 'Cornucopia', cost: 2, types: ['Action'], text: '+1 Card, +1 Action. May discard a card for +1 Action, and another for +1 Buy.', tags: ['village', 'plusBuy'] }),
  defineCard({ name: 'Menagerie', expansions: C_BOTH, expansionLabel: 'Cornucopia', cost: 3, types: ['Action'], text: '+1 Action. Reveal hand; +3 Cards if all uniquely named, else +1 Card.', tags: ['draw'] }),
  defineCard({ name: 'Remake', expansions: C_BOTH, expansionLabel: 'Cornucopia', cost: 4, types: ['Action'], text: 'Do this twice: Trash a card from hand; gain a card costing exactly 1 Coin more.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Young Witch', expansions: C_BOTH, expansionLabel: 'Cornucopia', cost: 4, types: ['Action', 'Attack'], text: '+2 Cards, discard 2. Others gain a Curse unless they reveal the Bane card.', tags: ['sifter', 'attack', 'curser'], linkedSelection: 'bane' }),
  defineCard({ name: 'Horn of Plenty', expansions: C_BOTH, expansionLabel: 'Cornucopia', cost: 5, types: ['Treasure'], text: 'Gain a card costing up to 1 Coin per differently named card in play; trash this if Victory.', tags: ['gainer'] }),
  defineCard({ name: 'Hunting Party', expansions: C_BOTH, expansionLabel: 'Cornucopia', cost: 5, types: ['Action'], text: '+1 Card, +1 Action. Reveal deck until a card not in hand; put it in hand.', tags: ['draw'] }),
  defineCard({ name: 'Jester', expansions: C_BOTH, expansionLabel: 'Cornucopia', cost: 5, types: ['Action', 'Attack'], text: '+2 Coins. Others discard top card (Curse if Victory; else you or they gain a copy).', tags: ['attack', 'curser', 'gainer'] }),
  defineCard({ name: 'Fairgrounds', expansions: C_BOTH, expansionLabel: 'Cornucopia', cost: 6, types: ['Victory'], text: 'Worth 2 VP per 5 differently named cards you have (round down).', tags: ['altVP'] }),
  // Cornucopia 1E only (5)
  defineCard({ name: 'Fortune Teller', expansions: C_1E, expansionLabel: 'Cornucopia', cost: 3, types: ['Action', 'Attack'], text: '+2 Coins. Others reveal until Victory or Curse and put it on top of their deck.', tags: ['attack'] }),
  defineCard({ name: 'Farming Village', expansions: C_1E, expansionLabel: 'Cornucopia', cost: 4, types: ['Action'], text: '+2 Actions. Reveal cards until an Action or Treasure; put it in hand.', tags: ['village'] }),
  defineCard({ name: 'Horse Traders', expansions: C_1E, expansionLabel: 'Cornucopia', cost: 4, types: ['Action', 'Reaction'], text: '+1 Buy, +3 Coins, discard 2. On Attack, set aside for +1 Card next turn.', tags: ['plusBuy', 'reaction'] }),
  defineCard({ name: 'Tournament', expansions: C_1E, expansionLabel: 'Cornucopia', cost: 4, types: ['Action'], text: '+1 Action. Reveal Province to gain a Prize or Duchy; else +1 Card, +1 Coin.', tags: ['gainer'], setup: [{ kind: 'non-supply', name: 'Prizes', detail: 'Bag of Gold, Diadem, Followers, Princess, Trusty Steed' }] }),
  defineCard({ name: 'Harvest', expansions: C_1E, expansionLabel: 'Cornucopia', cost: 5, types: ['Action'], text: 'Reveal top 4 cards and discard them; +1 Coin per differently named card.', tags: [] }),
  // Cornucopia 2E only (5)
  defineCard({ name: 'Shop', expansions: C_2E, expansionLabel: 'Cornucopia', cost: 3, types: ['Action'], text: '+1 Card, +1 Action, +1 Coin. May play an Action from hand you don\'t have a copy of in play.', tags: ['village'] }),
  defineCard({ name: 'Farmhands', expansions: C_2E, expansionLabel: 'Cornucopia', cost: 4, types: ['Action'], text: '+1 Card, +2 Actions. When gained, may set aside an Action/Treasure for next turn.', tags: ['village'] }),
  defineCard({ name: 'Ferryman', expansions: C_2E, expansionLabel: 'Cornucopia', cost: 4, types: ['Action'], text: '+2 Cards, +1 Action, discard 1. When gained, gain a copy of the Ferryman extra pile.', tags: ['sifter', 'gainer'], linkedSelection: 'ferryman' }),
  defineCard({ name: 'Carnival', expansions: C_2E, expansionLabel: 'Cornucopia', cost: 5, types: ['Action'], text: 'Reveal top 4 cards; put differently named ones into hand, discard duplicates.', tags: ['draw'] }),
  defineCard({ name: 'Joust', expansions: C_2E, expansionLabel: 'Cornucopia', cost: 5, types: ['Action'], text: '+1 Card, +1 Action, +1 Coin. May set aside a Province to gain a Reward to hand.', tags: ['gainer'], setup: [{ kind: 'non-supply', name: 'Rewards', detail: 'Coronet, Courser, Demesne, Housecarl, Huge Turnip, Renown' }] }),
];

export const HINTERLANDS_CARDS: KingdomCard[] = [
  // Shared Hinterlands 1E + 2E (17)
  defineCard({ name: 'Crossroads', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 2, types: ['Action'], text: 'Reveal hand; +1 Card per Victory card. First play this turn: +3 Actions.', tags: ['village', 'draw'] }),
  defineCard({ name: 'Fool\'s Gold', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 2, types: ['Treasure', 'Reaction'], text: '1 Coin (or 4 Coins after first Fool\'s Gold). Trash when another buys Province to gain Gold.', tags: ['reaction'] }),
  defineCard({ name: 'Develop', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 3, types: ['Action'], text: 'Trash a card from hand; gain two cards costing +1 Coin and -1 Coin onto deck.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Oasis', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 3, types: ['Action'], text: '+1 Card, +1 Action, +1 Coin. Discard a card.', tags: ['sifter'] }),
  defineCard({ name: 'Scheme', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 3, types: ['Action'], text: '+1 Card, +1 Action. In Clean-up, may topdeck an Action card from play.', tags: [] }),
  defineCard({ name: 'Tunnel', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 3, types: ['Victory', 'Reaction'], text: '2 VP. When discarded outside Clean-up, reveal to gain a Gold.', tags: ['altVP', 'reaction', 'gainer'] }),
  defineCard({ name: 'Jack of All Trades', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 4, types: ['Action'], text: 'Gain Silver, spy own deck, draw to 5, may trash a non-Treasure.', tags: ['draw', 'trashing', 'gainer'] }),
  defineCard({ name: 'Spice Merchant', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 4, types: ['Action'], text: 'May trash a Treasure from hand for (+2 Cards, +1 Action) or (+2 Coins, +1 Buy).', tags: ['trashing', 'draw', 'plusBuy'] }),
  defineCard({ name: 'Trader', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 4, types: ['Action', 'Reaction'], text: 'Trash a card for Silvers equal to cost. Reveal when gaining to gain Silver instead.', tags: ['trashing', 'reaction', 'gainer'] }),
  defineCard({ name: 'Cartographer', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 5, types: ['Action'], text: '+1 Card, +1 Action. Look at top 4 cards; discard any and reorder the rest.', tags: [] }),
  defineCard({ name: 'Haggler', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 5, types: ['Action'], text: '+2 Coins. While in play, when you buy a card, gain a cheaper non-Victory card.', tags: ['gainer'] }),
  defineCard({ name: 'Highway', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 5, types: ['Action'], text: '+1 Card, +1 Action. While in play, cards cost 1 Coin less (min 0 Coins).', tags: [] }),
  defineCard({ name: 'Inn', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 5, types: ['Action'], text: '+2 Cards, +2 Actions, discard 2. On gain, shuffle any Actions from discard into deck.', tags: ['village', 'sifter'] }),
  defineCard({ name: 'Margrave', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 5, types: ['Action', 'Attack'], text: '+3 Cards, +1 Buy. Each other player draws a card then discards down to 3.', tags: ['draw', 'plusBuy', 'attack'] }),
  defineCard({ name: 'Stables', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 5, types: ['Action'], text: 'You may discard a Treasure for +3 Cards and +1 Action.', tags: ['draw'] }),
  defineCard({ name: 'Border Village', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 6, types: ['Action'], text: '+1 Card, +2 Actions. When gained, gain a cheaper card.', tags: ['village', 'gainer'] }),
  defineCard({ name: 'Farmland', expansions: H_BOTH, expansionLabel: 'Hinterlands', cost: 6, types: ['Victory'], text: '2 VP. When bought, trash a card from hand to gain one costing exactly 2 Coins more.', tags: ['trashing', 'altVP', 'gainer'] }),
  // Hinterlands 1E only (9)
  defineCard({ name: 'Duchess', expansions: H_1E, expansionLabel: 'Hinterlands', cost: 2, types: ['Action'], text: '+2 Coins. Everyone looks at top card and may discard it. May gain with Duchy.', tags: [] }),
  defineCard({ name: 'Oracle', expansions: H_1E, expansionLabel: 'Hinterlands', cost: 3, types: ['Action', 'Attack'], text: 'Reveal top 2 of each deck; choose discard or keep. Then +2 Cards.', tags: ['draw', 'attack'] }),
  defineCard({ name: 'Noble Brigand', expansions: H_1E, expansionLabel: 'Hinterlands', cost: 4, types: ['Action', 'Attack'], text: '+1 Coin. Attack top 2 cards for Silver/Gold (also when bought).', tags: ['attack'] }),
  defineCard({ name: 'Nomad Camp', expansions: H_1E, expansionLabel: 'Hinterlands', cost: 4, types: ['Action'], text: '+1 Buy, +2 Coins. When gained, put onto your deck.', tags: ['plusBuy'] }),
  defineCard({ name: 'Silk Road', expansions: H_1E, expansionLabel: 'Hinterlands', cost: 4, types: ['Victory'], text: 'Worth 1 VP per 4 Victory cards you have (round down).', tags: ['altVP'] }),
  defineCard({ name: 'Cache', expansions: H_1E, expansionLabel: 'Hinterlands', cost: 5, types: ['Treasure'], text: '3 Coins. When gained, gain 2 Coppers.', tags: [] }),
  defineCard({ name: 'Embassy', expansions: H_1E, expansionLabel: 'Hinterlands', cost: 5, types: ['Action'], text: '+5 Cards, discard 3. When gained, each other player gains a Silver.', tags: ['draw', 'sifter'] }),
  defineCard({ name: 'Ill-Gotten Gains', expansions: H_1E, expansionLabel: 'Hinterlands', cost: 5, types: ['Treasure'], text: '1 Coin; may gain a Copper to hand. When gained, others gain a Curse.', tags: ['curser'] }),
  defineCard({ name: 'Mandarin', expansions: H_1E, expansionLabel: 'Hinterlands', cost: 5, types: ['Action'], text: '+3 Coins; topdeck a card from hand. On gain, topdeck Treasures in play.', tags: [] }),
  // Hinterlands 2E only (9)
  defineCard({ name: 'Guard Dog', expansions: H_2E, expansionLabel: 'Hinterlands', cost: 3, types: ['Action', 'Reaction'], text: '+2 Cards (and +2 more if 5 or fewer in hand). Play when another plays an Attack.', tags: ['draw', 'reaction'] }),
  defineCard({ name: 'Nomads', expansions: H_2E, expansionLabel: 'Hinterlands', cost: 4, types: ['Action'], text: '+1 Buy, +2 Coins. When gained or trashed, +2 Coins.', tags: ['plusBuy'] }),
  defineCard({ name: 'Trail', expansions: H_2E, expansionLabel: 'Hinterlands', cost: 4, types: ['Action', 'Reaction'], text: '+1 Card, +1 Action. Play when gained, trashed, or discarded outside Clean-up.', tags: ['reaction'] }),
  defineCard({ name: 'Weaver', expansions: H_2E, expansionLabel: 'Hinterlands', cost: 4, types: ['Action', 'Reaction'], text: 'Gain 2 Silvers or a card up to 4 Coins. Play when discarded outside Clean-up.', tags: ['gainer', 'reaction'] }),
  defineCard({ name: 'Berserker', expansions: H_2E, expansionLabel: 'Hinterlands', cost: 5, types: ['Action', 'Attack'], text: 'Gain a cheaper card; others discard to 3. On gain with Action in play, play this.', tags: ['attack', 'gainer'] }),
  defineCard({ name: 'Cauldron', expansions: H_2E, expansionLabel: 'Hinterlands', cost: 5, types: ['Treasure', 'Attack'], text: '2 Coins, +1 Buy. On 3rd Action gained this turn, each other player gains a Curse.', tags: ['plusBuy', 'attack', 'curser'] }),
  defineCard({ name: 'Souk', expansions: H_2E, expansionLabel: 'Hinterlands', cost: 5, types: ['Action'], text: '+1 Buy, +7 Coins minus 1 Coin per card in hand. On gain, trash up to 2 cards.', tags: ['plusBuy', 'trashing'] }),
  defineCard({ name: 'Wheelwright', expansions: H_2E, expansionLabel: 'Hinterlands', cost: 5, types: ['Action'], text: '+1 Card, +1 Action. May discard a card to gain an Action costing up to its cost.', tags: ['gainer'] }),
  defineCard({ name: 'Witch\'s Hut', expansions: H_2E, expansionLabel: 'Hinterlands', cost: 5, types: ['Action', 'Attack'], text: '+4 Cards, discard 2; if both are Actions, others gain a Curse.', tags: ['draw', 'sifter', 'attack', 'curser'] }),
];

export const DARK_AGES_CARDS: KingdomCard[] = [
  defineCard({ name: 'Poor House', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 1, types: ['Action'], text: '+4 Coins, minus 1 Coin per Treasure card in your hand (min 0 Coins).', tags: [] }),
  defineCard({ name: 'Beggar', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 2, types: ['Action', 'Reaction'], text: 'Gain 3 Coppers to hand. On Attack, discard to gain 2 Silvers (one topdecked).', tags: ['reaction', 'gainer'] }),
  defineCard({ name: 'Squire', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 2, types: ['Action'], text: '+1 Coin. Choose +2 Actions, +2 Buys, or gain a Silver. When trashed, gain an Attack.', tags: ['village', 'plusBuy', 'gainer'] }),
  defineCard({ name: 'Vagrant', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 2, types: ['Action'], text: '+1 Card, +1 Action. Reveal top card; Victory/Curse/Ruins/Shelter goes to hand.', tags: [] }),
  defineCard({ name: 'Forager', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 3, types: ['Action'], text: '+1 Action, +1 Buy. Trash a card from hand; +1 Coin per unique Treasure in trash.', tags: ['trashing', 'plusBuy'] }),
  defineCard({ name: 'Hermit', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 3, types: ['Action'], text: 'Trash a non-Treasure from hand/discard; gain a card up to 3 Coins. If no buys, trade for Madman.', tags: ['trashing', 'gainer'], setup: [{ kind: 'non-supply', name: 'Madman' }] }),
  defineCard({ name: 'Market Square', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 3, types: ['Action', 'Reaction'], text: '+1 Card, +1 Action, +1 Buy. Discard when you trash a card to gain a Gold.', tags: ['plusBuy', 'reaction', 'gainer'] }),
  defineCard({ name: 'Sage', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 3, types: ['Action'], text: '+1 Action. Reveal cards until one costing 3+ Coins; put it in hand.', tags: [] }),
  defineCard({ name: 'Storeroom', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 3, types: ['Action'], text: '+1 Buy. Discard cards to draw that many; then discard cards for +1 Coin each.', tags: ['plusBuy', 'sifter'] }),
  defineCard({ name: 'Urchin', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 3, types: ['Action', 'Attack'], text: '+1 Card, +1 Action. Others discard to 4. May trash when playing another Attack for Mercenary.', tags: ['attack', 'trashing'], setup: [{ kind: 'non-supply', name: 'Mercenary' }] }),
  defineCard({ name: 'Armory', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 4, types: ['Action'], text: 'Gain a card costing up to 4 Coins onto your deck.', tags: ['gainer'] }),
  defineCard({ name: 'Death Cart', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 4, types: ['Action', 'Looter'], text: '+5 Coins; trash an Action from hand or trash this. On gain, gain 2 Ruins.', tags: ['trashing'] }),
  defineCard({ name: 'Feodum', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 4, types: ['Victory'], text: 'Worth 1 VP per 3 Silvers you have. When trashed, gain 3 Silvers.', tags: ['altVP'] }),
  defineCard({ name: 'Fortress', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 4, types: ['Action'], text: '+1 Card, +2 Actions. When trashed, put it into your hand.', tags: ['village'] }),
  defineCard({ name: 'Ironmonger', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 4, types: ['Action'], text: '+1 Card, +1 Action. Reveal top card (may discard); bonus by card type.', tags: [] }),
  defineCard({ name: 'Marauder', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 4, types: ['Action', 'Attack', 'Looter'], text: 'Gain a Spoils. Each other player gains a Ruins.', tags: ['attack', 'gainer'], setup: [{ kind: 'non-supply', name: 'Spoils' }] }),
  defineCard({ name: 'Procession', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 4, types: ['Action'], text: 'Play an Action twice, trash it, and gain an Action costing 1 Coin more.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Rats', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 4, types: ['Action'], text: '+1 Card, +1 Action. Gain a Rats. Trash a non-Rats from hand. Draw 1 when trashed.', tags: ['trashing'] }),
  defineCard({ name: 'Scavenger', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 4, types: ['Action'], text: '+2 Coins. May put deck into discard. Topdeck a card from your discard pile.', tags: [] }),
  defineCard({ name: 'Wandering Minstrel', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 4, types: ['Action'], text: '+1 Card, +2 Actions. Reveal top 3; topdeck Actions in any order, discard rest.', tags: ['village'] }),
  defineCard({ name: 'Band of Misfits', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Action', 'Command'], text: 'Play a cheaper non-Command Action card from the Supply, leaving it there.', tags: [] }),
  defineCard({ name: 'Bandit Camp', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Action'], text: '+1 Card, +2 Actions. Gain a Spoils.', tags: ['village', 'gainer'], setup: [{ kind: 'non-supply', name: 'Spoils' }] }),
  defineCard({ name: 'Catacombs', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Action'], text: 'Look at top 3: put in hand, or discard for +3 Cards. When trashed, gain a cheaper card.', tags: ['draw'] }),
  defineCard({ name: 'Count', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Action'], text: 'Choose (discard 2 / topdeck 1 / gain Copper), then (+3 Coins / trash hand / gain Duchy).', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Counterfeit', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Treasure'], text: '1 Coin, +1 Buy. May play a Treasure from hand twice, then trash it.', tags: ['plusBuy', 'trashing'] }),
  defineCard({ name: 'Cultist', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Action', 'Attack', 'Looter'], text: '+2 Cards. Others gain Ruins. May play another Cultist. When trashed, +3 Cards.', tags: ['draw', 'attack'] }),
  defineCard({ name: 'Graverobber', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Action'], text: 'Gain a 3–6 Coins card from trash onto deck; or trash an Action for one up to 3 Coins more.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Junk Dealer', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Action'], text: '+1 Card, +1 Action, +1 Coin. Trash a card from your hand.', tags: ['trashing'] }),
  defineCard({
    name: 'Knights',
    expansions: ['dark-ages'],
    expansionLabel: 'Dark Ages',
    cost: { coins: 5, asterisk: true },
    types: ['Action', 'Attack', 'Knight'],
    text: 'Others reveal top 2 cards, trash one costing 3–6 Coins (if a Knight, trash this too), and discard the rest — plus each Knight has a unique bonus effect.',
    tags: ['attack', 'trashing'],
    isSplitPile: true,
    splitCards: ['Dame Anna', 'Dame Josephine', 'Dame Molly', 'Dame Natalie', 'Dame Sylvia', 'Sir Bailey', 'Sir Destry', 'Sir Martin', 'Sir Michael', 'Sir Vander'],
  }),
  defineCard({ name: 'Mystic', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Action'], text: '+1 Action, +2 Coins. Name a card; reveal top card and put in hand if matched.', tags: [] }),
  defineCard({ name: 'Pillage', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Action', 'Attack'], text: 'Trash this. Others with 5+ cards reveal hand and discard one you pick. Gain 2 Spoils.', tags: ['attack', 'gainer'], setup: [{ kind: 'non-supply', name: 'Spoils' }] }),
  defineCard({ name: 'Rebuild', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Action'], text: '+1 Action. Name a card; reveal until another Victory, trash it, gain Victory up to 3 Coins more.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Rogue', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 5, types: ['Action', 'Attack'], text: '+2 Coins. Gain a 3–6 Coins card from trash; otherwise others reveal top 2 and trash a 3–6 Coins card.', tags: ['attack', 'gainer'] }),
  defineCard({ name: 'Altar', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 6, types: ['Action'], text: 'Trash a card from your hand. Gain a card costing up to 5 Coins.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Hunting Grounds', expansions: ['dark-ages'], expansionLabel: 'Dark Ages', cost: 6, types: ['Action'], text: '+4 Cards. When trashed, gain a Duchy or 3 Estates.', tags: ['draw'] }),
];

export const GUILDS_CARDS: KingdomCard[] = [
  // Shared Guilds 1E + 2E (10)
  defineCard({ name: 'Candlestick Maker', expansions: G_BOTH, expansionLabel: 'Guilds', cost: 2, types: ['Action'], text: '+1 Action, +1 Buy, +1 Coffers.', tags: ['plusBuy'], setup: [{ kind: 'token', name: 'Coffers & Mat', detail: 'Coffers tokens & player mat' }] }),
  defineCard({ name: 'Stonemason', expansions: G_BOTH, expansionLabel: 'Guilds', cost: { coins: 2, overpay: true }, types: ['Action'], text: 'Trash a card for 2 cheaper cards. Overpay to gain 2 Actions of the overpaid cost.', tags: ['trashing', 'gainer'] }),
  defineCard({ name: 'Advisor', expansions: G_BOTH, expansionLabel: 'Guilds', cost: 4, types: ['Action'], text: '+1 Action. Reveal top 3 cards; left neighbor discards 1, you take the rest.', tags: ['draw'] }),
  defineCard({ name: 'Herald', expansions: G_BOTH, expansionLabel: 'Guilds', cost: { coins: 4, overpay: true }, types: ['Action'], text: '+1 Card, +1 Action. Reveal top card; play if Action. Overpay to topdeck from discard.', tags: [] }),
  defineCard({ name: 'Plaza', expansions: G_BOTH, expansionLabel: 'Guilds', cost: 4, types: ['Action'], text: '+1 Card, +2 Actions. May discard a Treasure for +1 Coffers.', tags: ['village'], setup: [{ kind: 'token', name: 'Coffers & Mat', detail: 'Coffers tokens & player mat' }] }),
  defineCard({ name: 'Baker', expansions: G_BOTH, expansionLabel: 'Guilds', cost: 5, types: ['Action'], text: '+1 Card, +1 Action, +1 Coffers. Setup: Each player starts with 1 Coffers.', tags: [], setup: [{ kind: 'token', name: 'Coffers & Mat', detail: 'Coffers tokens & player mat' }, { kind: 'starting-rule', name: 'Baker Starting Coffers', detail: 'Each player starts with 1 Coffers token' }] }),
  defineCard({ name: 'Butcher', expansions: G_BOTH, expansionLabel: 'Guilds', cost: 5, types: ['Action'], text: '+2 Coffers. May trash a card and spend Coffers to gain a card costing up to total.', tags: ['trashing', 'gainer'], setup: [{ kind: 'token', name: 'Coffers & Mat', detail: 'Coffers tokens & player mat' }] }),
  defineCard({ name: 'Journeyman', expansions: G_BOTH, expansionLabel: 'Guilds', cost: 5, types: ['Action'], text: 'Name a card; reveal cards until 3 cards with other names, put them in hand.', tags: ['draw'] }),
  defineCard({ name: 'Merchant Guild', expansions: G_BOTH, expansionLabel: 'Guilds', cost: 5, types: ['Action'], text: '+1 Buy, +1 Coin. While in play, +1 Coffers per card you buy.', tags: ['plusBuy'], setup: [{ kind: 'token', name: 'Coffers & Mat', detail: 'Coffers tokens & player mat' }] }),
  defineCard({ name: 'Soothsayer', expansions: G_BOTH, expansionLabel: 'Guilds', cost: 5, types: ['Action', 'Attack'], text: 'Gain a Gold. Each other player gains a Curse, and if they did, draws a card.', tags: ['attack', 'curser', 'gainer'] }),
  // Guilds 1E only (3)
  defineCard({ name: 'Doctor', expansions: G_1E, expansionLabel: 'Guilds', cost: { coins: 3, overpay: true }, types: ['Action'], text: 'Name a card; reveal top 3 and trash matches. Overpay to spy/trash/discard.', tags: ['trashing'] }),
  defineCard({ name: 'Masterpiece', expansions: G_1E, expansionLabel: 'Guilds', cost: { coins: 3, overpay: true }, types: ['Treasure'], text: '1 Coin. When bought, gain a Silver per Coin1 overpaid.', tags: ['gainer'] }),
  defineCard({ name: 'Taxman', expansions: G_1E, expansionLabel: 'Guilds', cost: 4, types: ['Action', 'Attack'], text: 'Trash a Treasure; others with 5+ discard a copy; gain a Treasure up to 3 Coins more onto deck.', tags: ['trashing', 'attack', 'gainer'] }),
  // Guilds 2E only (3)
  defineCard({ name: 'Farrier', expansions: G_2E, expansionLabel: 'Guilds', cost: { coins: 2, overpay: true }, types: ['Action'], text: '+1 Card, +1 Action, +1 Buy. Overpay to draw +1 Card per Coin1 at end of Buy phase.', tags: ['plusBuy', 'draw'] }),
  defineCard({ name: 'Infirmary', expansions: G_2E, expansionLabel: 'Guilds', cost: { coins: 2, overpay: true }, types: ['Action'], text: '+1 Card. May trash a card from hand. Overpay to play this immediately per Coin1.', tags: ['trashing'] }),
  defineCard({ name: 'Footpad', expansions: G_2E, expansionLabel: 'Guilds', cost: 5, types: ['Action', 'Attack'], text: '+2 Coins. Others discard to 3. In this game, when you gain a card in Action phase, +1 Card.', tags: ['attack', 'draw'] }),
];
