"use client";

import { useState, type ChangeEvent } from "react";
import {
  Calendar,
  Check,
  ImagePlus,
  Link2,
  Pin,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { compressImageToDataUrl } from "@/lib/image-compress";
import { CATEGORIES, DIFFICULTY_LABELS, DIFFICULTY_XP, QUARTERS } from "@/lib/seed-goals";
import type { CategoryId, Difficulty, Goal, Quarter, SubStep } from "@/lib/types";
import { ModalDialog } from "./ModalDialog";

interface GoalModalProps {
  goal: Goal | null;
  onClose: () => void;
  onUpdate: (goalId: string, patch: Partial<Goal>) => Promise<void>;
  onToggleComplete: (goal: Goal) => void;
  onTogglePin: (goal: Goal) => void;
  onToggleSubStep: (goal: Goal, subStepId: string) => void;
  onDelete: (goalId: string) => Promise<void>;
}

export function GoalModal({
  goal,
  onClose,
  onUpdate,
  onToggleComplete,
  onTogglePin,
  onToggleSubStep,
  onDelete,
}: GoalModalProps) {
  const [newSubStep, setNewSubStep] = useState("");
  const [photoUrlInput, setPhotoUrlInput] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!goal) {
    return (
      <ModalDialog open={false} onClose={onClose} labelledBy="goal-modal-title">
        <div />
      </ModalDialog>
    );
  }

  const handleAddSubStep = async () => {
    const trimmed = newSubStep.trim();
    if (!trimmed) return;
    const nextStep: SubStep = {
      id: `sub-${Date.now()}`,
      title: trimmed,
      completed: false,
    };
    setNewSubStep("");
    await onUpdate(goal.id, { subSteps: [...goal.subSteps, nextStep] });
  };

  const handleDeleteSubStep = async (subId: string) => {
    await onUpdate(goal.id, {
      subSteps: goal.subSteps.filter((s) => s.id !== subId),
    });
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      await onUpdate(goal.id, { proofPhoto: compressed });
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "فشل ضغط الصورة");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const handleSavePhotoUrl = async () => {
    const trimmed = photoUrlInput.trim();
    if (!trimmed) return;
    await onUpdate(goal.id, { proofPhoto: trimmed });
    setPhotoUrlInput("");
  };

  return (
    <ModalDialog
      open={Boolean(goal)}
      onClose={onClose}
      labelledBy="goal-modal-title"
      maxWidthClass="max-w-2xl"
    >
      <div className="glass-card max-h-[90dvh] overflow-y-auto rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <span className="text-xs font-extrabold text-violet-400">
              تفاصيل الهدف
            </span>
            <input
              id="goal-modal-title"
              type="text"
              value={goal.title}
              onChange={(e) => onUpdate(goal.id, { title: e.target.value })}
              className="mt-1 w-full rounded-xl border border-transparent bg-transparent px-1 py-1 text-lg font-black text-[var(--text-primary)] outline-none transition focus:border-[var(--border-strong)] focus:bg-[var(--bg-elevated)] sm:text-xl"
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Controls Row */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleComplete(goal)}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold transition ${
              goal.completed
                ? "bg-emerald-500 text-zinc-950 shadow-lg shadow-emerald-500/25"
                : "border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
            }`}
          >
            <Check className="h-4 w-4 stroke-[3]" />
            <span>{goal.completed ? "تم الإنجاز! 🎉" : "علّم كمكتمل"}</span>
          </button>

          <button
            type="button"
            onClick={() => onTogglePin(goal)}
            className={`inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-bold transition ${
              goal.isActiveQuest
                ? "border-violet-400/50 bg-violet-500/20 text-violet-300"
                : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Pin className={`h-3.5 w-3.5 ${goal.isActiveQuest ? "fill-current" : ""}`} />
            <span>{goal.isActiveQuest ? "مثبت كمهمة حالية" : "تثبيت كمهمة حالية"}</span>
          </button>
        </div>

        {/* Category / Quarter / Difficulty */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">التصنيف</span>
            <select
              value={goal.category}
              onChange={(e) =>
                onUpdate(goal.id, { category: e.target.value as CategoryId })
              }
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] outline-none focus:border-violet-500"
            >
              {Object.values(CATEGORIES).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.shortLabel}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">الربع المستهدف</span>
            <select
              value={goal.quarter}
              onChange={(e) =>
                onUpdate(goal.id, { quarter: e.target.value as Quarter })
              }
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] outline-none focus:border-violet-500"
            >
              {QUARTERS.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">المستوى والـ XP</span>
            <select
              value={goal.difficulty}
              onChange={(e) => {
                const diff = e.target.value as Difficulty;
                onUpdate(goal.id, {
                  difficulty: diff,
                  xp: DIFFICULTY_XP[diff],
                });
              }}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] outline-none focus:border-violet-500"
            >
              {(["Normal", "Hard", "Legendary"] as Difficulty[]).map((d) => (
                <option key={d} value={d}>
                  {DIFFICULTY_LABELS[d]} ({DIFFICULTY_XP[d]} XP)
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Sub-steps Checklist */}
        <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[var(--text-primary)]">
              الخطوات التنفيذية (+٢٠ XP لكل خطوة)
            </h2>
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {goal.subSteps.filter((s) => s.completed).length} / {goal.subSteps.length}
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {goal.subSteps.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() => onToggleSubStep(goal, sub.id)}
                  className="flex flex-1 items-center gap-2.5 text-right"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      sub.completed
                        ? "border-emerald-400 bg-emerald-500 text-zinc-950"
                        : "border-[var(--border-strong)]"
                    }`}
                  >
                    {sub.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      sub.completed
                        ? "text-[var(--text-muted)] line-through"
                        : "text-[var(--text-primary)]"
                    }`}
                  >
                    {sub.title}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSubStep(sub.id)}
                  aria-label="حذف الخطوة"
                  className="text-[var(--text-muted)] hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-3 flex gap-2">
            <input
              type="text"
              placeholder="أضف خطوة فرعية جديدة..."
              value={newSubStep}
              onChange={(e) => setNewSubStep(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSubStep();
                }
              }}
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-violet-500"
            />
            <button
              type="button"
              onClick={handleAddSubStep}
              className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-3 py-2 text-xs font-bold text-white hover:bg-violet-500"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>أضف</span>
            </button>
          </div>
        </div>

        {/* Why Note */}
        <div className="mt-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold text-[var(--text-secondary)]">
              ليه الهدف ده مهم ليا؟
            </span>
            <textarea
              rows={2}
              value={goal.whyNote || ""}
              onChange={(e) => onUpdate(goal.id, { whyNote: e.target.value })}
              placeholder="اكتب لنفسك السبب الحقيقي ورا الهدف ده..."
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs leading-relaxed text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-violet-500"
            />
          </label>
        </div>

        {/* Completion Memories & Proof Photo */}
        <div className="mt-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.04] p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400">
            <Sparkles className="h-4 w-4" />
            <span>ذكريات لحظة الإنجاز والإثبات</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-[var(--text-secondary)]">
                <Calendar className="h-3.5 w-3.5" />
                تاريخ الإنجاز
              </span>
              <input
                type="date"
                value={goal.completedAt ? goal.completedAt.slice(0, 10) : ""}
                onChange={(e) =>
                  onUpdate(goal.id, {
                    completedAt: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : null,
                  })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-emerald-500"
              />
            </label>

            <div className="space-y-1 text-xs">
              <span className="font-bold text-[var(--text-secondary)]">
                صورة الإثبات (مضغوطة تلقائياً)
              </span>
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-emerald-500/50">
                  <ImagePlus className="h-3.5 w-3.5 text-emerald-400" />
                  <span>{uploadingPhoto ? "جاري الضغط..." : "رفع صورة"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {photoError && (
            <p className="text-xs font-bold text-rose-400">{photoError}</p>
          )}

          {/* Or paste URL */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link2 className="pointer-events-none absolute right-3 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                type="url"
                placeholder="أو الصق رابط صورة مباشر (URL)..."
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] py-2 pr-8 pl-3 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-emerald-500"
              />
            </div>
            <button
              type="button"
              onClick={handleSavePhotoUrl}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-emerald-500/50"
            >
              حفظ الرابط
            </button>
          </div>

          {goal.proofPhoto && (
            <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={goal.proofPhoto}
                alt={`إثبات ${goal.title}`}
                className="max-h-56 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onUpdate(goal.id, { proofPhoto: null })}
                className="absolute left-2 top-2 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-600"
              >
                حذف الصورة
              </button>
            </div>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              قصة أو ذكرى لحظة الإنجاز
            </span>
            <textarea
              rows={2}
              value={goal.memoryNote || ""}
              onChange={(e) => onUpdate(goal.id, { memoryNote: e.target.value })}
              placeholder="احكي إحساسك والموقف اللي حصل لما حققت الهدف ده..."
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card-solid)] p-3 text-xs leading-relaxed text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-emerald-500"
            />
          </label>
        </div>

        {/* Footer Delete */}
        <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-400 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>حذف الهدف</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-rose-400">متأكد تحذف الهدف؟</span>
              <button
                type="button"
                onClick={async () => {
                  await onDelete(goal.id);
                  setConfirmDelete(false);
                  onClose();
                }}
                className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white"
              >
                أيوه احذف
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-bold text-[var(--text-secondary)]"
              >
                إلغاء
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-emerald-600 px-5 py-2 text-xs font-extrabold text-white"
          >
            تم
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
