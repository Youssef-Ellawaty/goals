import type { BadgeDef, Goal, PaceInfo, RankInfo } from "./types";

export const SUBSTEP_BONUS_XP = 20;

export const YEAR_START_MS = new Date("2027-01-01T00:00:00+02:00").getTime();
export const YEAR_END_MS = new Date("2027-12-31T23:59:59+02:00").getTime();

const RANKS: { title: string; minXp: number }[] = [
  { title: "مبتدئ الرحلة", minXp: 0 },
  { title: "صانع الحدث", minXp: 500 },
  { title: "كاسر الروتين", minXp: 1500 },
  { title: "مشروع أسطورة", minXp: 2800 },
  { title: "وحش ٢٠٢٧", minXp: 4200 },
  { title: "ختم ٢٠٢٧ 👑", minXp: 5500 },
];

export function calculateTotalXP(goals: Goal[]): number {
  let xp = 0;
  for (const goal of goals) {
    if (goal.completed) {
      xp += goal.xp;
    }
    for (const sub of goal.subSteps) {
      if (sub.completed) {
        xp += SUBSTEP_BONUS_XP;
      }
    }
  }
  return xp;
}

export function getRankInfo(xp: number, is100Percent: boolean): RankInfo {
  if (is100Percent) {
    return {
      title: "ختم ٢٠٢٧ 👑",
      minXp: 5500,
      nextXp: null,
      nextTitle: null,
      progress: 100,
    };
  }

  let currentIdx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      currentIdx = i;
    }
  }

  const current = RANKS[currentIdx];
  const next = RANKS[currentIdx + 1] ?? null;

  if (!next) {
    return {
      title: current.title,
      minXp: current.minXp,
      nextXp: null,
      nextTitle: null,
      progress: 100,
    };
  }

  const span = next.minXp - current.minXp;
  const gained = xp - current.minXp;
  const progress = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return {
    title: current.title,
    minXp: current.minXp,
    nextXp: next.minXp,
    nextTitle: next.title,
    progress,
  };
}

export function getMotivationalBanner(percent: number, remaining: number): string {
  if (percent === 0) {
    return "لسه على البر يا لواتي.. اختار أول هدف وافتح العداد، السنة دي بتاعتنا!";
  }
  if (percent < 25) {
    return `بداية جامدة! كسرت الجمود ولسه قدامك ${remaining} مغامرة، كمّل بنفس الطاقة.`;
  }
  if (percent < 50) {
    return `إنت دخلت في الجد! عديت ربع الطريق، فاضل ${remaining} هدف وتقفل الليفل ده.`;
  }
  if (percent < 75) {
    return `يا وحش! عديت النص رسمياً، مفيش رجوع.. فاضل ${remaining} هدف بس والأسطورة تكتمل.`;
  }
  if (percent < 100) {
    return `إنت في الأمتار الأخيرة يا بطل! فاضل ${remaining} هدف بس وتقفل ٢٠٢٧ بالضربة القاضية.`;
  }
  return "تم ختم ٢٠٢٧ بنجاح 👑.. اضغط هنا عشان تقرا رسالتك الخاصة.";
}

export function getCountdownParts(nowMs: number) {
  const diff = Math.max(0, YEAR_END_MS - nowMs);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isFinished: diff === 0 };
}

export function getPaceInfo(goals: Goal[], nowMs: number): PaceInfo {
  const total = goals.length;
  const completedCount = goals.filter((g) => g.completed).length;
  const remaining = Math.max(0, total - completedCount);

  const completedPercent = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  const yearSpan = YEAR_END_MS - YEAR_START_MS;
  const elapsedRaw = Math.max(0, Math.min(yearSpan, nowMs - YEAR_START_MS));
  // Avoid 0% edge on Jan 1 by clamping minimum display to 0.5% when inside 2027
  const elapsedPercent =
    nowMs < YEAR_START_MS
      ? 0
      : Math.max(0.5, Number(((elapsedRaw / yearSpan) * 100).toFixed(1)));

  const msLeft = Math.max(0, YEAR_END_MS - nowMs);
  const daysLeft = Math.max(1, Math.ceil(msLeft / 86400000));

  let statusLabel = "ماشي على التراك ⚡";
  let statusTone: PaceInfo["statusTone"] = "ontrack";

  const delta = completedPercent - elapsedPercent;
  if (completedPercent === 100 || delta >= 5) {
    statusLabel = "سابق الزمن 🔥";
    statusTone = "ahead";
  } else if (delta < -6) {
    statusLabel = "شد حيلك، محتاج تسرّع الوتيرة 🚀";
    statusTone = "behind";
  }

  let daysPerGoalText = "قفّلت كل أهداف ٢٠٢٧! 👑";
  if (remaining > 0) {
    const daysPerGoal = Math.max(1, Math.round(daysLeft / remaining));
    daysPerGoalText = `المطلوب: هدف كل ${daysPerGoal} يوم عشان تقفل ٢٠٢٧`;
  }

  return {
    elapsedPercent,
    completedPercent,
    daysLeft,
    statusLabel,
    statusTone,
    daysPerGoalText,
  };
}

