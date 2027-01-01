"use client";

import { motion } from "framer-motion";
import {
  Compass,
  Download,
  Flame,
  Home,
  Settings,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import type { AppTab, SyncStatus } from "@/lib/types";

interface NavbarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  syncStatus: SyncStatus;
  onOpenHype: () => void;
  onOpenSettings: () => void;
  canInstall: boolean;
  onInstallClick: () => void;
  showIOSHint: boolean;
  onCloseIOSHint: () => void;
}

const TABS: { id: AppTab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "الرئيسية", icon: Home },
  { id: "goals", label: "الأهداف", icon: Target },
  { id: "roadmap", label: "الخريطة", icon: Compass },
  { id: "trophies", label: "الإنجازات", icon: Trophy },
];

export function Navbar({
  activeTab,
  onTabChange,
  syncStatus,
  onOpenHype,
  onOpenSettings,
  canInstall,
  onInstallClick,
  showIOSHint,
  onCloseIOSHint,
}: NavbarProps) {
  const syncBadge = (() => {
    switch (syncStatus) {
      case "synced":
        return {
          text: "🟢 متزامن لايف",
          cls: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
        };
      case "syncing":
        return {
          text: "🔄 جاري المزامنة...",
          cls: "border-violet-500/30 bg-violet-500/10 text-violet-300",
        };
      case "offline":
        return {
          text: "🟡 أوفلاين (محفوظ محلياً)",
          cls: "border-amber-500/30 bg-amber-500/10 text-amber-300",
        };
      default:
        return {
          text: "💾 وضع الحفظ المحلي",
          cls: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
        };
    }
  })();

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--border-subtle)] backdrop-blur-xl"
      style={{ backgroundColor: "var(--nav-bg)" }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-emerald-500 text-white shadow-lg shadow-violet-500/25">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-black tracking-tight text-[var(--text-primary)]">
                نظام ٢٠٢٧
              </span>
              <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-400">
                LAWATY
              </span>
            </div>
            <div
              className={`mt-0.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${syncBadge.cls}`}
            >
              {syncBadge.text}
            </div>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 p-1 md:flex"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                  active
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="desktop-nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-600 shadow-md shadow-violet-500/20"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="relative flex items-center gap-2">
          {canInstall && (
            <button
              type="button"
              onClick={onInstallClick}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/25"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">ثبّت التطبيق</span>
              <span className="sm:hidden">تثبيت</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHype}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 text-xs font-extrabold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 active:scale-95"
          >
            <Zap className="h-3.5 w-3.5 fill-current" />
            <span className="hidden sm:inline">أنا مكسّل — حمسني!</span>
            <span className="sm:hidden">حمسني!</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="الإعدادات"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Settings className="h-4 w-4" />
          </button>

          {/* iOS Safari Add to Home Screen Popover */}
          {showIOSHint && (
            <div className="absolute left-0 top-12 z-50 w-72 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-4 text-right shadow-2xl">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-extrabold text-[var(--text-primary)]">
                  تثبيت التطبيق على آيفون (Safari)
                </p>
                <button
                  type="button"
                  onClick={onCloseIOSHint}
                  className="text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  ✕
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                اضغط على زر المشاركة{" "}
                <span className="font-bold text-violet-400">Share ⬆️</span> في شريط
                سفاري بالأسفل، وبعدين اختار{" "}
                <span className="font-bold text-emerald-400">
                  Add to Home Screen
                </span>{" "}
                عشان يشتغل معاك كتطبيق مستقل.
              </p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
