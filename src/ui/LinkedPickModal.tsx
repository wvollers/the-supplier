import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { getEligibleLinkedCards } from '../engine/setup';
import type {
  ExpansionSetPreset,
  GeneratedKingdom,
  HouseRulesPreset,
  KingdomCard,
  LinkedCardAssignment,
} from '../types/dominion';
import { CostBadge } from './CostBadge';
import { getCardVisualTheme } from './cardColors';

interface LinkedPickModalProps {
  kingdom: GeneratedKingdom;
  linkedItem: LinkedCardAssignment;
  expansionSet: ExpansionSetPreset;
  houseRules: HouseRulesPreset;
  onSelect: (replacement: KingdomCard) => void;
  onClose: () => void;
}

const SLOT_RULES_HINT: Record<LinkedCardAssignment['kind'], string> = {
  bane: 'Must cost 2 or 3 Coins (no Potion or Debt) and not already be in the Supply.',
  mouse: 'Must be an Action card costing 2 or 3 Coins (no Potion or Debt).',
  ferryman: 'Must cost 3 or 4 Coins (no Potion or Debt) and not already be in the Supply.',
  riverboat: 'Must be a non-Duration Action card costing 5 Coins (no Potion or Debt).',
  'approaching-army': 'Must be an Attack Kingdom card not already in the Supply.',
};

export function LinkedPickModal({
  kingdom,
  linkedItem,
  expansionSet,
  houseRules,
  onSelect,
  onClose,
}: LinkedPickModalProps) {
  const [query, setQuery] = useState('');
  const bannedIds = useMemo(() => new Set(houseRules.bannedCardIds), [houseRules.bannedCardIds]);

  const candidates = useMemo(() => {
    const eligible = getEligibleLinkedCards(linkedItem.kind, kingdom, expansionSet, true);
    const q = query.trim().toLowerCase();
    return eligible.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.expansionLabel.toLowerCase().includes(q) ||
        c.types.some((t) => t.toLowerCase().includes(q)) ||
        c.text.toLowerCase().includes(q)
      );
    });
  }, [linkedItem.kind, kingdom, expansionSet, query]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Pick ${linkedItem.label}`}
    >
      <div className="w-full max-w-xl max-h-[82vh] flex flex-col rounded-2xl border border-[var(--felt-border-strong)] bg-[#0f2747] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--felt-border)] bg-[#0b1f39]">
          <div>
            <h2 className="text-base font-bold text-[var(--felt-gold-bright)]">
              Pick {linkedItem.label} ({linkedItem.sourceName})
            </h2>
            <p className="text-xs text-[var(--felt-text-muted)]">
              {SLOT_RULES_HINT[linkedItem.kind]} ({candidates.length} eligible)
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

        <div className="px-5 py-3 border-b border-white/10 bg-[#0d223e]">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--felt-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search eligible cards..."
              autoFocus
              className="w-full rounded-xl border border-white/15 bg-white/10 pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--felt-gold)]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {candidates.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--felt-text-muted)]">
              No eligible cards match your search in {expansionSet.name}.
            </p>
          ) : (
            candidates.map((card) => {
              const theme = getCardVisualTheme(card.types);
              const isBanned = bannedIds.has(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelect(card)}
                  className="w-full text-left rounded-xl border border-white/12 bg-white/5 hover:bg-white/12 px-3.5 py-2.5 transition flex items-start gap-2.5 cursor-pointer"
                >
                  <span
                    className="mt-1 w-2.5 h-8 rounded-full shrink-0 border border-black/20"
                    style={{ background: theme.headerBg }}
                  />
                  <div className="min-w-0 flex-1">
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
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
