import { useMemo, useState } from 'react';
import { Ban, Check, Copy, Minus, Plus, Search, Sliders, Trash2, X } from 'lucide-react';
import { ALL_CARDS, CARD_BY_ID } from '../data/catalog';
import { createDefaultBalanceRules, createDefaultCostRangeRule } from '../data/defaults';
import { METRIC_LABELS } from '../engine/rules';
import { generateId } from '../storage/persistence';
import { MAX_NAME_LENGTH, finalizeName, sanitizeSingleLineInput } from '../utils/validation';
import type {
  BalanceComparator,
  BalanceRule,
  CostRangeMode,
  CostRangeRule,
  HouseRulesPreset,
  RulePriority,
  TriStateSetupRule,
} from '../types/dominion';

interface HouseRulesViewProps {
  houseRulesList: HouseRulesPreset[];
  activeHouseRulesId: string;
  onUpdateHouseRules: (next: HouseRulesPreset[]) => void;
  onSelectActive: (id: string) => void;
}

const TRI_STATE_OPTIONS: Array<{ value: TriStateSetupRule; label: string }> = [
  { value: 'official', label: 'Official Rules' },
  { value: 'always', label: 'Always' },
  { value: 'never', label: 'Never' },
];

const COST_RANGE_MODES: Array<{ value: CostRangeMode; label: string }> = [
  { value: 'cover', label: 'Cover each cost' },
  { value: 'only', label: 'Only within range' },
  { value: 'coverAndOnly', label: 'Cover & stay within' },
];

const COIN_RANGE_VALUES = [2, 3, 4, 5, 6, 7, 8] as const;

