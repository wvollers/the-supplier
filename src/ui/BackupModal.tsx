import { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Upload, X } from 'lucide-react';
import { createBackupPayload, parseBackupJson } from '../storage/persistence';
import type {
  AppBackupPayload,
  ExpansionSetPreset,
  HouseRulesPreset,
  SavedKingdom,
} from '../types/dominion';

interface BackupModalProps {
  expansionSets: ExpansionSetPreset[];
  houseRules: HouseRulesPreset[];
  savedKingdoms: SavedKingdom[];
  onImport: (payload: AppBackupPayload, mode: 'merge' | 'replace') => void;
  onClose: () => void;
}

export function BackupModal({
  expansionSets,
  houseRules,
  savedKingdoms,
  onImport,
  onClose,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleDownload = () => {
    const payload = createBackupPayload(expansionSets, houseRules, savedKingdoms);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `the-supplier-backup-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setError(null);
    setSuccess('Backup file downloaded.');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseBackupJson(text);
    if (!parsed.ok) {
      setSuccess(null);
      setError(parsed.error);
      return;
    }
    onImport(parsed.payload, importMode);
    setError(null);
    setSuccess(
      `Imported ${parsed.payload.expansionSets.length} Expansion Set(s), ${parsed.payload.houseRules.length} House Rules preset(s), and ${parsed.payload.savedKingdoms.length} Saved Kingdom(s).`,
    );
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Backup and Transfer"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[var(--felt-border-strong)] bg-[#0f2747] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--felt-border)] bg-[#0b1f39]">
          <div>
            <h2 className="text-base font-bold text-[var(--felt-gold-bright)]">
              Backup & Transfer (JSON)
            </h2>
            <p className="text-xs text-[var(--felt-text-muted)]">
              Move your Expansion Sets, House Rules, and Saved Kingdoms between iPad, iPhone, and Mac.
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

        <div className="p-5 space-y-5">
          {/* Export */}
          <div className="rounded-xl border border-white/12 bg-white/5 p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-white">Export Backup</h3>
            <p className="text-xs text-[var(--felt-text-muted)]">
              Currently storing {expansionSets.length} Expansion Set{expansionSets.length === 1 ? '' : 's'},{' '}
              {houseRules.length} House Rules preset{houseRules.length === 1 ? '' : 's'}, and{' '}
              {savedKingdoms.length} Saved Kingdom{savedKingdoms.length === 1 ? '' : 's'}.
            </p>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-[#1f1503] shadow cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #f9e19b 0%, #e0b24c 55%, #c59129 100%)',
              }}
            >
              <Download className="w-4 h-4" />
              Download JSON Backup
            </button>
          </div>

          {/* Import */}
          <div className="rounded-xl border border-white/12 bg-white/5 p-4 space-y-3">
            <h3 className="text-sm font-bold text-white">Import Backup</h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  importMode === 'merge'
                    ? 'border-[var(--felt-gold)] bg-[var(--felt-gold)]/20 text-[var(--felt-gold-bright)]'
                    : 'border-white/15 bg-white/5 text-[var(--felt-text-muted)]'
                }`}
              >
                Merge with existing
              </button>
              <button
                type="button"
                onClick={() => setImportMode('replace')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  importMode === 'replace'
                    ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                    : 'border-white/15 bg-white/5 text-[var(--felt-text-muted)]'
                }`}
              >
                Replace everything
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--felt-border-strong)] bg-white/10 hover:bg-white/15 px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[var(--felt-gold)]" />
              Choose Backup File (.json)
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-400/50 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-400/50 bg-emerald-950/50 px-3.5 py-2.5 text-xs text-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
