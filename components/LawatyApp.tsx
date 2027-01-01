"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import {
  Flame,
  Lock,
  LogIn,
  LogOut,
  Pin,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useGoalsSync } from "@/hooks/useGoalsSync";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { CATEGORIES } from "@/lib/seed-goals";
import { shareOrDownloadStoryCard } from "@/lib/share-card";
import { playChime, triggerHaptic } from "@/lib/sound";
import type { AppTab, CategoryId, Goal, Quarter } from "@/lib/types";
import {
  calculateTotalXP,
  getPaceInfo,
  getRankInfo,
  HYPE_MESSAGES,
} from "@/lib/xp-pace";
import { AddGoalModal } from "./AddGoalModal";
import { BottomNav } from "./BottomNav";
import { GoalCard } from "./GoalCard";
import { GoalModal } from "./GoalModal";
import { HeroDashboard } from "./HeroDashboard";
import { HypeModal } from "./HypeModal";
import { Navbar } from "./Navbar";
import { RoadmapView } from "./RoadmapView";
import { SettingsDrawer } from "./SettingsDrawer";
import { TrophyWall } from "./TrophyWall";
import { VictoryModal } from "./VictoryModal";

function fireGoalConfetti() {
  confetti({
    particleCount: 70,
    spread: 65,
    origin: { y: 0.7 },
    colors: ["#8B5CF6", "#10B981", "#F59E0B", "#FFFFFF"],
  });
}

function fireCategoryConfetti() {
  confetti({
    particleCount: 130,
    spread: 90,
    origin: { y: 0.6 },
    colors: ["#F59E0B", "#FBBF24", "#10B981", "#8B5CF6"],
  });
}

function fireGrandFireworks() {
  const duration = 2200;
  const end = Date.now() + duration;

  const frame = () => {
    confetti({
      particleCount: 40,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.65 },
      colors: ["#F59E0B", "#8B5CF6", "#10B981"],
    });
    confetti({
      particleCount: 40,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.65 },
      colors: ["#F59E0B", "#8B5CF6", "#10B981"],
    });
    if (Date.now() < end) {
      window.requestAnimationFrame(frame);
    }
  };
  frame();
}

