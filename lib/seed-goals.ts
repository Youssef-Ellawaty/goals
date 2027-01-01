import type { CategoryId, CategoryMeta, Difficulty, Goal, Quarter } from "./types";

export const DIFFICULTY_XP: Record<Difficulty, number> = {
  Normal: 150,
  Hard: 250,
  Legendary: 500,
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  Normal: "عادي",
  Hard: "صعب",
  Legendary: "أسطوري",
};

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  finance: {
    id: "finance",
    label: "الفلوس والبيزنس والاستقلال",
    shortLabel: "الفلوس والبيزنس",
    accent: "#10B981",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  adventure: {
    id: "adventure",
    label: "المغامرات، الجنون، والرياضة",
    shortLabel: "مغامرات ورياضة",
    accent: "#F59E0B",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  tech: {
    id: "tech",
    label: "التقنية، الهاردوير، والـ AI",
    shortLabel: "تقنية و AI",
    accent: "#8B5CF6",
    badgeClass: "bg-violet-500/15 text-violet-400 border-violet-500/30",
  },
  creativity: {
    id: "creativity",
    label: "الإبداع والمحتوى",
    shortLabel: "إبداع ومحتوى",
    accent: "#EC4899",
    badgeClass: "bg-pink-500/15 text-pink-400 border-pink-500/30",
  },
};

export const QUARTERS: { id: Quarter; label: string; months: string }[] = [
  { id: "Q1", label: "الربع الأول (Q1)", months: "يناير – مارس" },
  { id: "Q2", label: "الربع الثاني (Q2)", months: "أبريل – يونيو" },
  { id: "Q3", label: "الربع الثالث (Q3)", months: "يوليو – سبتمبر" },
  { id: "Q4", label: "الربع الرابع (Q4)", months: "أكتوبر – ديسمبر" },
];

interface SeedItem {
  id: string;
  title: string;
  category: CategoryId;
  difficulty: Difficulty;
  quarter: Quarter;
  isActiveQuest?: boolean;
  subSteps?: string[];
}

const SEED_ITEMS: SeedItem[] = [
  // 1. الفلوس والبيزنس والاستقلال (finance)
  {
    id: "goal-01",
    title: "أجيب فون جديد لمامتي من تعبي",
    category: "finance",
    difficulty: "Legendary",
    quarter: "Q2",
  },
  {
    id: "goal-02",
    title: "أكسب أول 100,000 جنيه من شغلي",
    category: "finance",
    difficulty: "Legendary",
    quarter: "Q4",
  },
  {
    id: "goal-03",
    title: "أشتري فون جديد لنفسي من شغلي",
    category: "finance",
    difficulty: "Hard",
    quarter: "Q3",
  },
  {
    id: "goal-04",
    title: "أحط أول مبلغ ليا في البريد بعائد شهري",
    category: "finance",
    difficulty: "Normal",
    quarter: "Q2",
  },
  {
    id: "goal-05",
    title: "أكمل مشروع NOTCH وأجيب أول 50 مستخدم حقيقي",
    category: "finance",
    difficulty: "Hard",
    quarter: "Q2",
    isActiveQuest: true,
    subSteps: ["إنهاء النسخة الأولى MVP", "إطلاق التجربة لأول ١٠ مستخدمين", "الوصول لـ ٥٠ مستخدم حقيقي"],
  },
  {
    id: "goal-06",
    title: "أبدأ محتوى وإعلانات للبراند بتاعي",
    category: "finance",
    difficulty: "Normal",
    quarter: "Q1",
    isActiveQuest: true,
  },

  // 2. المغامرات، الجنون، والرياضة (adventure)
  {
    id: "goal-07",
    title: "أعمل تجربة تبديل القلم (Trade-Up Challenge) لحد ما أوصل لحاجة قيمتها كبيرة",
    category: "adventure",
    difficulty: "Hard",
    quarter: "Q3",
  },
  {
    id: "goal-08",
    title: "أسافر مكان بعيد مع صحابي لوحدنا",
    category: "adventure",
    difficulty: "Normal",
    quarter: "Q3",
  },
  {
    id: "goal-09",
    title: "أسافر مكان أول مرة أزوره في حياتي",
    category: "adventure",
    difficulty: "Normal",
    quarter: "Q3",
  },
  {
    id: "goal-10",
    title: "أروح حفلة موسيقية",
    category: "adventure",
    difficulty: "Normal",
    quarter: "Q3",
  },
  {
    id: "goal-11",
    title: "أسوق بيتش باجي لأول مرة",
    category: "adventure",
    difficulty: "Normal",
    quarter: "Q3",
  },
  {
    id: "goal-12",
    title: "أتعلم كيك بوكسنج",
    category: "adventure",
    difficulty: "Hard",
    quarter: "Q2",
  },
  {
    id: "goal-13",
    title: "أدخل أول ماتش كيك بوكس جوه حلبة",
    category: "adventure",
    difficulty: "Legendary",
    quarter: "Q4",
  },
  {
    id: "goal-14",
    title: "أتعلم سواقة",
    category: "adventure",
    difficulty: "Hard",
    quarter: "Q3",
  },

  // 3. التقنية، الهاردوير، والـ AI (tech)
  {
    id: "goal-15",
    title: "أطير أول Drone أنا عاملها بالكامل",
    category: "tech",
    difficulty: "Legendary",
    quarter: "Q3",
    subSteps: ["أجمع القطع والمحركات", "أطبع الفريم", "أبرمج الـ FC", "أول تجربة طيران"],
  },
  {
    id: "goal-16",
    title: "أصنع أول روبوت لنفسي",
    category: "tech",
    difficulty: "Hard",
    quarter: "Q3",
  },
  {
    id: "goal-17",
    title: "أعمل أول ديزاين PCB ليا",
    category: "tech",
    difficulty: "Hard",
    quarter: "Q2",
  },
  {
    id: "goal-18",
    title: "أصنع أول موديل AI شخصي خاص بيا",
    category: "tech",
    difficulty: "Legendary",
    quarter: "Q4",
  },
  {
    id: "goal-19",
    title: "أتعلم Cybersecurity",
    category: "tech",
    difficulty: "Hard",
    quarter: "Q2",
  },

  // 4. الإبداع والمحتوى (creativity)
  {
    id: "goal-20",
    title: "أسجل أول تراك راب بصوتي",
    category: "creativity",
    difficulty: "Hard",
    quarter: "Q3",
  },
  {
    id: "goal-21",
    title: "أتعلم مونتاج",
    category: "creativity",
    difficulty: "Normal",
    quarter: "Q1",
    isActiveQuest: true,
  },
];

export function createSeedGoals(): Goal[] {
  const now = new Date().toISOString();
  return SEED_ITEMS.map((item, idx) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    difficulty: item.difficulty,
    xp: DIFFICULTY_XP[item.difficulty],
    quarter: item.quarter,
    completed: false,
    completedAt: null,
    isActiveQuest: Boolean(item.isActiveQuest),
    whyNote: "",
    memoryNote: "",
    proofPhoto: null,
    subSteps: (item.subSteps ?? []).map((title, sIdx) => ({
      id: `${item.id}-sub-${sIdx + 1}`,
      title,
      completed: false,
    })),
    createdAt: now,
    order: idx + 1,
  }));
}
