import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lawaty 2027",
    short_name: "٢٠٢٧",
    description: "نظام ٢٠٢٧ لتتبع وتحقيق أهداف يوسف اللواتي الشخصية والمالية والتقنية والمغامرات",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#08080A",
    theme_color: "#08080A",
    dir: "rtl",
    lang: "ar",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "إضافة هدف",
        short_name: "إضافة هدف",
        description: "أضف هدفاً جديداً لرحلة ٢٠٢٧",
        url: "/?action=add",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "المهام الحالية",
        short_name: "المهام الحالية",
        description: "اعرض المهام المثبتة حالياً",
        url: "/?tab=home#active-quests",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
