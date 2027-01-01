"use client";

import { motion } from "framer-motion";
import { Compass, Home, Target, Trophy } from "lucide-react";
import type { AppTab } from "@/lib/types";

interface BottomNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

const ITEMS: { id: AppTab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "الرئيسية", icon: Home },
  { id: "goals", label: "الأهداف", icon: Target },
  { id: "roadmap", label: "الخريطة", icon: Compass },
  { id: "trophies", label: "الإنجازات", icon: Trophy },
];

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      aria-label="شريط التنقل السفلي"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      style={{ backgroundColor: "var(--nav-bg)" }}
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1 px-2 py-2">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] font-bold transition-colors ${
                active ? "text-white" : "text-[var(--text-muted)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-violet-600/90 to-emerald-600/90 shadow-lg shadow-violet-500/20"
                />
              )}
              <Icon className="relative z-10 h-5 w-5" />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
