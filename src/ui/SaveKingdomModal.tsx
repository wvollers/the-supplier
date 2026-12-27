import { useState } from 'react';
import { BookmarkCheck, CircleMinus, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import type { KingdomRating } from '../types/dominion';
import {
  MAX_NAME_LENGTH,
  MAX_NOTES_LENGTH,
  finalizeName,
  sanitizeNotes,
  sanitizeSingleLineInput,
} from '../utils/validation';

interface SaveKingdomModalProps {
  defaultName: string;
  onSave: (data: { name: string; rating: KingdomRating; notes: string }) => void;
  onClose: () => void;
}

export function SaveKingdomModal({ defaultName, onSave, onClose }: SaveKingdomModalProps) {
  const [name, setName] = useState(defaultName);
  const [rating, setRating] = useState<KingdomRating>('unrated');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: finalizeName(name, defaultName),
      rating,
      notes: sanitizeNotes(notes).trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Save Finalized Kingdom"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-[var(--felt-border-strong)] bg-[#0f2747] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--felt-border)] bg-[#0b1f39]">
          <div className="flex items-center gap-2">
            <BookmarkCheck className="w-4 h-4 text-[var(--felt-gold)]" />
            <h2 className="text-base font-bold text-[var(--felt-gold-bright)]">
              Finalize & Save Kingdom
            </h2>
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

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--felt-text-muted)] mb-1">
              Kingdom Name (Optional)
            </label>
            <input
              type="text"
              maxLength={MAX_NAME_LENGTH}
              value={name}
              onChange={(e) => setName(sanitizeSingleLineInput(e.target.value))}
              placeholder={defaultName}
              autoFocus
              className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--felt-gold)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--felt-text-muted)] mb-1.5">
              Rating (You can change this after playing)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setRating('good')}
                title="Thumbs up"
                aria-label="Thumbs up"
                className={`inline-flex items-center justify-center rounded-xl border py-2.5 transition cursor-pointer ${
                  rating === 'good'
                    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-100'
                    : 'border-white/15 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/10 hover:text-emerald-200'
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setRating('unrated')}
                title="Unrated"
                aria-label="Unrated"
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                  rating === 'unrated'
                    ? 'border-[var(--felt-gold)] bg-[var(--felt-gold)]/20 text-[var(--felt-gold-bright)]'
                    : 'border-white/15 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/10'
                }`}
              >
                <CircleMinus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setRating('bad')}
                title="Thumbs down"
                aria-label="Thumbs down"
                className={`inline-flex items-center justify-center rounded-xl border py-2.5 transition cursor-pointer ${
                  rating === 'bad'
                    ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                    : 'border-white/15 bg-white/5 text-[var(--felt-text-muted)] hover:bg-white/10 hover:text-rose-200'
                }`}
              >
                <ThumbsDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--felt-text-muted)] mb-1">
              Notes (Optional)
            </label>
            <textarea
              maxLength={MAX_NOTES_LENGTH}
              value={notes}
              onChange={(e) => setNotes(sanitizeNotes(e.target.value))}
              rows={3}
              placeholder="e.g., Great Chapel + Village engine, watch out for Witch..."
              className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[var(--felt-gold)] resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-[var(--felt-text-muted)] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl px-4 py-2 text-xs font-bold text-[#1f1503] shadow cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #f9e19b 0%, #e0b24c 55%, #c59129 100%)',
              }}
            >
              Save Kingdom
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
