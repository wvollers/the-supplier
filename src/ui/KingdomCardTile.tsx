import { AlertTriangle, Lock, LockOpen, RefreshCw, Search, Sparkles } from 'lucide-react';
import type { KingdomCard, TraitAssignment } from '../types/dominion';
import { CostBadge } from './CostBadge';
import { getCardVisualTheme, TAG_LABELS, TAG_LABELS_DARK } from './cardColors';

interface KingdomCardTileProps {
  card: KingdomCard;
  locked: boolean;
  missingFromCollection?: boolean;
  traitAssignment?: TraitAssignment;
  isObeliskTarget?: boolean;
  onToggleLock: (cardId: string) => void;
  onRandomSwap: (cardId: string) => void;
  onOpenManualPick: (cardId: string) => void;
}

export function KingdomCardTile({
  card,
  locked,
  missingFromCollection,
  traitAssignment,
  isObeliskTarget,
  onToggleLock,
  onRandomSwap,
  onOpenManualPick,
}: KingdomCardTileProps) {
  const theme = getCardVisualTheme(card.types);
  const tagStyles = theme.isDark ? TAG_LABELS_DARK : TAG_LABELS;

  return (
    <article
      className={`relative flex flex-col rounded-xl overflow-hidden border-2 transition-transform duration-150 ${
        theme.isDark ? 'felt-card-dark' : 'felt-card'
      } ${locked ? 'ring-2 ring-[var(--felt-gold-bright)] ring-offset-2 ring-offset-[#102949]' : ''}`}
      style={{
        background: theme.bodyBg,
        borderColor: locked ? '#e6be67' : theme.borderColor,
        color: theme.bodyText,
      }}
    >
      {/* Card Header Band: Full width for Cost + Name, and unwrapped Types below */}
      <div
        className="px-3 py-2 border-b"
        style={{
          background: theme.headerBg,
          borderColor: theme.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(18,34,56,0.14)',
        }}
      >
        <div className="flex items-center gap-2">
          <CostBadge cost={card.cost} size="md" />
          <h3 className="font-bold text-[15px] leading-tight">{card.name}</h3>
        </div>
        <p
          className="mt-1 text-[11px] font-semibold leading-snug"
          style={{ color: theme.mutedText }}
        >
          {card.types.join(' – ')}
        </p>
      </div>

      {/* Attached Trait / Obelisk / Missing-from-Collection banner */}
      {(missingFromCollection || traitAssignment || isObeliskTarget) && (
        <div className="flex flex-wrap gap-1.5 px-3 pt-2">
          {missingFromCollection && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-700 text-rose-50 px-2.5 py-0.5 text-[11px] font-bold shadow-sm">
              <AlertTriangle className="w-3 h-3" />
              Not in Collection
            </span>
          )}
          {traitAssignment && (
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-700 text-purple-50 px-2.5 py-0.5 text-[11px] font-semibold shadow-sm">
              <Sparkles className="w-3 h-3" />
              Trait: {traitAssignment.trait.name}
            </span>
          )}
          {isObeliskTarget && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 text-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold shadow-sm">
              <Sparkles className="w-3 h-3" />
              Obelisk Target
            </span>
          )}
        </div>
      )}

      {/* Card Body: Text + Split Pile info + Mechanic Tags & Bottom-Right Expansion */}
      <div className="flex-1 flex flex-col justify-between gap-2.5 px-3 py-2.5">
        <div>
          <p className="text-[13px] leading-snug">{card.text}</p>
          {card.isSplitPile && card.splitCards && (
            <p className="mt-1.5 text-[11px] leading-snug" style={{ color: theme.mutedText }}>
              <span className="font-semibold">Split Pile:</span> {card.splitCards.join(' · ')}
            </p>
          )}
        </div>

        <div className="space-y-2 pt-0.5">
          {card.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {card.tags.map((tag) => {
                const meta = tagStyles[tag];
                return (
                  <span
                    key={tag}
                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${meta.tone}`}
                  >
                    {meta.label}
                  </span>
                );
              })}
            </div>
          )}

          <div className="flex justify-end">
            <span
              className="rounded-md px-2 py-0.5 text-[11px] font-semibold tracking-wide"
              style={{ background: theme.badgeBg, color: theme.badgeText }}
            >
              {card.expansionLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Tabletop Action Footer */}
      <div
        className="flex items-center justify-between gap-1 px-2 py-1.5 border-t"
        style={{
          borderColor: theme.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(18,34,56,0.1)',
          background: theme.isDark ? 'rgba(0,0,0,0.2)' : 'rgba(18,34,56,0.04)',
        }}
      >
        <button
          type="button"
          onClick={() => onToggleLock(card.id)}
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
            locked
              ? 'bg-[#c9952b] text-[#1c1302] shadow-sm'
              : theme.isDark
                ? 'text-slate-200 hover:bg-white/10'
                : 'text-slate-700 hover:bg-slate-900/10'
          }`}
          title={locked ? 'Unlock card so Reroll can replace it' : 'Lock card to keep it on Reroll'}
        >
          {locked ? <Lock className="w-3.5 h-3.5" /> : <LockOpen className="w-3.5 h-3.5" />}
          {locked ? 'Locked' : 'Lock'}
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onRandomSwap(card.id)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              theme.isDark
                ? 'text-slate-200 hover:bg-white/10'
                : 'text-slate-700 hover:bg-slate-900/10'
            }`}
            title="1-tap smart random swap (keeps House Rules)"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Swap
          </button>

          <button
            type="button"
            onClick={() => onOpenManualPick(card.id)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              theme.isDark
                ? 'text-slate-200 hover:bg-white/10'
                : 'text-slate-700 hover:bg-slate-900/10'
            }`}
            title="Choose a replacement card manually"
          >
            <Search className="w-3.5 h-3.5" />
            Pick
          </button>
        </div>
      </div>
    </article>
  );
}
