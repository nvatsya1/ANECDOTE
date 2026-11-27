import React from 'react';
import { Sparkles, CheckCircle2, Info, X } from 'lucide-react';
import type { CompletenessInfo, NavDestination } from '../types';
import { DESTINATION_GUIDES } from '../data/constants';

export function AnecdoteLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="w-7 h-7 rounded-md bg-[#131923] border border-[#2A3444] flex items-center justify-center shrink-0">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="5" height="5" rx="1" fill="#438DFF" />
          <rect x="9" y="2" width="5" height="5" rx="1" stroke="#F1F4F9" strokeWidth="1.25" />
          <rect x="2" y="9" width="5" height="5" rx="1" stroke="#929BAA" strokeWidth="1.25" />
          <path d="M9.5 11.5H14M11.75 9.25V13.75" stroke="#438DFF" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[13px] font-semibold tracking-[0.14em] text-[#F1F4F9]">ANECDOTE</span>
          <span className="text-[10px] text-[#929BAA] mt-0.5 tracking-tight">Your experiences, remembered.</span>
        </div>
      )}
    </div>
  );
}

export function SampleBadge({ label = 'Sample Data' }: { label?: string }) {
  return (
    <span
      title="Preloaded demonstration record—separate from your personal experiences"
      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded bg-[#D99B26]/10 border border-[#D99B26]/30 text-[#D99B26] shrink-0"
    >
      {label}
    </span>
  );
}

export function OriginBadge({
  kind,
}: {
  kind: 'user' | 'ai-draft' | 'ai-suggested' | 'confirmed';
}) {
  if (kind === 'confirmed') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded bg-[#2E9E6B]/15 border border-[#2E9E6B]/30 text-[#2E9E6B] shrink-0">
        <CheckCircle2 className="w-2.5 h-2.5" />
        Confirmed by You
      </span>
    );
  }
  if (kind === 'ai-suggested') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded bg-[#D99B26]/10 border border-dashed border-[#D99B26]/55 text-[#D99B26] shrink-0">
        <Sparkles className="w-2.5 h-2.5" />
        AI Suggestion · Needs Review
      </span>
    );
  }
  if (kind === 'ai-draft') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded bg-[#438DFF]/10 border border-[#438DFF]/30 text-[#438DFF] shrink-0">
        <Sparkles className="w-2.5 h-2.5" />
        AI Draft
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded bg-[#0E1219] border border-[#222A36] text-[#929BAA] shrink-0">
      Your Facts
    </span>
  );
}

export function CompletenessBadge({ completeness }: { completeness?: CompletenessInfo }) {
  const { score, status } = completeness || { score: 0, status: 'Needs Detail' as const };
  const colorMap = {
    Complete: 'text-[#2E9E6B] bg-[#2E9E6B]/10 border-[#2E9E6B]/30',
    Developing: 'text-[#438DFF] bg-[#438DFF]/10 border-[#438DFF]/30',
    'Needs Detail': 'text-[#D99B26] bg-[#D99B26]/10 border-[#D99B26]/30',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded border tabular-nums ${colorMap[status]}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {score}% · {status}
    </span>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md bg-[#131923] border border-[#222A36] rounded-lg p-6 shadow-2xl">
        <h3 className="text-base font-semibold text-[#F1F4F9]">{title}</h3>
        <p className="text-sm text-[#929BAA] mt-2 leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2.5 mt-6">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 text-xs font-medium text-[#929BAA] hover:text-[#F1F4F9] bg-[#0E1219] border border-[#222A36] rounded-md transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors ${
              danger
                ? 'bg-red-500/90 hover:bg-red-500 text-white'
                : 'bg-[#438DFF] hover:bg-[#357AE8] text-white'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function WorkspaceGuideModal({
  open,
  onClose,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (dest: NavDestination) => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-2xl max-h-[90vh] bg-[#131923] border border-[#222A36] rounded-lg flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-[#0E1219] border-b border-[#222A36] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-[#438DFF]" />
            <h2 className="text-base font-semibold text-[#F1F4F9]">How Anecdote Works</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#929BAA] hover:text-[#F1F4F9] rounded-md hover:bg-[#1A2230]"
            aria-label="Close guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto space-y-5">
          <p className="text-xs text-[#929BAA] leading-relaxed">
            Anecdote turns your real work, academic, and leadership experiences into clear, verifiable interview stories. Every module reads from the same experience library in <span className="text-[#F1F4F9] font-medium">My Archive</span>.
          </p>

          <div>
            <h3 className="text-[11px] uppercase tracking-wider text-[#929BAA] font-semibold mb-2.5">
              The Six Destinations
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DESTINATION_GUIDES.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    onNavigate(d.id);
                    onClose();
                  }}
                  className="p-3 rounded-md bg-[#0E1219] border border-[#222A36] hover:border-[#438DFF]/60 text-left transition-colors"
                >
                  <div className="text-xs font-semibold text-[#F1F4F9]">{d.name}</div>
                  <p className="text-[11px] text-[#929BAA] mt-1 leading-relaxed">{d.summary}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36]">
              <div className="text-xs font-semibold text-[#438DFF] mb-1">AI Extraction & Story Intelligence</div>
              <p className="text-[11px] text-[#929BAA] leading-relaxed">
                AI only organizes facts you explicitly share and highlights what is missing—it never invents metrics, outcomes, or responsibilities.
              </p>
            </div>
            <div className="p-3.5 rounded-md bg-[#0E1219] border border-[#222A36]">
              <div className="text-xs font-semibold text-[#D99B26] mb-1">Competency Confirmation</div>
              <p className="text-[11px] text-[#929BAA] leading-relaxed">
                In Story Map, AI suggestions remain marked as suggestions until you review the evidence and click Confirm.
              </p>
            </div>
          </div>
        </div>
        <div className="px-6 py-3.5 bg-[#0E1219] border-t border-[#222A36] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium bg-[#438DFF] hover:bg-[#357AE8] text-white rounded-md"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}

export function formatRelativeDate(iso: string): string {
  if (!iso) return '';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function estimateSpeakingTime(text: string): { words: number; label: string } {
  const words = (text || '').trim().split(/\s+/).filter(Boolean).length;
  const seconds = Math.round((words / 145) * 60);
  if (words === 0) return { words: 0, label: '0s' };
  if (seconds < 60) return { words, label: `~${seconds}s` };
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return { words, label: `~${m}m ${s < 10 ? '0' : ''}${s}s` };
}