export function LawatyApp() {
  const {
    user,
    authLoading,
    authError,
    isUnauthorizedOwner,
    isFirebaseConfigured,
    useLocalPreview,
    setUseLocalPreview,
    goals,
    goalsLoaded,
    meta,
    syncStatus,
    signInWithGoogle,
    signOutUser,
    updateGoal,
    addGoal,
    deleteGoal,
    toggleSound,
    importGoals,
  } = useGoalsSync();

  const {
    canInstall,
    showIOSHint,
    setShowIOSHint,
    promptInstall,
  } = usePWAInstall();

  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const [hypeOpen, setHypeOpen] = useState(false);
  const [hypeIdx, setHypeIdx] = useState(0);
  const [localBannerDismissed, setLocalBannerDismissed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [sharingCard, setSharingCard] = useState(false);

  // Filters for Goals tab
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "done">("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("action") === "add") {
        setShowAddModal(true);
      }
      const tab = params.get("tab") as AppTab | null;
      if (tab && ["home", "goals", "roadmap", "trophies"].includes(tab)) {
        setActiveTab(tab);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const showToastMessage = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3500);
  }, []);

  const selectedGoal = useMemo(
    () => goals.find((g) => g.id === selectedGoalId) ?? null,
    [goals, selectedGoalId]
  );

  const activeQuests = useMemo(
    () => goals.filter((g) => g.isActiveQuest).slice(0, 3),
    [goals]
  );

  const filteredGoals = useMemo(() => {
    return goals.filter((g) => {
      if (categoryFilter !== "all" && g.category !== categoryFilter) return false;
      if (statusFilter === "active" && g.completed) return false;
      if (statusFilter === "done" && !g.completed) return false;
      if (
        searchQuery.trim() &&
        !g.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [goals, categoryFilter, statusFilter, searchQuery]);

  const handleToggleComplete = useCallback(
    async (goal: Goal) => {
      const nextCompleted = !goal.completed;
      const patch: Partial<Goal> = {
        completed: nextCompleted,
        completedAt: nextCompleted ? new Date().toISOString() : null,
      };
      await updateGoal(goal.id, patch);

      if (nextCompleted) {
        triggerHaptic(40);
        const simulatedGoals = goals.map((g) =>
          g.id === goal.id ? { ...g, ...patch } : g
        );
        const allDone =
          simulatedGoals.length > 0 && simulatedGoals.every((g) => g.completed);
        const catGoals = simulatedGoals.filter((g) => g.category === goal.category);
        const catDone = catGoals.length > 0 && catGoals.every((g) => g.completed);

        if (allDone) {
          playChime("victory", meta.soundEnabled);
          fireGrandFireworks();
          setShowVictory(true);
        } else if (catDone) {
          playChime("victory", meta.soundEnabled);
          fireCategoryConfetti();
          showToastMessage(
            `عاش يا وحش! قفّلت قسم "${CATEGORIES[goal.category].shortLabel}" بالكامل 🏆`
          );
        } else {
          playChime("goal", meta.soundEnabled);
          fireGoalConfetti();
        }
      }
    },
    [goals, meta.soundEnabled, showToastMessage, updateGoal]
  );

  const handleTogglePin = useCallback(
    async (goal: Goal) => {
      if (!goal.isActiveQuest) {
        const currentPinned = goals.filter((g) => g.isActiveQuest).length;
        if (currentPinned >= 3) {
          showToastMessage("أقصى حد ٣ مهام حالية عشان تفضل مركز يا بطل!");
          return;
        }
      }
      await updateGoal(goal.id, { isActiveQuest: !goal.isActiveQuest });
    },
    [goals, showToastMessage, updateGoal]
  );

  const handleToggleSubStep = useCallback(
    async (goal: Goal, subStepId: string) => {
      let becameDone = false;
      const nextSubs = goal.subSteps.map((s) => {
        if (s.id !== subStepId) return s;
        becameDone = !s.completed;
        return { ...s, completed: !s.completed };
      });
      await updateGoal(goal.id, { subSteps: nextSubs });
      if (becameDone) {
        triggerHaptic(20);
        playChime("substep", meta.soundEnabled);
      }
    },
    [meta.soundEnabled, updateGoal]
  );

  const handleReassignQuarter = useCallback(
    async (goalId: string, quarter: Quarter) => {
      await updateGoal(goalId, { quarter });
    },
    [updateGoal]
  );

  const handleOpenHype = () => {
    setHypeIdx(Math.floor(Math.random() * HYPE_MESSAGES.length));
    setHypeOpen(true);
    playChime("hype", meta.soundEnabled);
  };

  const handleNextHype = () => {
    setHypeIdx((prev) => (prev + 1) % HYPE_MESSAGES.length);
    playChime("hype", meta.soundEnabled);
  };

  const handleShareCard = async () => {
    setSharingCard(true);
    try {
      const completed = goals.filter((g) => g.completed);
      const total = goals.length;
      const percent = total > 0 ? Math.round((completed.length / total) * 100) : 0;
      const xp = calculateTotalXP(goals);
      const rank = getRankInfo(xp, total > 0 && completed.length === total);
      const pace = getPaceInfo(goals, Date.now());

      const result = await shareOrDownloadStoryCard({
        percent,
        completedCount: completed.length,
        totalCount: total,
        xp,
        rankTitle: rank.title,
        daysLeft: pace.daysLeft,
        highlightedGoals: completed.slice(0, 4),
      });

      showToastMessage(
        result === "shared"
          ? "تمت مشاركة بطاقة إنجازك بنجاح! 🔥"
          : "تم تحميل بطاقة إنجازك (PNG) بنجاح! 📸"
      );
    } catch {
      showToastMessage("حصلت مشكلة أثناء إنشاء البطاقة، جرب تاني.");
    } finally {
      setSharingCard(false);
    }
  };

  // Loading state
  if (authLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <div className="glass-card flex flex-col items-center gap-3 rounded-3xl p-8 text-center">
          <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-emerald-500 text-white">
            <Flame className="h-6 w-6" />
          </div>
          <p className="text-sm font-extrabold text-[var(--text-primary)]">
            جاري تجهيز نظام ٢٠٢٧...
          </p>
        </div>
      </div>
    );
  }

  // Unauthorized Owner Screen
  if (isUnauthorizedOwner) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <div className="glass-card max-w-md rounded-3xl border border-rose-500/40 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-black text-[var(--text-primary)]">
            الوصول لصاحب الرحلة فقط
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            الحساب المسجل حالياً ({user?.email}) غير مصرح له بالدخول لنظام أهداف
            يوسف اللواتي ٢٠٢٧.
          </p>
          <button
            type="button"
            onClick={signOutUser}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-2.5 text-xs font-extrabold text-white"
          >
            <LogOut className="h-4 w-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>
    );
  }

  // Google Sign-In Gate when Firebase is configured & user not signed in
  if (isFirebaseConfigured && !user && !useLocalPreview) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <div className="glass-card max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-emerald-500 text-white shadow-xl shadow-violet-500/25">
            <Flame className="h-8 w-8" />
          </div>
          <h1 className="mt-5 text-2xl font-black text-[var(--text-primary)]">
            أهلاً بك في نظام ٢٠٢٧
          </h1>
          <p className="mt-2 text-xs font-semibold leading-relaxed text-[var(--text-secondary)]">
            سجّل دخولك بحساب Google عشان أهدافك وخطواتك والصور تتزامن لايف بين
            الموبايل واللابتوب وتشتغل أوفلاين كمان.
          </p>

          {authError && (
            <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs font-bold text-rose-400">
              {authError}
            </p>
          )}

          <button
            type="button"
            onClick={signInWithGoogle}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-emerald-600 py-3 text-sm font-black text-white shadow-lg shadow-violet-500/25 transition hover:brightness-110"
          >
            <LogIn className="h-4 w-4" />
            <span>تسجيل الدخول بـ Google</span>
          </button>

          <button
            type="button"
            onClick={() => setUseLocalPreview(true)}
            className="mt-3 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            متابعة في الوضع المحلي مؤقتاً
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh pb-24 md:pb-12">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        syncStatus={syncStatus}
        onOpenHype={handleOpenHype}
        onOpenSettings={() => setShowSettings(true)}
        canInstall={canInstall}
        onInstallClick={promptInstall}
        showIOSHint={showIOSHint}
        onCloseIOSHint={() => setShowIOSHint(false)}
      />

      {/* Graceful Local Mode Banner when Firebase env vars are missing */}
      {(!isFirebaseConfigured || useLocalPreview) && !localBannerDismissed && (
        <div className="mx-auto mt-3 max-w-6xl px-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-300">
            <span>
              وضع الحفظ المحلي — أضف مفاتيح Firebase في Vercel لتفعيل المزامنة بين
              أجهزتك.
            </span>
            <button
              type="button"
              onClick={() => setLocalBannerDismissed(true)}
              aria-label="إخفاء التنبيه"
              className="shrink-0 text-amber-200 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 inset-x-0 z-50 mx-auto w-fit max-w-[90vw] rounded-2xl border border-emerald-400/40 bg-[var(--bg-card-solid)] px-4 py-2.5 text-center text-xs font-extrabold text-[var(--text-primary)] shadow-2xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-5">
        {!goalsLoaded ? (
          <div className="glass-card rounded-3xl p-10 text-center text-sm font-bold text-[var(--text-secondary)]">
            جاري تحميل أهداف ٢٠٢٧...
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === "home" && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <HeroDashboard
                  goals={goals}
                  onOpenVictory={() => {
                    fireGrandFireworks();
                    setShowVictory(true);
                  }}
                  onShareCard={handleShareCard}
                  sharingCard={sharingCard}
                />

                {/* Active Quests Spotlight */}
                <section id="active-quests" className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Pin className="h-4 w-4 text-violet-400" />
                      <h2 className="text-lg font-black text-[var(--text-primary)]">
                        المهام الحالية (تركيزك دلوقتي)
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("goals")}
                      className="text-xs font-extrabold text-violet-400 hover:underline"
                    >
                      كل الأهداف ({goals.length}) ←
                    </button>
                  </div>

                  {activeQuests.length === 0 ? (
                    <div className="glass-card rounded-3xl p-6 text-center">
                      <p className="text-sm font-bold text-[var(--text-secondary)]">
                        مفيش مهام مثبتة حالياً — اضغط على أيقونة الدبوس 📌 جنب أي هدف
                        عشان يظهر هنا.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-3">
                      {activeQuests.map((quest) => (
                        <div
                          key={quest.id}
                          className="rounded-3xl bg-gradient-to-br from-violet-500/40 via-emerald-500/25 to-amber-500/30 p-[1.5px]"
                        >
                          <div className="h-full rounded-[22px] bg-[var(--bg-card-solid)]">
                            <GoalCard
                              goal={quest}
                              onToggleComplete={handleToggleComplete}
                              onTogglePin={handleTogglePin}
                              onOpenDetails={(g) => setSelectedGoalId(g.id)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Category Quick Summary */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-400" />
                    <h2 className="text-lg font-black text-[var(--text-primary)]">
                      الأقسام الأربعة
                    </h2>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {Object.values(CATEGORIES).map((cat) => {
                      const catGoals = goals.filter((g) => g.category === cat.id);
                      const done = catGoals.filter((g) => g.completed).length;
                      const pct =
                        catGoals.length > 0
                          ? Math.round((done / catGoals.length) * 100)
                          : 0;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setCategoryFilter(cat.id);
                            setActiveTab("goals");
                          }}
                          className="glass-card rounded-3xl p-4 text-right transition hover:border-[var(--border-strong)]"
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${cat.badgeClass}`}
                            >
                              {cat.shortLabel}
                            </span>
                            <span className="text-xs font-black text-[var(--text-primary)]">
                              {done}/{catGoals.length}
                            </span>
                          </div>
                          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: cat.accent,
                              }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </motion.div>
            )}

            {activeTab === "goals" && (
              <motion.div
                key="goals"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Search & Filters */}
                <div className="glass-card space-y-3 rounded-3xl p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute right-3.5 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="ابحث عن هدف..."
                        className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pr-10 pl-4 text-xs font-bold text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-violet-500"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          { id: "all", label: "الكل" },
                          { id: "active", label: "متبقي" },
                          { id: "done", label: "مكتمل" },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setStatusFilter(st.id)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            statusFilter === st.id
                              ? "bg-violet-600 text-white"
                              : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCategoryFilter("all")}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        categoryFilter === "all"
                          ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                      }`}
                    >
                      كل الأقسام ({goals.length})
                    </button>
                    {Object.values(CATEGORIES).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategoryFilter(cat.id)}
                        className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                          categoryFilter === cat.id
                            ? cat.badgeClass
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {cat.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Goals Grid */}
                {filteredGoals.length === 0 ? (
                  <div className="glass-card rounded-3xl p-8 text-center text-sm font-bold text-[var(--text-secondary)]">
                    مفيش أهداف مطابقة للبحث ده.
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2">
                    {filteredGoals.map((goal) => (
                      <GoalCard
                        key={goal.id}
                        goal={goal}
                        onToggleComplete={handleToggleComplete}
                        onTogglePin={handleTogglePin}
                        onOpenDetails={(g) => setSelectedGoalId(g.id)}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "roadmap" && (
              <motion.div
                key="roadmap"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <RoadmapView
                  goals={goals}
                  onReassignQuarter={handleReassignQuarter}
                  onToggleComplete={handleToggleComplete}
                  onOpenDetails={(g) => setSelectedGoalId(g.id)}
                />
              </motion.div>
            )}

            {activeTab === "trophies" && (
              <motion.div
                key="trophies"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <TrophyWall
                  goals={goals}
                  onOpenDetails={(g) => setSelectedGoalId(g.id)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Floating Add Goal Button */}
      <button
        type="button"
        onClick={() => setShowAddModal(true)}
        aria-label="إضافة هدف جديد"
        className="fixed bottom-24 left-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-violet-600 to-emerald-500 text-white shadow-xl shadow-violet-500/35 transition hover:scale-105 active:scale-95 md:bottom-7"
      >
        <Plus className="h-7 w-7 stroke-[2.5]" />
      </button>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Modals & Drawers */}
      <GoalModal
        goal={selectedGoal}
        onClose={() => setSelectedGoalId(null)}
        onUpdate={updateGoal}
        onToggleComplete={handleToggleComplete}
        onTogglePin={handleTogglePin}
        onToggleSubStep={handleToggleSubStep}
        onDelete={deleteGoal}
      />

      <AddGoalModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addGoal}
      />

      <HypeModal
        open={hypeOpen}
        message={HYPE_MESSAGES[hypeIdx]}
        onNext={handleNextHype}
        onClose={() => setHypeOpen(false)}
      />

      <VictoryModal
        open={showVictory}
        onClose={() => setShowVictory(false)}
        onReplayFireworks={fireGrandFireworks}
      />

      <SettingsDrawer
        open={showSettings}
        onClose={() => setShowSettings(false)}
        soundEnabled={meta.soundEnabled}
        onToggleSound={toggleSound}
        user={user}
        isFirebaseConfigured={isFirebaseConfigured}
        syncStatus={syncStatus}
        onSignIn={signInWithGoogle}
        onSignOut={signOutUser}
        goals={goals}
        onImportGoals={importGoals}
        canInstall={canInstall}
        onInstallClick={promptInstall}
      />
    </div>
  );
}
