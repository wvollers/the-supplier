import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  ClipboardCopy,
  Info,
  Layers,
  RefreshCw,
  Search,
  Sparkles,
  Square,
} from 'lucide-react';
import { NOCTURNE_BOONS } from '../data/catalog';
import { formatKingdomAsText } from '../engine/formatText';
import type {
  GeneratedKingdom,
  LandscapeCard,
  LinkedCardAssignment,
  SetupItemKind,
} from '../types/dominion';
import { CostBadge } from './CostBadge';
import { getCardVisualTheme, LANDSCAPE_COLORS } from './cardColors';

interface SetupPanelProps {
  kingdom: GeneratedKingdom;
  eligibleCardIds: ReadonlySet<string>;
  eligibleLandscapeIds: ReadonlySet<string>;
  onToggleColony: () => void;
  onToggleShelters: () => void;
  onSwapLinkedCard: (kind: LinkedCardAssignment['kind']) => void;
  onOpenPickLinkedCard: (linked: LinkedCardAssignment) => void;
  onSwapDruidBoon: (boonIndex: number) => void;
  onReplaceDruidBoon: (boonIndex: number, newBoon: string) => void;
}

const KIND_BADGE_LABELS: Record<SetupItemKind, string> = {
  'starting-rule': 'Starting Rule',
  heirloom: 'Heirloom',
  'supply-pile': 'Supply Pile',
  'non-supply': 'Non-Supply',
  mat: 'Mat',
  deck: 'Deck / State',
  artifact: 'Artifact',
  token: 'Tokens',
};

