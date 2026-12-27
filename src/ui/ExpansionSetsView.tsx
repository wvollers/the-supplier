import { useMemo, useState } from 'react';
import { Check, Copy, Library, Plus, Trash2 } from 'lucide-react';
import {
  ALL_CARDS,
  ALL_PROMO_CARDS,
  ALL_PROMO_LANDSCAPES,
  EXPANSIONS,
  getEligibleCardsForExpansionSet,
  getEligibleLandscapesForExpansionSet,
} from '../data/catalog';
import { generateId } from '../storage/persistence';
import { MAX_NAME_LENGTH, finalizeName, sanitizeSingleLineInput } from '../utils/validation';
import type { ExpansionId, ExpansionSetPreset } from '../types/dominion';

interface ExpansionSetsViewProps {
  expansionSets: ExpansionSetPreset[];
  activeExpansionSetId: string;
  onUpdateExpansionSets: (next: ExpansionSetPreset[]) => void;
  onSelectActive: (id: string) => void;
}

const NON_PROMO_EXPANSIONS = EXPANSIONS.filter((e) => e.id !== 'promo');

export function ExpansionSetsView({
  expansionSets,
  activeExpansionSetId,
  onUpdateExpansionSets,
  onSelectActive,
}: ExpansionSetsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(activeExpansionSetId);

  const selected = useMemo(
    () => expansionSets.find((s) => s.id === selectedId) ?? expansionSets[0],
    [expansionSets, selectedId],
  );

  const pileCountsByExp = useMemo(() => {
    const counts = new Map<ExpansionId, number>();
    for (const exp of NON_PROMO_EXPANSIONS) {
      counts.set(
        exp.id,
        ALL_CARDS.filter((c) => c.expansions.includes(exp.id)).length,
      );
    }
    return counts;
  }, []);

  const updateSelected = (updater: (preset: ExpansionSetPreset) => ExpansionSetPreset) => {
    onUpdateExpansionSets(
      expansionSets.map((s) => (s.id === selected.id ? updater(s) : s)),
    );
  };

  const handleCreateNew = () => {
    const created: ExpansionSetPreset = {
      id: generateId('exp'),
      name: `New Expansion Set (${expansionSets.length + 1})`,
      enabledExpansions: ['base-2e'],
      enabledPromos: [],
    };
    onUpdateExpansionSets([...expansionSets, created]);
    setSelectedId(created.id);
  };

  const handleDuplicate = () => {
    const copy: ExpansionSetPreset = {
      ...selected,
      id: generateId('exp'),
      name: `${selected.name} (Copy)`,
      enabledExpansions: [...selected.enabledExpansions],
      enabledPromos: [...selected.enabledPromos],
    };
    onUpdateExpansionSets([...expansionSets, copy]);
    setSelectedId(copy.id);
  };

  const handleDelete = () => {
    if (expansionSets.length <= 1) return;
    const remaining = expansionSets.filter((s) => s.id !== selected.id);
    onUpdateExpansionSets(remaining);
    setSelectedId(remaining[0].id);
    if (activeExpansionSetId === selected.id) {
      onSelectActive(remaining[0].id);
    }
  };

  const toggleExpansion = (expId: ExpansionId) => {
    updateSelected((preset) => {
      const exists = preset.enabledExpansions.includes(expId);
      return {
        ...preset,
        enabledExpansions: exists
          ? preset.enabledExpansions.filter((id) => id !== expId)
          : [...preset.enabledExpansions, expId],
      };
    });
  };

  const togglePromo = (promoId: string) => {
    updateSelected((preset) => {
      const exists = preset.enabledPromos.includes(promoId);
      return {
        ...preset,
        enabledPromos: exists
          ? preset.enabledPromos.filter((id) => id !== promoId)
          : [...preset.enabledPromos, promoId],
      };
    });
  };

  const eligibleCardsCount = getEligibleCardsForExpansionSet(selected).length;
  const eligibleLandscapesCount = getEligibleLandscapesForExpansionSet(selected).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Preset List */}
      <aside className="lg:col-span-4 space-y-3">
        <div className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Library className="w-4 h-4 text-[var(--felt-gold)]" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
                Expansion Sets
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCreateNew}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--felt-gold)] px-2.5 py-1.5 text-xs font-bold text-[#1f1503] hover:brightness-105 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Set
            </button>
          </div>
          <p className="text-xs text-[var(--felt-text-muted)]">
            Store named collections of expansions and promos to switch between easily.
          </p>

          <div className="space-y-1.5">
            {expansionSets.map((preset) => {
              const isSelected = preset.id === selected.id;
              const isActive = preset.id === activeExpansionSetId;
              const cardCount = getEligibleCardsForExpansionSet(preset).length;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedId(preset.id)}
                  className={`w-full text-left rounded-xl border px-3.5 py-2.5 transition cursor-pointer ${
                    isSelected
                      ? 'border-[var(--felt-gold)] bg-white/12'
                      : 'border-white/10 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-white truncate">{preset.name}</span>
                    {isActive && (
                      <span className="shrink-0 rounded-full bg-emerald-500/25 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--felt-text-muted)] mt-0.5">
                    {preset.enabledExpansions.length} box{preset.enabledExpansions.length === 1 ? '' : 'es'} · {cardCount} unique piles
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Right Editor */}
      <section className="lg:col-span-8 space-y-4">
        <div className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-5 space-y-4">
          {/* Name & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex-1 min-w-[200px]">
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--felt-text-muted)]">
                  Expansion Set Name
                </label>
                <span className="text-[11px] font-medium text-emerald-300/90">
                  Changes saved automatically
                </span>
              </div>
              <input
                type="text"
                maxLength={MAX_NAME_LENGTH}
                value={selected.name}
                onChange={(e) =>
                  updateSelected((p) => ({ ...p, name: sanitizeSingleLineInput(e.target.value) }))
                }
                onBlur={(e) =>
                  updateSelected((p) => ({
                    ...p,
                    name: finalizeName(e.target.value, 'Untitled Expansion Set'),
                  }))
                }
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm font-bold text-white focus:outline-none focus:border-[var(--felt-gold)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-4 sm:pt-5">
              {activeExpansionSetId !== selected.id && (
                <button
                  type="button"
                  onClick={() => onSelectActive(selected.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/25 border border-emerald-400/45 px-3 py-2 text-xs font-bold text-emerald-100 hover:bg-emerald-500/35 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Use on Table
                </button>
              )}
              <button
                type="button"
                onClick={handleDuplicate}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Duplicate
              </button>
              {expansionSets.length > 1 && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-950/40 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-950/70 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              )}
            </div>
          </div>

          {/* Summary & Quick Select */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[var(--felt-gold-bright)]">
              {eligibleCardsCount} unique Kingdom piles · {eligibleLandscapesCount} Landscapes enabled
              {eligibleCardsCount < 10 && (
                <span className="ml-2 text-rose-300">(Select at least 10 cards!)</span>
              )}
            </p>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() =>
                  updateSelected((p) => ({
                    ...p,
                    enabledExpansions: NON_PROMO_EXPANSIONS.filter((e) => e.defaultInModern2E).map(
                      (e) => e.id,
                    ),
                  }))
                }
                className="rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 font-semibold text-white hover:bg-white/15 cursor-pointer"
              >
                All Current Editions
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelected((p) => ({
                    ...p,
                    enabledExpansions: NON_PROMO_EXPANSIONS.map((e) => e.id),
                  }))
                }
                className="rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 font-semibold text-white hover:bg-white/15 cursor-pointer"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSelected((p) => ({
                    ...p,
                    enabledExpansions: [],
                    enabledPromos: [],
                  }))
                }
                className="rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 font-semibold text-[var(--felt-text-muted)] hover:bg-white/15 hover:text-white cursor-pointer"
              >
                Clear All
              </button>
            </div>
          </div>

          {/* Expansion Toggle Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {NON_PROMO_EXPANSIONS.map((exp) => {
              const enabled = selected.enabledExpansions.includes(exp.id);
              const count = pileCountsByExp.get(exp.id) ?? 0;
              return (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => toggleExpansion(exp.id)}
                  className={`text-left rounded-xl border px-3 py-2.5 transition flex items-center justify-between gap-2 cursor-pointer ${
                    enabled
                      ? 'border-[var(--felt-gold)] bg-[var(--felt-gold)]/18 text-white'
                      : 'border-white/10 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/10'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-bold text-xs truncate">{exp.name}</div>
                    <div className="text-[10px] opacity-80">
                      {count} piles{exp.hasLandscapes ? ' + Landscapes' : ''}
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                      enabled
                        ? 'bg-[var(--felt-gold)] border-[var(--felt-gold)] text-[#1f1503]'
                        : 'border-white/25 bg-black/20'
                    }`}
                  >
                    {enabled && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Individual Promo Cards & Events */}
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
              Promo Cards & Events ({selected.enabledPromos.length} selected)
            </h3>
            <div className="flex flex-wrap gap-2">
              {[...ALL_PROMO_CARDS, ...ALL_PROMO_LANDSCAPES].map((promo) => {
                const enabled = selected.enabledPromos.includes(promo.id);
                return (
                  <button
                    key={promo.id}
                    type="button"
                    onClick={() => togglePromo(promo.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                      enabled
                        ? 'border-[var(--felt-gold)] bg-[var(--felt-gold)]/20 text-[var(--felt-gold-bright)]'
                        : 'border-white/15 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/10'
                    }`}
                  >
                    {enabled && <Check className="w-3 h-3" />}
                    {promo.name}
                    {'landscapeType' in promo && (
                      <span className="text-[10px] opacity-75">({promo.landscapeType})</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