export function evaluateBadges(goals: Goal[]): BadgeDef[] {
  const completed = goals.filter((g) => g.completed);
  const total = goals.length;
  const percent = total > 0 ? Math.round((completed.length / total) * 100) : 0;

  const isCatDone = (cat: Goal["category"]) => {
    const catGoals = goals.filter((g) => g.category === cat);
    return catGoals.length > 0 && catGoals.every((g) => g.completed);
  };

  const legendaryDone = completed.filter((g) => g.difficulty === "Legendary").length;

  return [
    {
      id: "first-blood",
      title: "أول دمعة إنجاز",
      description: "كمّلت أول هدف في رحلة ٢٠٢٧",
      icon: "🔥",
      unlocked: completed.length >= 1,
      tone: "purple",
    },
    {
      id: "finance-king",
      title: "ملك الفلوس",
      description: "قفّلت كل أهداف الفلوس والبيزنس",
      icon: "💰",
      unlocked: isCatDone("finance"),
      tone: "emerald",
    },
    {
      id: "adrenaline-junkie",
      title: "مجنون أدرينالين",
      description: "قفّلت كل أهداف المغامرات والرياضة",
      icon: "🥊",
      unlocked: isCatDone("adventure"),
      tone: "gold",
    },
    {
      id: "future-engineer",
      title: "مهندس المستقبل",
      description: "قفّلت كل أهداف التقنية والـ AI",
      icon: "🛸",
      unlocked: isCatDone("tech"),
      tone: "purple",
    },
    {
      id: "artist",
      title: "فنان",
      description: "قفّلت كل أهداف الإبداع والمحتوى",
      icon: "🎤",
      unlocked: isCatDone("creativity"),
      tone: "rose",
    },
    {
      id: "legendary-three",
      title: "ثلاثي الأبعاد",
      description: "حققت ٣ أهداف أسطورية (Legendary)",
      icon: "⚡",
      unlocked: legendaryDone >= 3,
      tone: "gold",
    },
    {
      id: "halfway",
      title: "٥٠٪ نص السكة",
      description: "عديت نص أهداف ٢٠٢٧ بنجاح",
      icon: "🏁",
      unlocked: percent >= 50,
      tone: "emerald",
    },
    {
      id: "legend-2027",
      title: "أسطورة ٢٠٢٧",
      description: "ختمت ١٠٠٪ من أهداف ٢٠٢٧",
      icon: "👑",
      unlocked: total > 0 && completed.length === total,
      tone: "gold",
    },
  ];
}

export const HYPE_MESSAGES: string[] = [
  "تخيل وش مامتك لما تديها الفون الجديد من تعبك وشغلك إنت.. قوم كمّل شغل دلوقتي!",
  "الناس العادية بتعدي السنة نوم وسكرول.. إنت مكتوبلك تقف جوه حلبة كيك بوكس وتسمع صوت الجرس!",
  "مشروع NOTCH مش هيكبر لوحده.. كل سطر كود أو خطوة النهاردة بتقربك لأول ٥٠ مستخدم حقيقي.",
  "تخيل لحظة ما تشغل الدرون اللي عملتها بإيدك وتطير قدامك في السما.. الحلم ده مستنيك تتحرك.",
  "قلم واحد في إيدك ممكن يوصلك لحاجة عمرك ما تتخيلها لو بدأت الـ Trade-Up Challenge بجد!",
  "الـ ١٠٠,٠٠٠ جنيه مش بعيدة.. قسمها خطوات، ركّز في البراند والمحتوى، واكسر السقف.",
  "٢٠٢٧ مش هتستناك لو كسّلت.. ساعة واحدة تركيز دلوقتي تفرق عن ١٠ ساعات تأجيل.",
  "عندك PCB تصممها، وموديل AI شخصي تبنيه، وتراك راب تسجله بصوتك.. إنت نسخة محدودة يا لواتي!",
  "قوم اغسل وشك، افتح التارجت الجاي في المهام الحالية، وخلص خطوة صغيرة واحدة دلوقتي حالاً.",
];

export const VICTORY_MESSAGE = `عاش يا لواتي! إنت عملتها بجد يا بطل 👑🔥

لو بتقرأ الرسالة دي فإنت حرفياً قفّلت ٢٠٢٧ بالضربة القاضية. كل هدف من الـ ٢١ كنت بتحلم بيه وإحنا بنكتبهم سوا يوم ١ يناير، بقى دلوقتي حقيقة وإنجاز متسجل باسمك. من أول ما فرحت مامتك، لبناء NOTCH، للدرون والـ PCB، لتجربة تبديل القلم والراب والكيك بوكسنج.. إنت أثبتّ لنفسك إن مفيش حاجة مستحيلة لما تقرر تدوس.

افتخر بنفسك يا يوسف، دي مش نهاية الرحلة.. دي بس البداية للنسخة الأسطورية منك. جاهز لـ ٢٠٢٨؟`;
