"use client";

import { Award, Calendar, Sparkles, Trophy } from "lucide-react";
import { CATEGORIES } from "@/lib/seed-goals";
import { evaluateBadges } from "@/lib/xp-pace";
import type { Goal } from "@/lib/types";

interface TrophyWallProps {
  goals: Goal[];
  onOpenDetails: (goal: Goal) => void;
}

export function TrophyWall({ goals, onOpenDetails }: TrophyWallProps) {
  const badges = evaluateBadges(goals);
  const completedGoals = goals
    .filter((g) => g.completed)
    .sort((a, b) => {
      const da = a.completedAt ? new Date(a.completedAt).getTime() : 0;
      const db = b.completedAt ? new Date(b.completedAt).getTime() : 0;
      return db - da;
    });

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="space-y-6">
      {/* Badges Grid */}
      <div className="glass-card rounded-3xl p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-400" />
            <h2 className="text-lg font-black text-[var(--text-primary)]">
              أوسمة ٢٠٢٧
            </h2>
          </div>
          <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-0.5 text-xs font-extrabold text-amber-400">
            {unlockedCount} / {badges.length} مفتوح
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {badges.map((badge) => {
            const toneCls =
              badge.tone === "gold"
                ? "border-amber-500/40 bg-amber-500/10"
                : badge.tone === "emerald"
                ? "border-emerald-500/40 bg-emerald-500/10"
                : badge.tone === "rose"
                ? "border-pink-500/40 bg-pink-500/10"
                : "border-violet-500/40 bg-violet-500/10";

            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-3.5 text-center transition ${
                  badge.unlocked
                    ? `${toneCls} shadow-lg`
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 opacity-50 grayscale"
                }`}
              >
                <div className="text-3xl">{badge.icon}</div>
                <h3 className="mt-2 text-xs font-black text-[var(--text-primary)]">
                  {badge.title}
                </h3>
                <p className="mt-1 text-[11px] leading-snug text-[var(--text-secondary)]">
                  {badge.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline of Completed Goals */}
      <div className="glass-card rounded-3xl p-5">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-black text-[var(--text-primary)]">
            سجل الإنجازات ({completedGoals.length})
          </h2>
        </div>

        {completedGoals.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[var(--border-subtle)] p-8 text-center">
            <p className="text-sm font-bold text-[var(--text-secondary)]">
              حائط الأبطال مستني أول إنجاز ليك في ٢٠٢٧ 🔥
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              أول ما تخلص هدف وتوثقه بالصورة والقصة، هيظهر هنا في السجل التاريخي.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {completedGoals.map((goal) => {
              const cat = CATEGORIES[goal.category];
              const dateLabel = goal.completedAt
                ? new Date(goal.completedAt).toLocaleDateString("ar-EG", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : "مكتمل";

              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => onOpenDetails(goal)}
                  className="flex w-full flex-col gap-3 rounded-2xl border border-emerald-500/25 bg-[var(--bg-elevated)]/70 p-4 text-right transition hover:border-emerald-400/50 sm:flex-row sm:items-center"
                >
                  {goal.proofPhoto && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={goal.proofPhoto}
                      alt={goal.title}
                      className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-28"
                    />
                  )}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${cat.badgeClass}`}
                      >
                        {cat.shortLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                        <Calendar className="h-3 w-3" />
                        {dateLabel}
                      </span>
                      <span className="text-[11px] font-extrabold text-amber-400">
                        +{goal.xp} XP
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-sm font-black text-[var(--text-primary)]">
                      {goal.title}
                    </h3>

                    {goal.memoryNote && (
                      <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span>{goal.memoryNote}</span>
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