export function HouseRulesView({
  houseRulesList,
  activeHouseRulesId,
  onUpdateHouseRules,
  onSelectActive,
}: HouseRulesViewProps) {
  const [selectedId, setSelectedId] = useState<string>(activeHouseRulesId);
  const [banQuery, setBanQuery] = useState('');

  const selected = useMemo(
    () => houseRulesList.find((r) => r.id === selectedId) ?? houseRulesList[0],
    [houseRulesList, selectedId],
  );

  const updateSelected = (updater: (preset: HouseRulesPreset) => HouseRulesPreset) => {
    onUpdateHouseRules(houseRulesList.map((r) => (r.id === selected.id ? updater(r) : r)));
  };

  const handleCreateNew = () => {
    const created: HouseRulesPreset = {
      id: generateId('rules'),
      name: `Custom Rules (${houseRulesList.length + 1})`,
      balanceRules: createDefaultBalanceRules(),
      costRangeRule: createDefaultCostRangeRule(),
      bannedCardIds: [],
      colonyRule: 'official',
      sheltersRule: 'official',
      landscapeSettings: { mode: 'official', count: 2 },
    };
    onUpdateHouseRules([...houseRulesList, created]);
    setSelectedId(created.id);
  };

  const handleDuplicate = () => {
    const copy: HouseRulesPreset = {
      ...selected,
      id: generateId('rules'),
      name: `${selected.name} (Copy)`,
      balanceRules: selected.balanceRules.map((r) => ({ ...r })),
      costRangeRule: selected.costRangeRule ? { ...selected.costRangeRule } : createDefaultCostRangeRule(),
      bannedCardIds: [...selected.bannedCardIds],
      landscapeSettings: { ...selected.landscapeSettings },
    };
    onUpdateHouseRules([...houseRulesList, copy]);
    setSelectedId(copy.id);
  };

  const handleDelete = () => {
    if (houseRulesList.length <= 1) return;
    const remaining = houseRulesList.filter((r) => r.id !== selected.id);
    onUpdateHouseRules(remaining);
    setSelectedId(remaining[0].id);
    if (activeHouseRulesId === selected.id) {
      onSelectActive(remaining[0].id);
    }
  };

  const updateRule = (ruleId: string, patch: Partial<BalanceRule>) => {
    updateSelected((preset) => ({
      ...preset,
      balanceRules: preset.balanceRules.map((r) => (r.id === ruleId ? { ...r, ...patch } : r)),
    }));
  };

  const activeCostRange: CostRangeRule = selected.costRangeRule ?? createDefaultCostRangeRule();

  const updateCostRange = (patch: Partial<CostRangeRule>) => {
    updateSelected((preset) => {
      const curr = preset.costRangeRule ?? createDefaultCostRangeRule();
      const next = { ...curr, ...patch };
      if (next.minCoins > next.maxCoins) {
        if (patch.minCoins !== undefined) next.maxCoins = next.minCoins;
        else next.minCoins = next.maxCoins;
      }
      return { ...preset, costRangeRule: next };
    });
  };

  const toggleBanCard = (cardId: string) => {
    updateSelected((preset) => {
      const exists = preset.bannedCardIds.includes(cardId);
      return {
        ...preset,
        bannedCardIds: exists
          ? preset.bannedCardIds.filter((id) => id !== cardId)
          : [...preset.bannedCardIds, cardId],
      };
    });
  };

  const banSearchResults = useMemo(() => {
    const q = banQuery.trim().toLowerCase();
    if (!q) return [];
    const bannedSet = new Set(selected.bannedCardIds);
    return ALL_CARDS.filter(
      (c) =>
        !bannedSet.has(c.id) &&
        (c.name.toLowerCase().includes(q) || c.expansionLabel.toLowerCase().includes(q)),
    ).slice(0, 12);
  }, [banQuery, selected.bannedCardIds]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Presets List */}
      <aside className="lg:col-span-4 space-y-3">
        <div className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[var(--felt-gold)]" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
                House Rules
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCreateNew}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--felt-gold)] px-2.5 py-1.5 text-xs font-bold text-[#1f1503] hover:brightness-105 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Rules
            </button>
          </div>
          <p className="text-xs text-[var(--felt-text-muted)]">
            Mix and match any House Rules preset with any Expansion Set.
          </p>

          <div className="space-y-1.5">
            {houseRulesList.map((preset) => {
              const isSelected = preset.id === selected.id;
              const isActive = preset.id === activeHouseRulesId;
              const activeRuleCount = preset.balanceRules.filter((r) => r.enabled).length;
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
                    {activeRuleCount} rule{activeRuleCount === 1 ? '' : 's'} · {preset.bannedCardIds.length} banned · Colony: {preset.colonyRule}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Right Editor */}
      <section className="lg:col-span-8 space-y-4">
        <div className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-5 space-y-5">
          {/* Name & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex-1 min-w-[200px]">
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--felt-text-muted)]">
                  House Rules Name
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
                    name: finalizeName(e.target.value, 'Untitled House Rules'),
                  }))
                }
                className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm font-bold text-white focus:outline-none focus:border-[var(--felt-gold)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-4 sm:pt-5">
              {activeHouseRulesId !== selected.id && (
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
              {houseRulesList.length > 1 && (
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

          {/* Gameplay Balance Rules */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
              Gameplay Balance Rules
            </h3>
            <div className="space-y-2">
              {selected.balanceRules.map((rule) => {
                const isReactionRule = rule.metric === 'reactionIfAttack';
                return (
                  <div
                    key={rule.id}
                    className={`rounded-xl border px-3.5 py-3 flex flex-wrap items-center justify-between gap-3 transition ${
                      rule.enabled
                        ? 'border-white/15 bg-white/8'
                        : 'border-white/8 bg-white/3 opacity-60'
                    }`}
                  >
                    <label className="inline-flex items-center gap-2.5 cursor-pointer min-w-[170px]">
                      <input
                        type="checkbox"
                        checked={rule.enabled}
                        onChange={(e) => updateRule(rule.id, { enabled: e.target.checked })}
                        className="w-4 h-4 rounded accent-[var(--felt-gold)]"
                      />
                      <span className="text-sm font-bold text-white">
                        {METRIC_LABELS[rule.metric]}
                      </span>
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      {!isReactionRule && (
                        <>
                          <select
                            value={rule.comparator}
                            disabled={!rule.enabled}
                            onChange={(e) =>
                              updateRule(rule.id, {
                                comparator: e.target.value as BalanceComparator,
                                count: e.target.value === 'none' ? 0 : Math.max(1, rule.count),
                              })
                            }
                            className="rounded-lg border border-white/15 bg-[#0d2442] px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none"
                          >
                            <option value="atLeast">At least</option>
                            <option value="atMost">At most</option>
                            <option value="none">None (0)</option>
                          </select>

                          {rule.comparator !== 'none' && (
                            <div className="inline-flex items-center rounded-lg border border-white/15 bg-black/25">
                              <button
                                type="button"
                                disabled={!rule.enabled || rule.count <= 1}
                                onClick={() =>
                                  updateRule(rule.id, { count: Math.max(1, rule.count - 1) })
                                }
                                className="p-1.5 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                                aria-label="Decrease count"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-7 text-center text-xs font-bold text-white">
                                {rule.count}
                              </span>
                              <button
                                type="button"
                                disabled={!rule.enabled || rule.count >= 6}
                                onClick={() =>
                                  updateRule(rule.id, { count: Math.min(6, rule.count + 1) })
                                }
                                className="p-1.5 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                                aria-label="Increase count"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </>
                      )}

                      {/* Required vs Preferred toggle */}
                      <div className="inline-flex rounded-lg border border-white/15 bg-black/25 p-0.5 text-[11px]">
                        {(['required', 'preferred'] as RulePriority[]).map((prio) => (
                          <button
                            key={prio}
                            type="button"
                            disabled={!rule.enabled}
                            onClick={() => updateRule(rule.id, { priority: prio })}
                            className={`rounded-md px-2.5 py-1 font-bold transition cursor-pointer ${
                              rule.priority === prio
                                ? prio === 'required'
                                  ? 'bg-rose-500/80 text-white'
                                  : 'bg-[var(--felt-gold)] text-[#1f1503]'
                                : 'text-[var(--felt-text-muted)] hover:text-white'
                            }`}
                          >
                            {prio === 'required' ? 'Required' : 'Preferred'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cost Range / Distribution Rule */}
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
              Cost Range (Pure Coin Costs)
            </h3>
            <div
              className={`rounded-xl border px-3.5 py-3 space-y-3 transition ${
                activeCostRange.enabled
                  ? 'border-white/15 bg-white/8'
                  : 'border-white/8 bg-white/3 opacity-65'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeCostRange.enabled}
                    onChange={(e) => updateCostRange({ enabled: e.target.checked })}
                    className="w-4 h-4 rounded accent-[var(--felt-gold)]"
                  />
                  <span className="text-sm font-bold text-white">Enable Cost Range Rule</span>
                </label>

                <div className="inline-flex rounded-lg border border-white/15 bg-black/25 p-0.5 text-[11px]">
                  {(['required', 'preferred'] as RulePriority[]).map((prio) => (
                    <button
                      key={prio}
                      type="button"
                      disabled={!activeCostRange.enabled}
                      onClick={() => updateCostRange({ priority: prio })}
                      className={`rounded-md px-2.5 py-1 font-bold transition cursor-pointer ${
                        activeCostRange.priority === prio
                          ? prio === 'required'
                            ? 'bg-rose-500/80 text-white'
                            : 'bg-[var(--felt-gold)] text-[#1f1503]'
                          : 'text-[var(--felt-text-muted)] hover:text-white'
                      }`}
                    >
                      {prio === 'required' ? 'Required' : 'Preferred'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex flex-wrap rounded-xl border border-white/15 bg-black/25 p-1 text-xs gap-0.5">
                  {COST_RANGE_MODES.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      disabled={!activeCostRange.enabled}
                      onClick={() => updateCostRange({ mode: m.value })}
                      className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                        activeCostRange.mode === m.value
                          ? 'bg-[var(--felt-gold)] text-[#1f1503]'
                          : 'text-[var(--felt-text-muted)] hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <label className="inline-flex items-center gap-1.5">
                    <span className="text-[var(--felt-text-muted)]">From</span>
                    <select
                      disabled={!activeCostRange.enabled}
                      value={activeCostRange.minCoins}
                      onChange={(e) => updateCostRange({ minCoins: Number(e.target.value) })}
                      className="rounded-lg border border-white/15 bg-[#0d2442] px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none"
                    >
                      {COIN_RANGE_VALUES.map((v) => (
                        <option key={v} value={v}>
                          {v} Coins
                        </option>
                      ))}
                    </select>
                  </label>
                  <span className="text-[var(--felt-text-muted)]">to</span>
                  <select
                    disabled={!activeCostRange.enabled}
                    value={activeCostRange.maxCoins}
                    onChange={(e) => updateCostRange({ maxCoins: Number(e.target.value) })}
                    className="rounded-lg border border-white/15 bg-[#0d2442] px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none"
                    aria-label="Maximum Coin cost"
                  >
                    {COIN_RANGE_VALUES.map((v) => (
                      <option key={v} value={v}>
                        {v} Coins
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-[var(--felt-text-muted)]">
                {activeCostRange.mode === 'cover' &&
                  `Include at least one pure-Coin card at every cost from ${activeCostRange.minCoins} to ${activeCostRange.maxCoins} Coins (other costs, Potions, and Debt are still allowed).`}
                {activeCostRange.mode === 'only' &&
                  `All 10 Kingdom cards must have a pure Coin cost between ${activeCostRange.minCoins} and ${activeCostRange.maxCoins} Coins (no Potions or Debt).`}
                {activeCostRange.mode === 'coverAndOnly' &&
                  `Include at least one pure-Coin card at every cost from ${activeCostRange.minCoins} to ${activeCostRange.maxCoins} Coins, and no cards outside that range.`}
              </p>
            </div>
          </div>

          {/* Base Cards: Platinum/Colony & Shelters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/10">
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
                Platinum & Colony
              </h3>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/15 bg-black/25 p-1">
                {TRI_STATE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSelected((p) => ({ ...p, colonyRule: opt.value }))}
                    className={`rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                      selected.colonyRule === opt.value
                        ? 'bg-[var(--felt-gold)] text-[#1f1503]'
                        : 'text-[var(--felt-text-muted)] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
                Shelters
              </h3>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/15 bg-black/25 p-1">
                {TRI_STATE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateSelected((p) => ({ ...p, sheltersRule: opt.value }))}
                    className={`rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                      selected.sheltersRule === opt.value
                        ? 'bg-[var(--felt-gold)] text-[#1f1503]'
                        : 'text-[var(--felt-text-muted)] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Landscapes Setting */}
          <div className="pt-3 border-t border-white/10 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
              Landscapes (Events, Landmarks, Projects, Ways, Traits)
            </h3>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-xl border border-white/15 bg-black/25 p-1 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    updateSelected((p) => ({
                      ...p,
                      landscapeSettings: { ...p.landscapeSettings, mode: 'official' },
                    }))
                  }
                  className={`rounded-lg px-3 py-1.5 font-bold transition cursor-pointer ${
                    selected.landscapeSettings.mode === 'official'
                      ? 'bg-[var(--felt-gold)] text-[#1f1503]'
                      : 'text-[var(--felt-text-muted)] hover:text-white'
                  }`}
                >
                  Official (Up to {selected.landscapeSettings.count})
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateSelected((p) => ({
                      ...p,
                      landscapeSettings: { ...p.landscapeSettings, mode: 'fixed' },
                    }))
                  }
                  className={`rounded-lg px-3 py-1.5 font-bold transition cursor-pointer ${
                    selected.landscapeSettings.mode === 'fixed'
                      ? 'bg-[var(--felt-gold)] text-[#1f1503]'
                      : 'text-[var(--felt-text-muted)] hover:text-white'
                  }`}
                >
                  Exact Count
                </button>
              </div>

              <div className="inline-flex rounded-xl border border-white/15 bg-black/25 p-1 text-xs">
                {([0, 1, 2] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() =>
                      updateSelected((p) => ({
                        ...p,
                        landscapeSettings: { ...p.landscapeSettings, count: cnt },
                      }))
                    }
                    className={`rounded-lg px-3 py-1.5 font-bold transition cursor-pointer ${
                      selected.landscapeSettings.count === cnt
                        ? 'bg-[var(--felt-gold)] text-[#1f1503]'
                        : 'text-[var(--felt-text-muted)] hover:text-white'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-[var(--felt-text-muted)]">
              Allies and Prophecies are always added automatically whenever a Liaison or Omen card is in the Supply.
            </p>
          </div>

          {/* Banned / Excluded Cards */}
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Ban className="w-4 h-4 text-rose-300" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--felt-gold-bright)]">
                  Banned / Excluded Cards ({selected.bannedCardIds.length})
                </h3>
              </div>
              {selected.bannedCardIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => updateSelected((p) => ({ ...p, bannedCardIds: [] }))}
                  className="text-[11px] font-semibold text-rose-300 hover:text-rose-200 cursor-pointer"
                >
                  Clear all bans
                </button>
              )}
            </div>

            {selected.bannedCardIds.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selected.bannedCardIds.map((id) => {
                  const card = CARD_BY_ID[id];
                  if (!card) return null;
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-950/50 px-2.5 py-1 text-xs font-semibold text-rose-100"
                    >
                      {card.name}
                      <span className="text-[10px] text-rose-300">({card.expansionLabel})</span>
                      <button
                        type="button"
                        onClick={() => toggleBanCard(id)}
                        className="rounded-full p-0.5 hover:bg-white/15 cursor-pointer"
                        aria-label={`Unban ${card.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}

            <div className="relative">
              <Search className="w-4 h-4 text-[var(--felt-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={banQuery}
                onChange={(e) => setBanQuery(e.target.value)}
                placeholder="Search any card to ban (e.g., Possession, Saboteur, Witch)..."
                className="w-full rounded-xl border border-white/15 bg-white/10 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--felt-gold)]"
              />
            </div>

            {banSearchResults.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {banSearchResults.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      toggleBanCard(card.id);
                      setBanQuery('');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 hover:bg-rose-950/50 hover:border-rose-400/40 px-2.5 py-1 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    <Plus className="w-3 h-3 text-rose-300" />
                    {card.name}
                    <span className="text-[10px] text-[var(--felt-text-muted)]">
                      ({card.expansionLabel})
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
