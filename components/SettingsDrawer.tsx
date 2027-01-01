"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import {
  Download,
  LogIn,
  LogOut,
  Moon,
  Sun,
  Upload,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { User } from "firebase/auth";
import type { Goal, SyncStatus } from "@/lib/types";
import { ModalDialog } from "./ModalDialog";

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  user: User | null;
  isFirebaseConfigured: boolean;
  syncStatus: SyncStatus;
  onSignIn: () => void;
  onSignOut: () => void;
  goals: Goal[];
  onImportGoals: (goals: Goal[]) => Promise<void>;
  canInstall: boolean;
  onInstallClick: () => void;
}

export function SettingsDrawer({
  open,
  onClose,
  soundEnabled,
  onToggleSound,
  user,
  isFirebaseConfigured,
  syncStatus,
  onSignIn,
  onSignOut,
  goals,
  onImportGoals,
  canInstall,
  onInstallClick,
}: SettingsDrawerProps) {
  const [scheme, setScheme] = useState<"dark" | "light">("dark");
  const [importStatus, setImportStatus] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document === "undefined" || !open) return;
    const id = window.setTimeout(() => {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      const current = meta?.content === "light" ? "light" : "dark";
      setScheme(current);
    }, 0);
    return () => window.clearTimeout(id);
  }, [open]);

  const toggleScheme = () => {
    const next = scheme === "dark" ? "light" : "dark";
    setScheme(next);
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) meta.content = next;
    try {
      localStorage.setItem("color-scheme", next);
    } catch {
      // ignore
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(goals, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lawaty-2027-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Goal[];
      await onImportGoals(parsed);
      setImportStatus("تم استيراد النسخة الاحتياطية بنجاح ✓");
    } catch (err) {
      setImportStatus(err instanceof Error ? err.message : "فشل استيراد الملف");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <ModalDialog open={open} onClose={onClose} labelledBy="settings-title">
      <div className="glass-card rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h1 id="settings-title" className="text-lg font-black text-[var(--text-primary)]">
            الإعدادات والنسخ الاحتياطي
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {/* Theme Toggle */}
          <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <div className="flex items-center gap-2.5">
              {scheme === "dark" ? (
                <Moon className="h-4 w-4 text-violet-400" />
              ) : (
                <Sun className="h-4 w-4 text-amber-400" />
              )}
              <div>
                <p className="text-xs font-extrabold text-[var(--text-primary)]">
                  المظهر (داكن / فاتح)
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  الحالي: {scheme === "dark" ? "الوضع الداكن" : "الوضع الفاتح"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleScheme}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)]"
            >
              تبديل
            </button>
          </div>

          {/* Sound FX Toggle */}
          <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <div className="flex items-center gap-2.5">
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <VolumeX className="h-4 w-4 text-[var(--text-muted)]" />
              )}
              <div>
                <p className="text-xs font-extrabold text-[var(--text-primary)]">
                  المؤثرات الصوتية
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  أصوات خفيفة عند إكمال الأهداف والخطوات
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                soundEnabled
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                  : "bg-[var(--bg-card-solid)] text-[var(--text-muted)] border border-[var(--border-subtle)]"
              }`}
            >
              {soundEnabled ? "شغال" : "مقفول"}
            </button>
          </div>

          {/* Account & Sync */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold text-[var(--text-primary)]">
                  حساب المزامنة السحابية
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {user
                    ? `مسجل باسم: ${user.email}`
                    : isFirebaseConfigured
                    ? "غير مسجل — سجل بجوجل للمزامنة"
                    : "وضع الحفظ المحلي (Firebase غير مفعّل)"}
                </p>
                <p className="mt-0.5 text-[10px] font-bold text-violet-400">
                  الحالة:{" "}
                  {syncStatus === "synced"
                    ? "متزامن لايف"
                    : syncStatus === "syncing"
                    ? "جاري المزامنة"
                    : syncStatus === "offline"
                    ? "أوفلاين"
                    : "محلي"}
                </p>
              </div>

              {isFirebaseConfigured &&
                (user ? (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-400"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>خروج</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>دخول Google</span>
                  </button>
                ))}
            </div>
          </div>

          {/* Export / Import JSON */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <p className="text-xs font-extrabold text-[var(--text-primary)]">
              نسخة احتياطية (JSON)
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]"
              >
                <Download className="h-3.5 w-3.5 text-emerald-400" />
                <span>تصدير JSON</span>
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] px-3 py-2 text-xs font-bold text-[var(--text-primary)]">
                <Upload className="h-3.5 w-3.5 text-violet-400" />
                <span>استيراد JSON</span>
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>
            </div>
            {importStatus && (
              <p className="mt-2 text-xs font-bold text-emerald-400">{importStatus}</p>
            )}
          </div>

          {/* Install PWA */}
          {canInstall && (
            <button
              type="button"
              onClick={onInstallClick}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-xs font-black text-zinc-950"
            >
              <Download className="h-4 w-4" />
              <span>ثبّت التطبيق على جهازك</span>
            </button>
          )}
        </div>
      </div>
    </ModalDialog>
  );
}
