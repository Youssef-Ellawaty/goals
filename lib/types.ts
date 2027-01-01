export type CategoryId = "finance" | "adventure" | "tech" | "creativity";

export type Difficulty = "Normal" | "Hard" | "Legendary";

export type Quarter = "Q1" | "Q2" | "Q3" | "Q4";

export type AppTab = "home" | "goals" | "roadmap" | "trophies";

export type SyncStatus = "synced" | "syncing" | "offline" | "local";

export interface SubStep {
  id: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  category: CategoryId;
  difficulty: Difficulty;
  xp: number;
  quarter: Quarter;
  completed: boolean;
  completedAt?: string | null;
  isActiveQuest: boolean;
  whyNote?: string;
  memoryNote?: string;
  proofPhoto?: string | null;
  subSteps: SubStep[];
  createdAt: string;
  order: number;
}

export interface UserMeta {
  soundEnabled: boolean;
  seeded?: boolean;
  updatedAt?: string;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  accent: string;
  badgeClass: string;
}

export interface RankInfo {
  title: string;
  minXp: number;
  nextXp: number | null;
  nextTitle: string | null;
  progress: number;
}

export interface PaceInfo {
  elapsedPercent: number;
  completedPercent: number;
  daysLeft: number;
  statusLabel: string;
  statusTone: "ahead" | "ontrack" | "behind";
  daysPerGoalText: string;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  tone: "purple" | "emerald" | "gold" | "rose";
}
