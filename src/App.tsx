import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Bookmark,
  BookmarkPlus,
  CheckCircle2,
  Crown,
  DatabaseBackup,
  Dices,
  LayoutGrid,
  Library,
  LockOpen,
  Sliders,
} from 'lucide-react';
import {
  getCostSortValue,
  getEligibleCardsForExpansionSet,
  getEligibleLandscapesForExpansionSet,
} from './data/catalog';
import { countMetric, evaluateBalanceRules } from './engine/rules';
import {
  replaceDruidBoon,
  replaceLinkedCard,
  swapDruidBoon,
  swapLinkedCard,
  updateBaseCardOverrides,
} from './engine/setup';
import { generateKingdom, replaceCardManually, swapSingleCard } from './engine/solver';
import {
  applyBackup,
  generateId,
  loadAppState,
  saveAppState,
  type PersistedAppState,
} from './storage/persistence';
import type {
  AppBackupPayload,
  ExpansionSetPreset,
  HouseRulesPreset,
  KingdomCard,
  KingdomRating,
  LinkedCardAssignment,
  SavedKingdom,
} from './types/dominion';
import { BackupModal } from './ui/BackupModal';
import { ExpansionSetsView } from './ui/ExpansionSetsView';
import { HouseRulesView } from './ui/HouseRulesView';
import { KingdomCardTile } from './ui/KingdomCardTile';
import { LinkedPickModal } from './ui/LinkedPickModal';
import { ManualPickModal } from './ui/ManualPickModal';
import { SaveKingdomModal } from './ui/SaveKingdomModal';
import { SavedKingdomsView } from './ui/SavedKingdomsView';
import { SetupPanel } from './ui/SetupPanel';

type SortMode = 'expansion' | 'cost' | 'name';
type AppTab = 'table' | 'expansions' | 'rules' | 'saved';

