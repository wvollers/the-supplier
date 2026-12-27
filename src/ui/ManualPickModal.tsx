import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Search, X } from 'lucide-react';
import { getEligibleCardsForExpansionSet } from '../data/catalog';
import { previewManualReplacement } from '../engine/solver';
import type {
  ExpansionSetPreset,
  GeneratedKingdom,
  HouseRulesPreset,
  KingdomCard,
  MechanicTag,
} from '../types/dominion';
import { CostBadge } from './CostBadge';
import { getCardVisualTheme, TAG_LABELS_DARK } from './cardColors';

interface ManualPickModalProps {
  kingdom: GeneratedKingdom;
  cardIdToReplace: string;
  expansionSet: ExpansionSetPreset;
  houseRules: HouseRulesPreset;
  onSelect: (replacement: KingdomCard) => void;
  onClose: () => void;
}

type CoinBucket = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7+';

const COIN_BUCKETS: CoinBucket[] = ['0', '1', '2', '3', '4', '5', '6', '7+'];

const ALL_FILTER_TAGS: MechanicTag[] = [
  'village',
  'trashing',
  'plusBuy',
  'draw',
  'attack',
  'reaction',
  'gainer',
  'curser',
  'altVP',
  'sifter',
];

const TAG_SYNONYMS: Record<MechanicTag, string[]> = {
  village: ['village', 'villages', '+2 actions', 'actions'],
  trashing: ['trash', 'trasher', 'trashers', 'trashing'],
  plusBuy: ['+buy', 'buy', 'buys', 'plusbuy'],
  draw: ['draw', 'cards'],
  attack: ['attack', 'attacks'],
  reaction: ['reaction', 'reactions', 'defense'],
  gainer: ['gain', 'gainer', 'gainers'],
  curser: ['curse', 'curser', 'cursers', 'curses'],
  altVP: ['vp', 'alt-vp', 'victory'],
  sifter: ['sift', 'sifter', 'sifters'],
};

function matchesCoinBucket(coins: number, bucket: CoinBucket): boolean {
  if (bucket === '7+') return coins >= 7;
  return coins === Number(bucket);
}

