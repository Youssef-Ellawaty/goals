"use client";

import { motion } from "framer-motion";
import { Check, Crown, Pin, Sparkles } from "lucide-react";
import { CATEGORIES, DIFFICULTY_LABELS } from "@/lib/seed-goals";
import type { Goal } from "@/lib/types";

interface GoalCardProps {
  goal: Goal;
  onToggleComplete: (goal: Goal) => void;
  onTogglePin: (goal: Goal) => void;
  onOpenDetails: (goal: Goal) => void;
}

export function GoalCard({
  goal,
  onToggleComplete,
  onTogglePin,
  onOpenDetails,
}: GoalCardProps) {
  const cat = CATEGORIES[goal.category];
  const isLegendary = goal.difficulty === "Legendary";
  const subTotal = goal.subSteps.length;
  const subDone = goal.subSteps.filter((s) => s.completed).length;
  const subPercent = subTotal > 0 ? Math.round((subDone / subTotal) * 100) : 0;

  const difficultyBadge =
    goal.difficulty === "Legendary"
      ? "border-amber-500/40 bg-amber-500/15 text-amber-400"
      : goal.difficulty === "Hard"
      ? "border-violet-500/35 bg-violet-500/15 text-violet-300"
      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card group relative flex flex-col justify-between rounded-3xl p-4 transition-all hover:border-[var(--border-strong)] ${
        goal.completed
          ? "border-emerald-500/35 bg-emerald-500/[0.04]"
          : isLegendary
          ? "border-amber-500/30 shadow-[0_0_24px_-12px_rgba(245,158,11,0.35)]"
          : ""
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Check Button */}
        <button
          type="button"
          onClick={() => onToggleComplete(goal)}
          aria-label={goal.completed ? `إلغاء إكمال ${goal.title}` : `إكمال ${goal.title}`}
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border transition-all active:scale-90 ${
            goal.completed
              ? "border-emerald-400 bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/30"
              : "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-transparent hover:border-violet-400"
          }`}
        >
          <Check className="h-4 w-4 stroke-[3]" />
        </button>

        {/* Title & Clickable Body */}
        <button
          type="button"
          onClick={() => onOpenDetails(goal)}
          className="flex-1 text-right"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${cat.badgeClass}`}
            >
              {cat.shortLabel}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${difficultyBadge}`}
            >
              {isLegendary && <Crown className="h-2.5 w-2.5" />}
              {DIFFICULTY_LABELS[goal.difficulty]} • {goal.xp} XP
            </span>
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-secondary)]">
              {goal.quarter}
            </span>
          </div>

          <h3
            className={`mt-2 text-sm font-extrabold leading-snug sm:text-[15px] ${
              goal.completed
                ? "text-[var(--text-muted)] line-through decoration-emerald-500/60"
                : "text-[var(--text-primary)]"
            }`}
          >
            {goal.title}
          </h3>
        </button>

        {/* Pin as Active Quest */}
        <button
          type="button"
          onClick={() => onTogglePin(goal)}
          title={goal.isActiveQuest ? "إزالة من المهام الحالية" : "تثبيت كمهمة حالية"}
          aria-label="تثبيت كمهمة حالية"
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition ${
            goal.isActiveQuest
              ? "border-violet-400/50 bg-violet-500/20 text-violet-300"
              : "border-transparent text-[var(--text-muted)] hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Pin className={`h-4 w-4 ${goal.isActiveQuest ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* Sub-steps Mini Progress or Memory Badge */}
      {(subTotal > 0 || goal.completed) && (
        <button
          type="button"
          onClick={() => onOpenDetails(goal)}
          className="mt-3 w-full text-right"
        >
          {subTotal > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--text-secondary)]">
                <span>الخطوات الفرعية</span>
                <span>
                  {subDone} / {subTotal}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all"
                  style={{ width: `${subPercent}%` }}
                />
              </div>
            </div>
          )}

          {goal.completed && (goal.memoryNote || goal.proofPhoto) && (
            <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
              <Sparkles className="h-3 w-3" />
              <span>محفوظ بالذكريات / إثبات الإنجاز</span>
            </div>
          )}
        </button>
      )}
    </motion.article>
  );
}
