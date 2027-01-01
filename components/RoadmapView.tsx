"use client";

import { Check, Crown } from "lucide-react";
import { CATEGORIES, QUARTERS } from "@/lib/seed-goals";
import type { Goal, Quarter } from "@/lib/types";

interface RoadmapViewProps {
  goals: Goal[];
  onReassignQuarter: (goalId: string, quarter: Quarter) => void;
  onToggleComplete: (goal: Goal) => void;
  onOpenDetails: (goal: Goal) => void;
}

export function RoadmapView({
  goals,
  onReassignQuarter,
  onToggleComplete,
  onOpenDetails,
}: RoadmapViewProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-black text-[var(--text-primary)]">
            خريطة ٢٠٢٧ الربع سنوية
          </h2>
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            وزّع أهدافك على أرباع السنة عشان تضمن إنك ماشي بإيقاع ثابت.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {QUARTERS.map((q) => {
          const qGoals = goals.filter((g) => g.quarter === q.id);
          const doneCount = qGoals.filter((g) => g.completed).length;
          const pct = qGoals.length > 0 ? Math.round((doneCount / qGoals.length) * 100) : 0;

          return (
            <div
              key={q.id}
              className="glass-card flex flex-col rounded-3xl p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-[var(--text-primary)]">
                    {q.label}
                  </h3>
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {q.months}
                  </span>
                </div>
                <span className="rounded-full border border-violet-500/30 bg-violet-500/15 px-2.5 py-0.5 text-xs font-extrabold text-violet-300">
                  {doneCount}/{qGoals.length}
                </span>
              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="mt-4 flex-1 space-y-2.5">
                {qGoals.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-4 text-center text-xs text-[var(--text-muted)]">
                    مفيش أهداف في {q.id} حالياً
                  </p>
                ) : (
                  qGoals.map((goal) => {
                    const cat = CATEGORIES[goal.category];
                    return (
                      <div
                        key={goal.id}
                        className={`rounded-2xl border p-3 transition ${
                          goal.completed
                            ? "border-emerald-500/30 bg-emerald-500/[0.05]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleComplete(goal)}
                            aria-label={`تبديل ${goal.title}`}
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              goal.completed
                                ? "border-emerald-400 bg-emerald-500 text-zinc-950"
                                : "border-[var(--border-strong)]"
                            }`}
                          >
                            {goal.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenDetails(goal)}
                            className="flex-1 text-right"
                          >
                            <p
                              className={`text-xs font-bold leading-snug ${
                                goal.completed
                                  ? "text-[var(--text-muted)] line-through"
                                  : "text-[var(--text-primary)]"
                              }`}
                            >
                              {goal.title}
                            </p>
                          </button>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${cat.badgeClass}`}
                            >
                              {cat.shortLabel}
                            </span>
                            {goal.difficulty === "Legendary" && (
                              <Crown className="h-3.5 w-3.5 text-amber-400" />
                            )}
                          </div>

                          <select
                            aria-label={`نقل ${goal.title} لربع آخر`}
                            value={goal.quarter}
                            onChange={(e) =>
                              onReassignQuarter(goal.id, e.target.value as Quarter)
                            }
                            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-secondary)] outline-none"
                          >
                            {QUARTERS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.id}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