export default function App() {
  const [state, setState] = useState<PersistedAppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<AppTab>('table');
  const [conflicts, setConflicts] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('expansion');
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [manualPickCardId, setManualPickCardId] = useState<string | null>(null);
  const [linkedPickItem, setLinkedPickItem] = useState<LinkedCardAssignment | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);

  const activeExpansionSet = useMemo(
    () =>
      state.expansionSets.find((s) => s.id === state.activeExpansionSetId) ??
      state.expansionSets[0],
    [state.expansionSets, state.activeExpansionSetId],
  );

  const activeHouseRules = useMemo(
    () =>
      state.houseRules.find((r) => r.id === state.activeHouseRulesId) ??
      state.houseRules[0],
    [state.houseRules, state.activeHouseRulesId],
  );

  const kingdom = state.currentKingdom;
  const lockedCardIds = state.lockedCardIds;

  // Persist state to localStorage whenever it changes
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleGenerate = (
    expSet: ExpansionSetPreset = activeExpansionSet,
    rules: HouseRulesPreset = activeHouseRules,
    keepLocked = true,
  ) => {
    const lockedCards: KingdomCard[] =
      keepLocked && kingdom
        ? kingdom.cards.filter((c) => lockedCardIds.includes(c.id))
        : [];

    const result = generateKingdom({
      expansionSet: expSet,
      houseRules: rules,
      lockedCards,
    });

    if (result.ok) {
      setState((prev) => ({
        ...prev,
        currentKingdom: result.kingdom,
        lockedCardIds: keepLocked ? prev.lockedCardIds : [],
      }));
      setConflicts([]);
    } else {
      setConflicts(result.conflicts);
    }
  };

  // Deal an initial kingdom only if none was restored from localStorage
  useEffect(() => {
    if (!state.currentKingdom) {
      handleGenerate(activeExpansionSet, activeHouseRules, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectExpansionSet = (nextId: string, switchToTable = false) => {
    setState((prev) => ({ ...prev, activeExpansionSetId: nextId }));
    setConflicts([]);
    if (switchToTable) setActiveTab('table');
  };

  const handleSelectHouseRules = (nextId: string, switchToTable = false) => {
    const nextRules = state.houseRules.find((r) => r.id === nextId) ?? state.houseRules[0];
    setState((prev) => {
      let nextKingdom = prev.currentKingdom;
      if (nextKingdom) {
        const nextColony =
          nextRules.colonyRule === 'always'
            ? true
            : nextRules.colonyRule === 'never'
              ? false
              : nextKingdom.useColony;
        const nextShelters =
          nextRules.sheltersRule === 'always'
            ? true
            : nextRules.sheltersRule === 'never'
              ? false
              : nextKingdom.useShelters;
        if (nextColony !== nextKingdom.useColony || nextShelters !== nextKingdom.useShelters) {
          nextKingdom = updateBaseCardOverrides(nextKingdom, {
            useColony: nextColony,
            useShelters: nextShelters,
          });
        }
      }
      return { ...prev, activeHouseRulesId: nextId, currentKingdom: nextKingdom };
    });
    setConflicts([]);
    if (switchToTable) setActiveTab('table');
  };

  const handleToggleLock = (cardId: string) => {
    setState((prev) => ({
      ...prev,
      lockedCardIds: prev.lockedCardIds.includes(cardId)
        ? prev.lockedCardIds.filter((id) => id !== cardId)
        : [...prev.lockedCardIds, cardId],
    }));
  };

  const handleRandomSwap = (cardId: string) => {
    if (!kingdom) return;
    const res = swapSingleCard({
      currentKingdom: kingdom,
      cardIdToReplace: cardId,
      expansionSet: activeExpansionSet,
      houseRules: activeHouseRules,
    });

    if (res.ok) {
      setState((prev) => ({
        ...prev,
        currentKingdom: res.kingdom,
        lockedCardIds: prev.lockedCardIds.filter((id) => id !== cardId),
      }));
      setConflicts([]);
      showToast(`Swapped in ${res.swappedIn.name}`);
    } else {
      showToast(res.reason);
    }
  };

  const handleManualReplace = (replacement: KingdomCard) => {
    if (!kingdom || !manualPickCardId) return;
    const next = replaceCardManually({
      currentKingdom: kingdom,
      cardIdToReplace: manualPickCardId,
      replacementCard: replacement,
      expansionSet: activeExpansionSet,
      houseRules: activeHouseRules,
    });
    setState((prev) => ({
      ...prev,
      currentKingdom: next,
      lockedCardIds: prev.lockedCardIds.filter((id) => id !== manualPickCardId),
    }));
    setManualPickCardId(null);
    showToast(`Placed ${replacement.name} into the Supply`);
  };

  const handleToggleColony = () => {
    if (!kingdom) return;
    setState((prev) => ({
      ...prev,
      currentKingdom: prev.currentKingdom
        ? updateBaseCardOverrides(prev.currentKingdom, {
            useColony: !prev.currentKingdom.useColony,
          })
        : null,
    }));
  };

  const handleToggleShelters = () => {
    if (!kingdom) return;
    setState((prev) => ({
      ...prev,
      currentKingdom: prev.currentKingdom
        ? updateBaseCardOverrides(prev.currentKingdom, {
            useShelters: !prev.currentKingdom.useShelters,
          })
        : null,
    }));
  };

  const handleSwapLinkedCard = (kind: LinkedCardAssignment['kind']) => {
    if (!kingdom) return;
    const res = swapLinkedCard(kingdom, kind, activeExpansionSet, activeHouseRules);
    if (res.ok) {
      setState((prev) => ({ ...prev, currentKingdom: res.kingdom }));
      showToast(`Swapped linked card to ${res.swappedIn.name}`);
    } else {
      showToast(res.reason);
    }
  };

  const handleReplaceLinkedCard = (replacement: KingdomCard) => {
    if (!kingdom || !linkedPickItem) return;
    const next = replaceLinkedCard(
      kingdom,
      linkedPickItem.kind,
      replacement,
      activeExpansionSet,
      activeHouseRules,
    );
    setState((prev) => ({ ...prev, currentKingdom: next }));
    setLinkedPickItem(null);
    showToast(`Set ${linkedPickItem.label} to ${replacement.name}`);
  };

  const handleSwapDruidBoon = (boonIndex: number) => {
    if (!kingdom) return;
    const next = swapDruidBoon(kingdom, boonIndex);
    setState((prev) => ({ ...prev, currentKingdom: next }));
  };

  const handleReplaceDruidBoon = (boonIndex: number, newBoon: string) => {
    if (!kingdom) return;
    const next = replaceDruidBoon(kingdom, boonIndex, newBoon);
    setState((prev) => ({ ...prev, currentKingdom: next }));
  };

  const handleSaveKingdom = (data: { name: string; rating: KingdomRating; notes: string }) => {
    if (!kingdom) return;
    const saved: SavedKingdom = {
      id: generateId('kingdom'),
      name: data.name,
      rating: data.rating,
      notes: data.notes,
      savedAt: new Date().toISOString(),
      expansionSetName: activeExpansionSet.name,
      houseRulesName: activeHouseRules.name,
      kingdom,
    };
    setState((prev) => ({
      ...prev,
      savedKingdoms: [saved, ...prev.savedKingdoms],
    }));
    setShowSaveModal(false);
    showToast(`Saved "${saved.name}" to Saved Kingdoms`);
  };

  const handleLoadSavedToTable = (saved: SavedKingdom) => {
    setState((prev) => ({
      ...prev,
      currentKingdom: saved.kingdom,
      lockedCardIds: [],
    }));
    setConflicts([]);
    setActiveTab('table');
    showToast(`Loaded "${saved.name}" onto the table`);
  };

  const handleImportBackup = (payload: AppBackupPayload, mode: 'merge' | 'replace') => {
    setState((prev) => applyBackup(prev, payload, mode));
  };

  const eligibleCardIds = useMemo(
    () => new Set(getEligibleCardsForExpansionSet(activeExpansionSet).map((c) => c.id)),
    [activeExpansionSet],
  );

  const eligibleLandscapeIds = useMemo(
    () => new Set(getEligibleLandscapesForExpansionSet(activeExpansionSet).map((l) => l.id)),
    [activeExpansionSet],
  );

  const missingCollectionItems = useMemo(() => {
    if (!kingdom) return [];
    const missing: string[] = [];
    for (const c of kingdom.cards) {
      if (!eligibleCardIds.has(c.id)) missing.push(c.name);
    }
    for (const l of kingdom.linkedCards) {
      if (!eligibleCardIds.has(l.card.id)) missing.push(`${l.card.name} (${l.label})`);
    }
    for (const ls of kingdom.landscapes) {
      if (!eligibleLandscapeIds.has(ls.id)) missing.push(ls.name);
    }
    if (kingdom.ally && !eligibleLandscapeIds.has(kingdom.ally.id)) {
      missing.push(kingdom.ally.name);
    }
    if (kingdom.prophecy && !eligibleLandscapeIds.has(kingdom.prophecy.id)) {
      missing.push(kingdom.prophecy.name);
    }
    return missing;
  }, [kingdom, eligibleCardIds, eligibleLandscapeIds]);

  const sortedCards = useMemo(() => {
    if (!kingdom) return [];
    const copy = [...kingdom.cards];
    const dir = sortAsc ? 1 : -1;
    if (sortMode === 'expansion') {
      return copy.sort((a, b) => {
        const expDiff = a.expansionLabel.localeCompare(b.expansionLabel);
        if (expDiff !== 0) return expDiff * dir;
        return a.name.localeCompare(b.name) * dir;
      });
    }
    if (sortMode === 'cost') {
      return copy.sort((a, b) => {
        const costDiff = getCostSortValue(a.cost) - getCostSortValue(b.cost);
        if (costDiff !== 0) return costDiff * dir;
        return a.name.localeCompare(b.name);
      });
    }
    return copy.sort((a, b) => a.name.localeCompare(b.name) * dir);
  }, [kingdom, sortMode, sortAsc]);

  const liveRuleEvaluations = useMemo(() => {
    if (!kingdom) return [];
    const evals = [
      ...evaluateBalanceRules(
        kingdom.cards,
        activeHouseRules.balanceRules,
        activeHouseRules.costRangeRule,
      ).evaluations,
    ];
    if (activeHouseRules.colonyRule !== 'official') {
      const want = activeHouseRules.colonyRule === 'always';
      evals.push({
        ruleId: 'rule-colony',
        metric: 'costRange',
        label: want ? 'Platinum & Colony: Always' : 'Platinum & Colony: Never',
        priority: 'required',
        satisfied: kingdom.useColony === want,
        actualCount: kingdom.useColony ? 1 : 0,
        summary: kingdom.useColony ? 'Currently ON' : 'Currently OFF',
      });
    }
    if (activeHouseRules.sheltersRule !== 'official') {
      const want = activeHouseRules.sheltersRule === 'always';
      evals.push({
        ruleId: 'rule-shelters',
        metric: 'costRange',
        label: want ? 'Shelters: Always' : 'Shelters: Never',
        priority: 'required',
        satisfied: kingdom.useShelters === want,
        actualCount: kingdom.useShelters ? 1 : 0,
        summary: kingdom.useShelters ? 'Currently ON' : 'Currently OFF',
      });
    }
    return evals;
  }, [kingdom, activeHouseRules]);

  const mechanicCounts = useMemo(() => {
    if (!kingdom) return null;
    return {
      villages: countMetric(kingdom.cards, 'village'),
      trashers: countMetric(kingdom.cards, 'trashing'),
      plusBuy: countMetric(kingdom.cards, 'plusBuy'),
      draw: countMetric(kingdom.cards, 'draw'),
      attacks: countMetric(kingdom.cards, 'attack'),
      reactions: countMetric(kingdom.cards, 'reactionIfAttack'),
    };
  }, [kingdom]);

  const defaultSaveName = useMemo(() => {
    const label = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    return `Kingdom — ${label}`;
  }, [showSaveModal]);

  return (
    <div className="min-h-screen pb-14">
      {/* Sticky Blue Felt Tabletop Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--felt-border)] bg-[#0b1f39]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setActiveTab('table')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl border border-[var(--felt-border-strong)] bg-gradient-to-br from-[#1d4a7d] to-[#0e2645] flex items-center justify-center shadow-inner">
              <Crown className="w-5 h-5 text-[var(--felt-gold-bright)]" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[var(--felt-text)] leading-none">
                The Supplier
              </h1>
              <p className="text-[11px] text-[var(--felt-gold)] tracking-wide mt-0.5">
                Dominion Kingdom Picker
              </p>
            </div>
          </button>

          {/* Navigation Tabs */}
          <nav className="flex flex-wrap items-center gap-1 rounded-xl border border-white/12 bg-black/25 p-1">
            {(
              [
                ['table', 'Table', LayoutGrid, null],
                ['expansions', 'Collections', Library, null],
                ['rules', 'House Rules', Sliders, null],
                ['saved', 'Saved', Bookmark, state.savedKingdoms.length || null],
              ] as const
            ).map(([tabId, label, Icon, badge]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  activeTab === tabId
                    ? 'bg-[var(--felt-gold)] text-[#1f1503] shadow-sm'
                    : 'text-[var(--felt-text-muted)] hover:text-white hover:bg-white/8'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
                {badge !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                      activeTab === tabId
                        ? 'bg-black/20 text-[#1f1503]'
                        : 'bg-white/12 text-white'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Backup Button */}
          <button
            type="button"
            onClick={() => setShowBackupModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--felt-border)] bg-white/6 hover:bg-white/12 px-3 py-1.5 text-xs font-semibold text-[var(--felt-gold-bright)] transition cursor-pointer"
            title="Export or Import JSON Backup"
          >
            <DatabaseBackup className="w-4 h-4" />
            <span className="hidden sm:inline">Backup</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {activeTab === 'table' && (
          <>
            {/* Table Action & Preset Switcher Bar */}
            <section className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="flex items-center gap-1.5 rounded-xl border border-[var(--felt-border)] bg-white/5 px-2.5 py-1.5 text-xs">
                  <Library className="w-3.5 h-3.5 text-[var(--felt-gold)] shrink-0" />
                  <select
                    value={activeExpansionSet.id}
                    onChange={(e) => handleSelectExpansionSet(e.target.value)}
                    className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
                    aria-label="Active Collection"
                  >
                    {state.expansionSets.map((set) => (
                      <option key={set.id} value={set.id} className="bg-[#0e2440] text-white">
                        {set.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-1.5 rounded-xl border border-[var(--felt-border)] bg-white/5 px-2.5 py-1.5 text-xs">
                  <Sliders className="w-3.5 h-3.5 text-[var(--felt-gold)] shrink-0" />
                  <select
                    value={activeHouseRules.id}
                    onChange={(e) => handleSelectHouseRules(e.target.value)}
                    className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
                    aria-label="Active House Rules"
                  >
                    {state.houseRules.map((hr) => (
                      <option key={hr.id} value={hr.id} className="bg-[#0e2440] text-white">
                        {hr.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {lockedCardIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, lockedCardIds: [] }))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-[var(--felt-text-muted)] hover:bg-white/15 hover:text-white transition cursor-pointer"
                    title="Clear all card locks"
                  >
                    <LockOpen className="w-3.5 h-3.5" />
                    Unlock ({lockedCardIds.length})
                  </button>
                )}

                {kingdom && (
                  <button
                    type="button"
                    onClick={() => setShowSaveModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--felt-border-strong)] bg-white/10 hover:bg-white/18 px-3.5 py-2 text-xs font-bold text-[var(--felt-gold-bright)] transition cursor-pointer"
                  >
                    <BookmarkPlus className="w-4 h-4" />
                    Save Kingdom
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleGenerate(activeExpansionSet, activeHouseRules, true)}
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-[#1f1503] shadow-lg transition active:scale-[0.98] cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, #f9e19b 0%, #e0b24c 55%, #c59129 100%)',
                  }}
                >
                  <Dices className="w-4 h-4" />
                  {lockedCardIds.length > 0 ? 'Reroll Unlocked' : 'Deal Kingdom'}
                </button>
              </div>
            </section>

            {/* Conflict Alert Banner */}
            {conflicts.length > 0 && (
              <div className="rounded-2xl border border-rose-400/50 bg-rose-950/60 p-4 shadow-lg">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-sm font-bold text-rose-100">
                      Required House Rules Conflict
                    </h2>
                    <ul className="mt-1.5 space-y-1 text-xs text-rose-200 list-disc list-inside">
                      {conflicts.map((conflict, idx) => (
                        <li key={idx}>{conflict}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Missing-from-Collection Notice Banner */}
            {missingCollectionItems.length > 0 && (
              <div className="rounded-2xl border border-amber-400/50 bg-amber-950/55 p-4 shadow-lg">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-100">
                    <h2 className="text-sm font-bold text-amber-50">
                      {missingCollectionItems.length} item
                      {missingCollectionItems.length === 1 ? ' is' : 's are'} not in &ldquo;
                      {activeExpansionSet.name}&rdquo;
                    </h2>
                    <p className="mt-1 text-amber-200/95">
                      Missing: <span className="font-semibold">{missingCollectionItems.join(', ')}</span>.
                      Switch your active Collection, click <strong>Deal Kingdom</strong>, or use{' '}
                      <strong>Swap / Pick</strong> on the flagged cards.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Rule Satisfaction, Mechanic Summary & Sort Bar */}
            {kingdom && (
              <section className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {mechanicCounts && (
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--felt-text-muted)]">
                      <span className="rounded-lg bg-white/8 px-2.5 py-1 text-sky-200">
                        {mechanicCounts.villages} +2 Actions
                      </span>
                      <span className="rounded-lg bg-white/8 px-2.5 py-1 text-rose-200">
                        {mechanicCounts.trashers} Trashing
                      </span>
                      <span className="rounded-lg bg-white/8 px-2.5 py-1 text-amber-200">
                        {mechanicCounts.plusBuy} +Buy
                      </span>
                      <span className="rounded-lg bg-white/8 px-2.5 py-1 text-emerald-200">
                        {mechanicCounts.draw} Draw
                      </span>
                      <span className="rounded-lg bg-white/8 px-2.5 py-1 text-red-200">
                        {mechanicCounts.attacks} Attack{mechanicCounts.attacks === 1 ? '' : 's'}
                      </span>
                      {mechanicCounts.reactions > 0 && (
                        <span className="rounded-lg bg-white/8 px-2.5 py-1 text-blue-200">
                          {mechanicCounts.reactions} Reaction
                          {mechanicCounts.reactions === 1 ? '' : 's'}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Sort Mode Selector */}
                  <div className="flex items-center gap-1 rounded-xl border border-white/12 bg-black/20 p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setSortAsc((prev) => !prev)}
                      className="inline-flex items-center justify-center rounded-lg p-1.5 text-[var(--felt-gold)] hover:bg-white/10 transition cursor-pointer"
                      title={
                        sortAsc
                          ? 'Ascending order (click to reverse)'
                          : 'Descending order (click to reverse)'
                      }
                      aria-label={
                        sortAsc
                          ? 'Sort ascending, click to reverse'
                          : 'Sort descending, click to reverse'
                      }
                    >
                      {sortAsc ? (
                        <ArrowUp className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                    {(
                      [
                        ['expansion', 'By Box'],
                        ['cost', 'By Cost'],
                        ['name', 'A–Z'],
                      ] as const
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setSortMode(mode)}
                        className={`rounded-lg px-2.5 py-1 font-semibold transition cursor-pointer ${
                          sortMode === mode
                            ? 'bg-[var(--felt-gold)] text-[#1d1402]'
                            : 'text-[var(--felt-text-muted)] hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {liveRuleEvaluations.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                    {liveRuleEvaluations.map((ev) => {
                      const statusClass = ev.satisfied
                        ? 'border-emerald-400/35 bg-emerald-950/40 text-emerald-200'
                        : ev.priority === 'required'
                          ? 'border-rose-400/50 bg-rose-950/50 text-rose-200'
                          : 'border-amber-400/45 bg-amber-950/45 text-amber-200';
                      return (
                        <span
                          key={ev.ruleId}
                          title={`${ev.priority === 'required' ? 'Required' : 'Preferred'} · ${ev.summary}`}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusClass}`}
                        >
                          {ev.satisfied ? (
                            <CheckCircle2 className="w-3 h-3 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                          )}
                          {ev.label}
                          {!ev.satisfied && (
                            <span className="opacity-80">
                              ({ev.priority === 'required' ? 'override' : 'relaxed'})
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* 10-Card Supply Grid */}
            {kingdom && (
              <section aria-label="Kingdom Supply Cards">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
                  {sortedCards.map((card) => (
                    <KingdomCardTile
                      key={card.id}
                      card={card}
                      locked={lockedCardIds.includes(card.id)}
                      missingFromCollection={!eligibleCardIds.has(card.id)}
                      traitAssignment={kingdom.traitAssignments.find(
                        (t) => t.targetCardId === card.id,
                      )}
                      isObeliskTarget={kingdom.obeliskTargetCardId === card.id}
                      onToggleLock={handleToggleLock}
                      onRandomSwap={handleRandomSwap}
                      onOpenManualPick={(id) => setManualPickCardId(id)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Landscapes, Linked Cards & Setup Checklist */}
            {kingdom && (
              <SetupPanel
                kingdom={kingdom}
                eligibleCardIds={eligibleCardIds}
                eligibleLandscapeIds={eligibleLandscapeIds}
                onToggleColony={handleToggleColony}
                onToggleShelters={handleToggleShelters}
                onSwapLinkedCard={handleSwapLinkedCard}
                onOpenPickLinkedCard={(item) => setLinkedPickItem(item)}
                onSwapDruidBoon={handleSwapDruidBoon}
                onReplaceDruidBoon={handleReplaceDruidBoon}
              />
            )}
          </>
        )}

        {activeTab === 'expansions' && (
          <ExpansionSetsView
            expansionSets={state.expansionSets}
            activeExpansionSetId={state.activeExpansionSetId}
            onUpdateExpansionSets={(next) =>
              setState((prev) => ({ ...prev, expansionSets: next }))
            }
            onSelectActive={(id) => handleSelectExpansionSet(id, true)}
          />
        )}

        {activeTab === 'rules' && (
          <HouseRulesView
            houseRulesList={state.houseRules}
            activeHouseRulesId={state.activeHouseRulesId}
            onUpdateHouseRules={(next) => setState((prev) => ({ ...prev, houseRules: next }))}
            onSelectActive={(id) => handleSelectHouseRules(id, true)}
          />
        )}

        {activeTab === 'saved' && (
          <SavedKingdomsView
            savedKingdoms={state.savedKingdoms}
            onUpdateSaved={(next) => setState((prev) => ({ ...prev, savedKingdoms: next }))}
            onLoadToTable={handleLoadSavedToTable}
          />
        )}
      </main>

      {/* Modals */}
      {kingdom && manualPickCardId && (
        <ManualPickModal
          kingdom={kingdom}
          cardIdToReplace={manualPickCardId}
          expansionSet={activeExpansionSet}
          houseRules={activeHouseRules}
          onSelect={handleManualReplace}
          onClose={() => setManualPickCardId(null)}
        />
      )}

      {kingdom && linkedPickItem && (
        <LinkedPickModal
          kingdom={kingdom}
          linkedItem={linkedPickItem}
          expansionSet={activeExpansionSet}
          houseRules={activeHouseRules}
          onSelect={handleReplaceLinkedCard}
          onClose={() => setLinkedPickItem(null)}
        />
      )}

      {kingdom && showSaveModal && (
        <SaveKingdomModal
          defaultName={defaultSaveName}
          onSave={handleSaveKingdom}
          onClose={() => setShowSaveModal(false)}
        />
      )}

      {showBackupModal && (
        <BackupModal
          expansionSets={state.expansionSets}
          houseRules={state.houseRules}
          savedKingdoms={state.savedKingdoms}
          onImport={handleImportBackup}
          onClose={() => setShowBackupModal(false)}
        />
      )}

      {/* Subtle Bottom Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 rounded-full border border-[var(--felt-border-strong)] bg-[#0b1f39]/95 px-4 py-2 text-xs font-semibold text-[var(--felt-gold-bright)] shadow-2xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