export function ManualPickModal({
  kingdom,
  cardIdToReplace,
  expansionSet,
  houseRules,
  onSelect,
  onClose,
}: ManualPickModalProps) {
  const [query, setQuery] = useState('');
  const [selectedCoins, setSelectedCoins] = useState<CoinBucket[]>([]);
  const [requirePotion, setRequirePotion] = useState(false);
  const [requireDebt, setRequireDebt] = useState(false);
  const [selectedTags, setSelectedTags] = useState<MechanicTag[]>([]);
  const [onlyValid, setOnlyValid] = useState(false);

  const currentCard = kingdom.cards.find((c) => c.id === cardIdToReplace);
  const currentIds = useMemo(() => new Set(kingdom.cards.map((c) => c.id)), [kingdom.cards]);
  const bannedIds = useMemo(() => new Set(houseRules.bannedCardIds), [houseRules.bannedCardIds]);

  const eligiblePool = useMemo(
    () => getEligibleCardsForExpansionSet(expansionSet).filter((c) => !currentIds.has(c.id)),
    [expansionSet, currentIds],
  );

  const availableCoinBuckets = useMemo(
    () =>
      COIN_BUCKETS.filter((bucket) =>
        eligiblePool.some((c) => matchesCoinBucket(c.cost.coins, bucket)),
      ),
    [eligiblePool],
  );
  const hasPotionCards = useMemo(
    () => eligiblePool.some((c) => (c.cost.potions ?? 0) > 0),
    [eligiblePool],
  );
  const hasDebtCards = useMemo(
    () => eligiblePool.some((c) => (c.cost.debt ?? 0) > 0),
    [eligiblePool],
  );

  const toggleCoinBucket = (bucket: CoinBucket) => {
    setSelectedCoins((prev) =>
      prev.includes(bucket) ? prev.filter((b) => b !== bucket) : [...prev, bucket],
    );
  };

  const toggleTag = (tag: MechanicTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const hasCostFilter = selectedCoins.length > 0 || requirePotion || requireDebt;

  const clearCostFilters = () => {
    setSelectedCoins([]);
    setRequirePotion(false);
    setRequireDebt(false);
  };

  const alreadyInSupplyMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return kingdom.cards.filter((c) => c.name.toLowerCase().includes(q));
  }, [kingdom.cards, query]);

  const candidates = useMemo(() => {
    const q = query.trim().toLowerCase();

    return eligiblePool
      .filter((c) => {
        if (
          selectedCoins.length > 0 &&
          !selectedCoins.some((bucket) => matchesCoinBucket(c.cost.coins, bucket))
        ) {
          return false;
        }
        if (requirePotion && (c.cost.potions ?? 0) <= 0) {
          return false;
        }
        if (requireDebt && (c.cost.debt ?? 0) <= 0) {
          return false;
        }
        if (selectedTags.length > 0 && !selectedTags.every((t) => c.tags.includes(t))) {
          return false;
        }
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.expansionLabel.toLowerCase().includes(q) ||
          c.types.some((t) => t.toLowerCase().includes(q)) ||
          c.tags.some(
            (t) =>
              t.toLowerCase().includes(q) ||
              TAG_LABELS_DARK[t].label.toLowerCase().includes(q) ||
              TAG_SYNONYMS[t].some((syn) => syn.includes(q)),
          ) ||
          c.text.toLowerCase().includes(q)
        );
      })
      .map((card) => ({
        card,
        isBanned: bannedIds.has(card.id),
        preview: previewManualReplacement(kingdom, cardIdToReplace, card, houseRules),
      }))
      .filter((entry) => (!onlyValid ? true : entry.preview.keepsRequiredRules && !entry.isBanned))
      .sort((a, b) => {
        if (a.preview.keepsRequiredRules !== b.preview.keepsRequiredRules) {
          return a.preview.keepsRequiredRules ? -1 : 1;
        }
        return a.card.name.localeCompare(b.card.name);
      });
  }, [
    eligiblePool,
    query,
    selectedCoins,
    requirePotion,
    requireDebt,
    selectedTags,
    bannedIds,
    kingdom,
    cardIdToReplace,
    houseRules,
    onlyValid,
  ]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pick Replacement Card"
    >
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border border-[var(--felt-border-strong)] bg-[#0f2747] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--felt-border)] bg-[#0b1f39]">
          <div>
            <h2 className="text-base font-bold text-[var(--felt-gold-bright)]">
              Replace {currentCard?.name ?? 'Card'}
            </h2>
            <p className="text-xs text-[var(--felt-text-muted)]">
              Filter by cost, mechanic tags, or search across {expansionSet.name} ({candidates.length} matching).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-[var(--felt-text-muted)] hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search, Cost & Tag Filter Controls */}
        <div className="px-5 py-3 border-b border-white/10 bg-[#0d223e] space-y-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[var(--felt-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, expansion, type, or effect..."
                autoFocus
                className="w-full rounded-xl border border-white/15 bg-white/10 pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--felt-gold)]"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--felt-text-muted)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyValid}
                onChange={(e) => setOnlyValid(e.target.checked)}
                className="rounded accent-[var(--felt-gold)]"
              />
              Rule-compliant only
            </label>
          </div>

          {/* Cost Filter Row */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--felt-text-muted)] mr-1">
              Cost:
            </span>
            {availableCoinBuckets.map((bucket) => {
              const active = selectedCoins.includes(bucket);
              return (
                <button
                  key={bucket}
                  type="button"
                  onClick={() => toggleCoinBucket(bucket)}
                  title={`Filter to ${bucket} Coin${bucket === '1' ? '' : 's'}`}
                  className={`h-7 min-w-7 px-2 rounded-full border text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'border-[#f7da92] text-[#2c1d03] shadow-sm scale-105'
                      : 'border-white/18 bg-white/6 text-[var(--felt-text-muted)] hover:bg-white/14 hover:text-white'
                  }`}
                  style={
                    active
                      ? {
                          background:
                            'radial-gradient(circle at 32% 28%, #fff1b5 0%, #efc24c 55%, #c68e1c 100%)',
                        }
                      : undefined
                  }
                >
                  {bucket}
                </button>
              );
            })}

            {(hasPotionCards || hasDebtCards) && (
              <span className="mx-1 h-4 w-px bg-white/15" aria-hidden="true" />
            )}

            {hasPotionCards && (
              <button
                type="button"
                onClick={() => setRequirePotion((prev) => !prev)}
                title="Must include Potion in cost"
                className={`h-7 px-2.5 rounded-full border text-xs font-bold transition cursor-pointer ${
                  requirePotion
                    ? 'border-indigo-300 bg-indigo-600 text-white shadow-sm'
                    : 'border-white/18 bg-white/6 text-indigo-200 hover:bg-indigo-500/20'
                }`}
              >
                Potion
              </button>
            )}

            {hasDebtCards && (
              <button
                type="button"
                onClick={() => setRequireDebt((prev) => !prev)}
                title="Must include Debt in cost"
                className={`h-7 px-2.5 rounded-md border text-xs font-bold transition cursor-pointer ${
                  requireDebt
                    ? 'border-amber-300 bg-[#b3471d] text-amber-50 shadow-sm'
                    : 'border-white/18 bg-white/6 text-amber-200 hover:bg-[#b3471d]/25'
                }`}
              >
                Debt
              </button>
            )}

            {hasCostFilter && (
              <button
                type="button"
                onClick={clearCostFilters}
                className="ml-1 text-[11px] font-semibold text-[var(--felt-gold-bright)] hover:underline cursor-pointer"
              >
                Clear cost
              </button>
            )}
          </div>

          {/* Clickable Mechanic Tag Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--felt-text-muted)] mr-1">
              Tags:
            </span>
            {ALL_FILTER_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? 'border-[var(--felt-gold)] bg-[var(--felt-gold)] text-[#1f1503]'
                      : 'border-white/15 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/12 hover:text-white'
                  }`}
                >
                  {TAG_LABELS_DARK[tag].label}
                </button>
              );
            })}
            {selectedTags.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedTags([])}
                className="ml-1 text-[11px] font-semibold text-[var(--felt-gold-bright)] hover:underline cursor-pointer"
              >
                Clear tags
              </button>
            )}
          </div>
        </div>

        {/* Candidate List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {alreadyInSupplyMatches.length > 0 && (
            <div className="rounded-xl border border-[var(--felt-border)] bg-white/6 px-3.5 py-2 text-xs text-[var(--felt-gold-bright)]">
              Already in the Supply:{' '}
              <span className="font-bold">
                {alreadyInSupplyMatches.map((c) => c.name).join(', ')}
              </span>
            </div>
          )}

          {candidates.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--felt-text-muted)]">
              {alreadyInSupplyMatches.length > 0
                ? 'All matching cards are already in the Supply.'
                : `No matching cards found in ${expansionSet.name}.`}
            </p>
          ) : (
            candidates.map(({ card, isBanned, preview }) => {
              const theme = getCardVisualTheme(card.types);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelect(card)}
                  className="w-full text-left rounded-xl border border-white/12 bg-white/5 hover:bg-white/12 px-3.5 py-2.5 transition flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      className="mt-1 w-2.5 h-8 rounded-full shrink-0 border border-black/20"
                      style={{ background: theme.headerBg }}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <CostBadge cost={card.cost} size="sm" />
                        <span className="font-bold text-sm text-white">{card.name}</span>
                        <span className="text-xs text-[var(--felt-text-muted)]">
                          {card.types.join(' – ')} · {card.expansionLabel}
                        </span>
                        {isBanned && (
                          <span className="rounded bg-rose-500/25 border border-rose-400/40 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                            Banned in Preset
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-300 line-clamp-2">{card.text}</p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    {preview.keepsRequiredRules && !isBanned ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Valid
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[11px] font-semibold text-amber-200"
                        title={preview.brokenRequiredLabels.join('; ')}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Override
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
