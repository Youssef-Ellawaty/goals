"use client";

import { RefreshCw, X, Zap } from "lucide-react";
import { ModalDialog } from "./ModalDialog";

interface HypeModalProps {
  open: boolean;
  message: string;
  onNext: () => void;
  onClose: () => void;
}

export function HypeModal({ open, message, onNext, onClose }: HypeModalProps) {
  return (
    <ModalDialog open={open} onClose={onClose} labelledBy="hype-title">
      <div className="glass-card relative overflow-hidden rounded-3xl border border-amber-500/40 bg-[var(--bg-card-solid)] p-6 text-center shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-zinc-950 shadow-lg shadow-amber-500/30">
          <Zap className="h-7 w-7 fill-current" />
        </div>

        <h1 id="hype-title" className="mt-4 text-lg font-black text-amber-400">
          فوق يا لواتي! ⚡
        </h1>

        <p className="mt-3 text-base font-bold leading-relaxed text-[var(--text-primary)]">
          {message}
        </p>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs font-black text-zinc-950"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>رسالة تانية 🔥</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-bold text-[var(--text-primary)]"
          >
            يلا نشتغل!
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
