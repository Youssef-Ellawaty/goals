"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Crown, Flame, Share2, Sparkles, Timer, TrendingUp } from "lucide-react";
import {
  calculateTotalXP,
  getCountdownParts,
  getMotivationalBanner,
  getPaceInfo,
  getRankInfo,
} from "@/lib/xp-pace";
import type { Goal } from "@/lib/types";

interface HeroDashboardProps {
  goals: Goal[];
  onOpenVictory: () => void;
  onShareCard: () => void;
  sharingCard: boolean;
}

export function HeroDashboard({
  goals,
  onOpenVictory,
  onShareCard,
  sharingCard,
}: HeroDashboardProps) {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const initId = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(id);
    };
  }, []);

  const total = goals.length;
  const completedCount = goals.filter((g) => g.completed).length;
  const remaining = Math.max(0, total - completedCount);
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;
  const is100 = total > 0 && completedCount === total;

  const xp = calculateTotalXP(goals);
  const rank = getRankInfo(xp, is100);
  const banner = getMotivationalBanner(percent, remaining);

  const countdown = nowMs ? getCountdownParts(nowMs) : null;
  const pace = nowMs ? getPaceInfo(goals, nowMs) : null;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  const paceBadgeStyle =
    pace?.statusTone === "ahead"
      ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-400"
      : pace?.statusTone === "behind"
      ? "border-rose-500/35 bg-rose-500/15 text-rose-400"
      : "border-violet-500/35 bg-violet-500/15 text-violet-300";

  return (
    <section className="space-y-4">
      <div className="glass-card relative overflow-hidden rounded-3xl p-5 sm:p-6">
        {/* Ambient corner highlight */}
        <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Circular Progress + Title */}
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 140 140">
                <defs>
                  <linearGradient id="heroRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="55%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#F59E0B" />
                  </linearGradient>
                </defs>
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="var(--border-subtle)"
                  strokeWidth="12"
                />
                <motion.circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="url(#heroRingGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black tracking-tight text-[var(--text-primary)]">
                  {percent}%
                </span>
                <span className="text-[11px] font-bold text-[var(--text-secondary)]">
                  {completedCount} / {total} هدف
                </span>
              </div>
            </div>

            <div className="flex-1 text-center sm:text-right">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-extrabold text-amber-400">
                <Crown className="h-3.5 w-3.5" />
                <span>رحلة يوسف اللواتي ٢٠٢٧</span>
              </div>

              <h1 className="mt-2.5 text-2xl font-black tracking-tight text-[var(--text-primary)] sm:text-3xl">
                لواتي × ٢٠٢٧
              </h1>

              {/* Linear Gradient Progress Bar */}
              <div className="mt-3 h-2.5 w-full max-w-md overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-emerald-500 to-amber-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>

              {/* Dynamic Motivational Banner */}
              {is100 ? (
                <button
                  type="button"
                  onClick={onOpenVictory}
                  className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-amber-400/50 bg-gradient-to-r from-amber-500/20 to-violet-500/20 px-4 py-2 text-sm font-extrabold text-amber-300 shadow-lg shadow-amber-500/15 transition hover:scale-[1.01]"
                >
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>{banner}</span>
                </button>
              ) : (
                <p className="mt-3 text-sm font-semibold leading-relaxed text-[var(--text-secondary)]">
                  {banner}
                </p>
              )}
            </div>
          </div>

          {/* Right Side: Live 2027 Countdown & Share */}
          <div className="flex flex-col gap-3 lg:w-80">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Timer className="h-3.5 w-3.5 text-violet-400" />
                  العد التنازلي لنهاية ٢٠٢٧
                </span>
                <span className="text-[10px] text-[var(--text-muted)]">بتوقيت القاهرة</span>
              </div>

              <div className="mt-2.5 grid grid-cols-4 gap-2 text-center" dir="ltr">
                {[
                  { label: "يوم", value: countdown ? String(countdown.days) : "---" },
                  {
                    label: "ساعة",
                    value: countdown ? String(countdown.hours).padStart(2, "0") : "--",
                  },
                  {
                    label: "دقيقة",
                    value: countdown ? String(countdown.minutes).padStart(2, "0") : "--",
                  },
                  {
                    label: "ثانية",
                    value: countdown ? String(countdown.seconds).padStart(2, "0") : "--",
                  },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] py-2"
                  >
                    <div className="text-lg font-black tabular-nums text-[var(--text-primary)]">
                      {unit.value}
                    </div>
                    <div className="text-[10px] font-bold text-[var(--text-muted)]">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onShareCard}
                disabled={sharingCard}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-violet-500/35 bg-violet-500/15 px-4 py-2.5 text-xs font-extrabold text-violet-300 transition hover:bg-violet-500/25 disabled:opacity-60"
              >
                <Share2 className="h-4 w-4" />
                <span>{sharingCard ? "جاري تجهيز البطاقة..." : "بطاقة إنجازي (ستوري)"}</span>
              </button>

              {is100 && (
                <button
                  type="button"
                  onClick={onOpenVictory}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 px-3.5 py-2.5 text-xs font-black text-zinc-950 shadow-lg shadow-amber-500/25"
                >
                  <Crown className="h-4 w-4" />
                  <span>افتح رسالة الإنجاز</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Pace vs. Time Meter + XP & Rank */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Pace Meter */}
        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-extrabold text-[var(--text-primary)]">
                مؤشر الوتيرة
              </h2>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${paceBadgeStyle}`}
            >
              {pace ? pace.statusLabel : "جاري الحساب..."}
            </span>
          </div>

          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[var(--text-secondary)]">
              <span>المُنجز من الأهداف: {percent}%</span>
              <span>اللي عدّى من ٢٠٢٧: {pace ? `${pace.elapsedPercent}%` : "--"}</span>
            </div>
            <div className="relative h-2.5 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
              {pace && (
                <div
                  className="absolute inset-y-0 right-0 bg-zinc-500/35"
                  style={{ width: `${pace.elapsedPercent}%` }}
                  title="نسبة الوقت المنقضي من ٢٠٢٧"
                />
              )}
              <div
                className="relative h-full rounded-full bg-gradient-to-r from-emerald-500 to-violet-500 transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <p className="pt-1 text-xs font-bold text-[var(--text-primary)]">
              {pace ? pace.daysPerGoalText : ""}
            </p>
          </div>
        </div>

        {/* XP, Level & Rank */}
        <div className="glass-card rounded-3xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-extrabold text-[var(--text-primary)]">
                الرتبة والخبرة
              </h2>
            </div>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-0.5 text-xs font-extrabold text-amber-400">
              {rank.title}
            </span>
          </div>

          <div className="mt-3 space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-black text-[var(--text-primary)]">
                {xp.toLocaleString("en-US")}{" "}
                <span className="text-xs font-bold text-violet-400">XP</span>
              </span>
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {rank.nextTitle && rank.nextXp
                  ? `التالي: ${rank.nextTitle} (${rank.nextXp} XP)`
                  : "وصلت لأعلى رتبة في النظام! 👑"}
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-violet-500 to-emerald-400"
                initial={{ width: 0 }}
                animate={{ width: `${rank.progress}%` }}
                transition={{ duration: 0.7 }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
