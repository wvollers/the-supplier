import { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  CircleMinus,
  ClipboardCopy,
  Edit3,
  Play,
  Search,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { formatKingdomAsText } from '../engine/formatText';
import type { KingdomRating, SavedKingdom } from '../types/dominion';
import {
  MAX_NAME_LENGTH,
  MAX_NOTES_LENGTH,
  finalizeName,
  sanitizeNotes,
  sanitizeSingleLineInput,
} from '../utils/validation';
import { getCardVisualTheme } from './cardColors';

interface SavedKingdomsViewProps {
  savedKingdoms: SavedKingdom[];
  onUpdateSaved: (next: SavedKingdom[]) => void;
  onLoadToTable: (saved: SavedKingdom) => void;
}

type FilterRating = 'all' | KingdomRating;

export function SavedKingdomsView({
  savedKingdoms,
  onUpdateSaved,
  onLoadToTable,
}: SavedKingdomsViewProps) {
  const [filter, setFilter] = useState<FilterRating>('all');
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: savedKingdoms.length,
      good: savedKingdoms.filter((k) => k.rating === 'good').length,
      unrated: savedKingdoms.filter((k) => k.rating === 'unrated').length,
      bad: savedKingdoms.filter((k) => k.rating === 'bad').length,
    }),
    [savedKingdoms],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return savedKingdoms.filter((item) => {
      if (filter !== 'all' && item.rating !== filter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.expansionSetName.toLowerCase().includes(q) ||
        item.houseRulesName.toLowerCase().includes(q) ||
        item.kingdom.cards.some((c) => c.name.toLowerCase().includes(q)) ||
        item.kingdom.landscapes.some((l) => l.name.toLowerCase().includes(q))
      );
    });
  }, [savedKingdoms, filter, query]);

  const setRating = (id: string, rating: KingdomRating) => {
    onUpdateSaved(savedKingdoms.map((k) => (k.id === id ? { ...k, rating } : k)));
  };

  const startEditing = (item: SavedKingdom) => {
    setEditingId(item.id);
    setDraftName(item.name);
    setDraftNotes(item.notes);
  };

  const commitEdit = (id: string) => {
    onUpdateSaved(
      savedKingdoms.map((k) =>
        k.id === id
          ? { ...k, name: finalizeName(draftName, k.name), notes: sanitizeNotes(draftNotes).trim() }
          : k,
      ),
    );
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    onUpdateSaved(savedKingdoms.filter((k) => k.id !== id));
  };

  const handleCopy = async (item: SavedKingdom) => {
    const text = formatKingdomAsText(item.kingdom, item.name);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1800);
  };

  return (
    <div className="space-y-4">
      {/* Filter & Search Bar */}
      <div className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              filter === 'all'
                ? 'border-[var(--felt-gold)] bg-[var(--felt-gold)] text-[#1f1503]'
                : 'border-white/12 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/10'
            }`}
          >
            All
            <span className="rounded-full bg-black/25 px-1.5 py-0.5 text-[10px] leading-none">
              {counts.all}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilter('good')}
            title="Filter by Thumbs Up"
            aria-label="Filter by Thumbs Up"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              filter === 'good'
                ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                : 'border-white/12 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/10 hover:text-emerald-200'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span className="rounded-full bg-black/25 px-1.5 py-0.5 text-[10px] leading-none">
              {counts.good}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilter('unrated')}
            title="Filter by Unrated"
            aria-label="Filter by Unrated"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              filter === 'unrated'
                ? 'border-[var(--felt-gold)] bg-[var(--felt-gold)] text-[#1f1503]'
                : 'border-white/12 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/10 hover:text-white'
            }`}
          >
            <CircleMinus className="w-3.5 h-3.5" />
            <span className="rounded-full bg-black/25 px-1.5 py-0.5 text-[10px] leading-none">
              {counts.unrated}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilter('bad')}
            title="Filter by Thumbs Down"
            aria-label="Filter by Thumbs Down"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              filter === 'bad'
                ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                : 'border-white/12 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/10 hover:text-rose-200'
            }`}
          >
            <ThumbsDown className="w-3.5 h-3.5" />
            <span className="rounded-full bg-black/25 px-1.5 py-0.5 text-[10px] leading-none">
              {counts.bad}
            </span>
          </button>
        </div>

        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-[var(--felt-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved kingdoms, cards, or notes..."
            className="w-full rounded-xl border border-white/15 bg-white/10 pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--felt-gold)]"
          />
        </div>
      </div>

      {/* Saved List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-10 text-center space-y-2">
          <Bookmark className="w-8 h-8 text-[var(--felt-gold)] mx-auto opacity-80" />
          <p className="text-sm font-bold text-white">
            {savedKingdoms.length === 0
              ? 'No saved kingdoms yet'
              : 'No saved kingdoms match this filter'}
          </p>
          <p className="text-xs text-[var(--felt-text-muted)]">
            {savedKingdoms.length === 0
              ? 'Deal a kingdom on the Table tab and click "Save Kingdom" to store it here, then rate it with thumbs up or thumbs down after playing.'
              : 'Try switching the rating filter or clearing your search.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const isEditing = editingId === item.id;
            const dateStr = new Date(item.savedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[var(--felt-border)] bg-[var(--felt-surface)] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-3">
                  {/* Top Row: Title + Rating Switcher */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      {isEditing ? (
                        <input
                          type="text"
                          maxLength={MAX_NAME_LENGTH}
                          value={draftName}
                          onChange={(e) => setDraftName(sanitizeSingleLineInput(e.target.value))}
                          className="w-full rounded-lg border border-[var(--felt-gold)] bg-white/10 px-2.5 py-1 text-sm font-bold text-white focus:outline-none"
                        />
                      ) : (
                        <h3 className="text-base font-bold text-white truncate">{item.name}</h3>
                      )}
                      <p className="text-[11px] text-[var(--felt-text-muted)] mt-0.5">
                        {dateStr} · {item.expansionSetName} · {item.houseRulesName}
                      </p>
                    </div>

                    {/* 1-Tap Rating Icon Pills */}
                    <div className="inline-flex rounded-xl border border-white/15 bg-black/25 p-0.5">
                      <button
                        type="button"
                        onClick={() => setRating(item.id, 'good')}
                        className={`inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                          item.rating === 'good'
                            ? 'bg-emerald-500/80 text-white shadow-sm'
                            : 'text-[var(--felt-text-muted)] hover:text-emerald-200'
                        }`}
                        title="Thumbs up"
                        aria-label="Thumbs up"
                      >
                        <ThumbsUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRating(item.id, 'unrated')}
                        className={`inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                          item.rating === 'unrated'
                            ? 'bg-[var(--felt-gold)] text-[#1f1503] shadow-sm'
                            : 'text-[var(--felt-text-muted)] hover:text-white'
                        }`}
                        title="Unrated"
                        aria-label="Unrated"
                      >
                        <CircleMinus className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRating(item.id, 'bad')}
                        className={`inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                          item.rating === 'bad'
                            ? 'bg-rose-500/80 text-white shadow-sm'
                            : 'text-[var(--felt-text-muted)] hover:text-rose-200'
                        }`}
                        title="Thumbs down"
                        aria-label="Thumbs down"
                      >
                        <ThumbsDown className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Notes */}
                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        maxLength={MAX_NOTES_LENGTH}
                        value={draftNotes}
                        onChange={(e) => setDraftNotes(sanitizeNotes(e.target.value))}
                        rows={2}
                        placeholder="Add notes about how this kingdom played..."
                        className="w-full rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[var(--felt-gold)] resize-none"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => commitEdit(item.id)}
                          className="rounded-lg bg-[var(--felt-gold)] px-3 py-1 text-xs font-bold text-[#1f1503] cursor-pointer"
                        >
                          Save Notes
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border border-white/15 px-3 py-1 text-xs font-semibold text-[var(--felt-text-muted)] hover:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    item.notes && (
                      <p className="rounded-xl bg-black/20 border border-white/8 px-3 py-2 text-xs text-slate-200 italic">
                        &ldquo;{item.notes}&rdquo;
                      </p>
                    )
                  )}

                  {/* Compact Color-Coded 10-Card Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {item.kingdom.cards.map((card) => {
                      const theme = getCardVisualTheme(card.types);
                      return (
                        <span
                          key={card.id}
                          className="rounded-md border px-2 py-0.5 text-[11px] font-semibold"
                          style={{
                            background: theme.bodyBg,
                            borderColor: theme.borderColor,
                            color: theme.bodyText,
                          }}
                        >
                          {card.name}
                        </span>
                      );
                    })}
                    {item.kingdom.landscapes.map((l) => (
                      <span
                        key={l.id}
                        className="rounded-md border border-purple-300/40 bg-purple-950/60 px-2 py-0.5 text-[11px] font-semibold text-purple-100"
                      >
                        {l.landscapeType}: {l.name}
                      </span>
                    ))}
                    {item.kingdom.useColony && (
                      <span className="rounded-md border border-amber-300/40 bg-amber-950/50 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                        Colony
                      </span>
                    )}
                    {item.kingdom.useShelters && (
                      <span className="rounded-md border border-emerald-300/40 bg-emerald-950/50 px-2 py-0.5 text-[11px] font-semibold text-emerald-200">
                        Shelters
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => onLoadToTable(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-[#1f1503] shadow cursor-pointer"
                    style={{
                      background: 'linear-gradient(135deg, #f9e19b 0%, #e0b24c 55%, #c59129 100%)',
                    }}
                  >
                    <Play className="w-3.5 h-3.5" />
                    Load onto Table
                  </button>

                  <div className="flex items-center gap-1.5">
                    {!isEditing && (
                      <button
                        type="button"
                        onClick={() => startEditing(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 hover:bg-white/12 px-2.5 py-1.5 text-xs font-semibold text-[var(--felt-text-muted)] hover:text-white cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Notes
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 hover:bg-white/12 px-2.5 py-1.5 text-xs font-semibold text-[var(--felt-text-muted)] hover:text-white cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <ClipboardCopy className="w-3.5 h-3.5" />
                      )}
                      {copiedId === item.id ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-950/35 hover:bg-rose-950/65 px-2.5 py-1.5 text-xs font-semibold text-rose-200 cursor-pointer"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
