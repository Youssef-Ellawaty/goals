"use client";

import { Crown, Sparkles, X } from "lucide-react";
import { VICTORY_MESSAGE } from "@/lib/xp-pace";
import { ModalDialog } from "./ModalDialog";

interface VictoryModalProps {
  open: boolean;
  onClose: () => void;
  onReplayFireworks: () => void;
}

export function VictoryModal({
  open,
  onClose,
  onReplayFireworks,
}: VictoryModalProps) {
  return (
    <ModalDialog open={open} onClose={onClose} labelledBy="victory-title">
      <div className="glass-card relative overflow-hidden rounded-3xl border border-amber-400/50 bg-[var(--bg-card-solid)] p-6 text-center shadow-[0_0_60px_-15px_rgba(245,158,11,0.5)] sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-zinc-950 shadow-xl shadow-amber-500/30">
          <Crown className="h-8 w-8" />
        </div>

        <h1
          id="victory-title"
          className="mt-4 text-2xl font-black text-amber-400"
        >
          تم ختم ٢٠٢٧ بنجاح! 👑
        </h1>

        <p className="mt-4 whitespace-pre-line text-sm font-semibold leading-loose text-[var(--text-primary)]">
          {VICTORY_MESSAGE}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReplayFireworks}
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 px-5 py-2.5 text-xs font-black text-zinc-950 shadow-lg shadow-amber-500/25"
          >
            <Sparkles className="h-4 w-4" />
            <span>احتفل تاني 🎆</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-2.5 text-xs font-bold text-[var(--text-primary)]"
          >
            إغلاق
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