function LandscapeTile({
  landscape,
  subtitle,
  missingFromCollection,
}: {
  landscape: LandscapeCard;
  subtitle?: string;
  missingFromCollection?: boolean;
}) {
  const colors = LANDSCAPE_COLORS[landscape.landscapeType];
  return (
    <div
      className="felt-card flex flex-col justify-between rounded-xl border-2 overflow-hidden text-[#1b2430]"
      style={{ background: colors.bg, borderColor: colors.border }}
    >
      <div
        className="flex items-center justify-between gap-2 px-3 py-1.5 border-b"
        style={{ background: colors.band, borderColor: 'rgba(0,0,0,0.12)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          {landscape.cost && <CostBadge cost={landscape.cost} size="sm" />}
          <span className="font-bold text-sm text-[#161c24] truncate">{landscape.name}</span>
        </div>
        <span
          className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
          style={{ background: colors.pillBg, color: colors.pillText }}
        >
          {landscape.landscapeType}
        </span>
      </div>
      <div className="px-3 py-2 text-xs leading-snug">
        {missingFromCollection && (
          <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-rose-700 text-rose-50 px-2 py-0.5 text-[10px] font-bold">
            <AlertTriangle className="w-3 h-3" />
            Not in Collection
          </span>
        )}
        {subtitle && (
          <p className="mb-1 font-semibold text-purple-900">{subtitle}</p>
        )}
        <p>{landscape.text}</p>
        <p className="mt-1.5 text-[11px] font-medium text-slate-600">{landscape.expansionLabel}</p>
      </div>
    </div>
  );
}

export function SetupPanel({
  kingdom,
  eligibleCardIds,
  eligibleLandscapeIds,
  onToggleColony,
  onToggleShelters,
  onSwapLinkedCard,
  onOpenPickLinkedCard,
  onSwapDruidBoon,
  onReplaceDruidBoon,
}: SetupPanelProps) {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const toggleCheck = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCopyText = async () => {
    const text = formatKingdomAsText(kingdom);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for Safari/older browsers
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const allLandscapes: Array<{ item: LandscapeCard; subtitle?: string }> = [
    ...kingdom.landscapes.map((l) => {
      const trait = kingdom.traitAssignments.find((t) => t.trait.id === l.id);
      const subtitle = trait
        ? `Attached to: ${trait.targetCardName}`
        : l.linkedSelection === 'obelisk-target' && kingdom.obeliskTargetCardName
          ? `Chosen Pile: ${kingdom.obeliskTargetCardName}`
          : undefined;
      return { item: l, subtitle };
    }),
    ...(kingdom.ally ? [{ item: kingdom.ally, subtitle: 'Triggered by Liaison card' }] : []),
    ...(kingdom.prophecy ? [{ item: kingdom.prophecy, subtitle: 'Triggered by Omen card' }] : []),
  ];

  return (
    <section className="space-y-5">
      {/* Landscapes Row */}
      {allLandscapes.length > 0 && (
        <div className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-[var(--felt-gold)]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
              Landscapes ({allLandscapes.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {allLandscapes.map(({ item, subtitle }) => (
              <LandscapeTile
                key={item.id}
                landscape={item}
                subtitle={subtitle}
                missingFromCollection={!eligibleLandscapeIds.has(item.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Linked Extra Cards & Druid Boons */}
      {(kingdom.linkedCards.length > 0 || (kingdom.druidBoons && kingdom.druidBoons.length > 0)) && (
        <div className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-[var(--felt-gold)]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
              Linked Cards & Special Setup
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {kingdom.linkedCards.map((linked) => {
              const theme = getCardVisualTheme(linked.card.types);
              const missing = !eligibleCardIds.has(linked.card.id);
              return (
                <div
                  key={`${linked.kind}-${linked.card.id}`}
                  className="felt-card rounded-xl border-2 p-3 flex flex-col gap-1.5"
                  style={{
                    background: theme.bodyBg,
                    borderColor: theme.borderColor,
                    color: theme.bodyText,
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#132f54] text-[var(--felt-gold-bright)] px-2.5 py-0.5 text-[11px] font-bold">
                        {linked.label} ({linked.sourceName})
                      </span>
                      {missing && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-700 text-rose-50 px-2 py-0.5 text-[10px] font-bold">
                          <AlertTriangle className="w-3 h-3" />
                          Not in Collection
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-semibold" style={{ color: theme.mutedText }}>
                      {linked.card.expansionLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CostBadge cost={linked.card.cost} size="sm" />
                    <span className="font-bold text-sm">{linked.card.name}</span>
                    <span className="text-xs" style={{ color: theme.mutedText }}>
                      ({linked.card.types.join(' – ')})
                    </span>
                  </div>
                  <p className="text-xs leading-snug">{linked.card.text}</p>
                  <div className="flex items-center justify-end gap-1.5 pt-1.5 mt-1 border-t border-black/10">
                    <button
                      type="button"
                      onClick={() => onSwapLinkedCard(linked.kind)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                        theme.isDark
                          ? 'text-slate-200 hover:bg-white/10'
                          : 'text-slate-700 hover:bg-slate-900/10'
                      }`}
                      title={`Swap ${linked.label} with another eligible random card`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Swap
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenPickLinkedCard(linked)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                        theme.isDark
                          ? 'text-slate-200 hover:bg-white/10'
                          : 'text-slate-700 hover:bg-slate-900/10'
                      }`}
                      title={`Choose a specific ${linked.label} manually`}
                    >
                      <Search className="w-3.5 h-3.5" />
                      Pick
                    </button>
                  </div>
                </div>
              );
            })}

            {kingdom.druidBoons && kingdom.druidBoons.length > 0 && (
              <div className="rounded-xl border border-amber-400/40 bg-amber-950/40 p-3 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-200">
                  Druid — 3 Set-Aside Boons
                </p>
                <ul className="space-y-1.5 text-sm text-amber-50">
                  {kingdom.druidBoons.map((boon, idx) => {
                    const otherSelected = new Set(
                      kingdom.druidBoons!.filter((_, i) => i !== idx),
                    );
                    const availableOptions = NOCTURNE_BOONS.filter(
                      (b) => !otherSelected.has(b),
                    );
                    return (
                      <li
                        key={`${idx}-${boon}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-amber-300/20 bg-black/20 px-2.5 py-1.5"
                      >
                        <select
                          value={boon}
                          onChange={(e) => onReplaceDruidBoon(idx, e.target.value)}
                          aria-label={`Druid Boon ${idx + 1}`}
                          className="flex-1 bg-transparent text-xs sm:text-sm font-semibold text-amber-50 focus:outline-none cursor-pointer"
                        >
                          {availableOptions.map((opt) => (
                            <option
                              key={opt}
                              value={opt}
                              className="bg-[#1b2a40] text-amber-50"
                            >
                              {opt}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => onSwapDruidBoon(idx)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-amber-200 hover:bg-white/10 transition cursor-pointer shrink-0"
                          title="Replace with a random unused Boon"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Swap
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Base Supply & Interactive Setup Checklist */}
      <div className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
              Table Setup Checklist
            </h2>
            <p className="text-xs text-[var(--felt-text-muted)]">
              Tap items as you pull them from your boxes. Toggle Colony or Shelters to override for this game.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--felt-border-strong)] bg-[var(--felt-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--felt-gold-bright)] hover:bg-white/10 transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy as Text'}
          </button>
        </div>

        {/* Interactive Colony / Shelters Toggles */}
        <div className="flex flex-wrap gap-2.5 mb-3">
          <button
            type="button"
            onClick={onToggleColony}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              kingdom.useColony
                ? 'border-amber-300/70 bg-amber-400/20 text-amber-100'
                : 'border-white/15 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/10'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                kingdom.useColony ? 'bg-amber-300 shadow-[0_0_8px_#fcd34d]' : 'bg-slate-500'
              }`}
            />
            Platinum & Colony: {kingdom.useColony ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={onToggleShelters}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              kingdom.useShelters
                ? 'border-emerald-300/70 bg-emerald-400/20 text-emerald-100'
                : 'border-white/15 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/10'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                kingdom.useShelters ? 'bg-emerald-300 shadow-[0_0_8px_#6ee7b7]' : 'bg-slate-500'
              }`}
            />
            Shelters: {kingdom.useShelters ? 'ON' : 'OFF'}
          </button>
        </div>

        {(kingdom.colonyNote || kingdom.sheltersNote) && (
          <div className="mb-3 space-y-1.5">
            {kingdom.colonyNote && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-400/35 bg-amber-950/35 px-3 py-2 text-xs text-amber-100">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <span>{kingdom.colonyNote}</span>
              </div>
            )}
            {kingdom.sheltersNote && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-400/35 bg-amber-950/35 px-3 py-2 text-xs text-amber-100">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <span>{kingdom.sheltersNote}</span>
              </div>
            )}
          </div>
        )}

        {/* Checklist Items */}
        {kingdom.setupChecklist.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 text-xs text-[var(--felt-text-muted)]">
            Standard setup only — just Copper, Silver, Gold, Estate, Duchy, Province, Curse (if needed), and the 10 Kingdom piles.
          </p>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {kingdom.setupChecklist.map((item) => {
              const key = `${item.kind}::${item.name}`;
              const isChecked = !!checkedItems[key];
              return (
                <li key={key} className="flex">
                  <button
                    type="button"
                    onClick={() => toggleCheck(key)}
                    className={`w-full h-full text-left flex items-start gap-2.5 rounded-xl border px-3 py-2.5 transition cursor-pointer ${
                      isChecked
                        ? 'border-emerald-400/35 bg-emerald-950/30 opacity-65'
                        : 'border-white/12 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />
                    ) : (
                      <Square className="w-4 h-4 shrink-0 mt-0.5 text-[var(--felt-gold)]" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`text-sm font-semibold ${isChecked ? 'line-through' : ''}`}>
                          {item.name}
                        </span>
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--felt-text-muted)]">
                          {KIND_BADGE_LABELS[item.kind]}
                        </span>
                      </div>
                      {item.detail && (
                        <p className="text-xs text-[var(--felt-text-muted)] mt-0.5">{item.detail}</p>
                      )}
                      <p className="text-[11px] text-[var(--felt-gold)]/90 mt-0.5">
                        From: {item.sources.join(', ')}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
