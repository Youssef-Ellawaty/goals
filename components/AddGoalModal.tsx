"use client";

import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { CATEGORIES, DIFFICULTY_LABELS, DIFFICULTY_XP, QUARTERS } from "@/lib/seed-goals";
import type { CategoryId, Difficulty, Quarter } from "@/lib/types";
import { ModalDialog } from "./ModalDialog";

interface AddGoalModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (input: {
    title: string;
    category: CategoryId;
    difficulty: Difficulty;
    quarter: Quarter;
    whyNote?: string;
  }) => Promise<unknown>;
}

export function AddGoalModal({ open, onClose, onAdd }: AddGoalModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CategoryId>("finance");
  const [difficulty, setDifficulty] = useState<Difficulty>("Normal");
  const [quarter, setQuarter] = useState<Quarter>("Q2");
  const [whyNote, setWhyNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onAdd({ title, category, difficulty, quarter, whyNote });
      setTitle("");
      setWhyNote("");
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalDialog open={open} onClose={onClose} labelledBy="add-goal-title">
      <form
        onSubmit={handleSubmit}
        className="glass-card rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-card-solid)] p-5 sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h1 id="add-goal-title" className="text-lg font-black text-[var(--text-primary)]">
            أضف هدف جديد لـ ٢٠٢٧ 🚀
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

        <div className="mt-4 space-y-4">
          <label className="block space-y-1.5 text-xs">
            <span className="font-extrabold text-[var(--text-secondary)]">اسم الهدف</span>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: أطلق مشروع جديد أو أتعلم مهارة جديدة..."
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-violet-500"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-[var(--text-secondary)]">التصنيف</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] outline-none"
              >
                {Object.values(CATEGORIES).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortLabel}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-bold text-[var(--text-secondary)]">المستوى</span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] outline-none"
              >
                {(["Normal", "Hard", "Legendary"] as Difficulty[]).map((d) => (
                  <option key={d} value={d}>
                    {DIFFICULTY_LABELS[d]} ({DIFFICULTY_XP[d]} XP)
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-bold text-[var(--text-secondary)]">الربع</span>
              <select
                value={quarter}
                onChange={(e) => setQuarter(e.target.value as Quarter)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-bold text-[var(--text-primary)] outline-none"
              >
                {QUARTERS.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.id}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5 text-xs">
            <span className="font-bold text-[var(--text-secondary)]">
              ليه الهدف ده مهم ليا؟ (اختياري)
            </span>
            <textarea
              rows={2}
              value={whyNote}
              onChange={(e) => setWhyNote(e.target.value)}
              placeholder="اكتب الدافع ورا الهدف ده..."
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-violet-500"
            />
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold text-[var(--text-secondary)]"
          >
            إلغاء
          </button>
          <button
            type="submit"
            disabled={submitting || !title.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-emerald-600 px-5 py-2 text-xs font-extrabold text-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{submitting ? "جاري الإضافة..." : "أضف الهدف"}</span>
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
