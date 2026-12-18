import { AlertTriangle, ShieldAlert, X } from 'lucide-react';

interface WorkspaceConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  details?: string[];
  confirmLabel: string;
  destructive?: boolean;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function WorkspaceConfirmModal({
  open,
  title,
  description,
  details = [],
  confirmLabel,
  destructive = false,
  busy = false,
  onCancel,
  onConfirm,
}: WorkspaceConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0B0807]/75">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md bg-[var(--bg-card)] border border-[var(--border-hairline)] shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 bg-[var(--bg-espresso)] text-[#FBF8F3] border-b border-[var(--header-border)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {destructive ? (
              <AlertTriangle className="w-4 h-4 text-[#C69D58]" />
            ) : (
              <ShieldAlert className="w-4 h-4 text-[#C69D58]" />
            )}
            <span className="text-xs font-semibold tracking-[0.14em] uppercase">
              Confirm Google Workspace Action
            </span>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="text-[#CFC4B4] hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <h3 className="font-display text-2xl font-medium text-[var(--text-primary)]">{title}</h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{description}</p>

          {details.length > 0 && (
            <ul className="p-3.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-1.5 text-xs text-[var(--text-primary)]">
              {details.map((line, i) => (
                <li key={i} className="break-words">
                  {line}
                </li>
              ))}
            </ul>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="flex-1 py-3 border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] text-xs font-medium uppercase tracking-[0.12em] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onConfirm}
              className={`flex-1 py-3 text-[#FBF8F3] text-xs font-semibold uppercase tracking-[0.14em] transition-colors disabled:opacity-50 ${
                destructive
                  ? 'bg-[#9E2A2B] hover:bg-[#7D1D1E]'
                  : 'bg-[var(--accent-cognac)] hover:bg-[var(--accent-cognac-hover)]'
              }`}
            >
              {busy ? 'Applying...' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
