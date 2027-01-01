import type { Goal } from "./types";

interface ShareCardInput {
  percent: number;
  completedCount: number;
  totalCount: number;
  xp: number;
  rankTitle: string;
  daysLeft: number;
  highlightedGoals: Goal[];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

export async function generateStoryCardBlob(input: ShareCardInput): Promise<Blob> {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas غير مدعوم");

  // Obsidian Background
  ctx.fillStyle = "#08080A";
  ctx.fillRect(0, 0, width, height);

  // Ambient Radial Glows
  const purpleGlow = ctx.createRadialGradient(220, 260, 40, 220, 260, 720);
  purpleGlow.addColorStop(0, "rgba(139, 92, 246, 0.35)");
  purpleGlow.addColorStop(1, "rgba(139, 92, 246, 0)");
  ctx.fillStyle = purpleGlow;
  ctx.fillRect(0, 0, width, height);

  const emeraldGlow = ctx.createRadialGradient(880, 1540, 40, 880, 1540, 720);
  emeraldGlow.addColorStop(0, "rgba(16, 185, 129, 0.25)");
  emeraldGlow.addColorStop(1, "rgba(16, 185, 129, 0)");
  ctx.fillStyle = emeraldGlow;
  ctx.fillRect(0, 0, width, height);

  // Outer Card Frame
  drawRoundedRect(ctx, 56, 72, width - 112, height - 144, 48);
  ctx.fillStyle = "rgba(18, 18, 22, 0.78)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
  ctx.stroke();

  ctx.direction = "rtl";
  ctx.textAlign = "center";

  // Brand Header
  ctx.fillStyle = "#F59E0B";
  ctx.font = "800 42px Cairo, sans-serif";
  ctx.fillText("نظام ٢٠٢٧ • LAWATY", width / 2, 185);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 78px Cairo, sans-serif";
  ctx.fillText("لواتي × ٢٠٢٧", width / 2, 285);

  // Progress Ring
  const cx = width / 2;
  const cy = 580;
  const radius = 195;

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 28;
  ctx.strokeStyle = "#1E1E28";
  ctx.stroke();

  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + (Math.PI * 2 * Math.max(0, Math.min(100, input.percent))) / 100;
  const ringGrad = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
  ringGrad.addColorStop(0, "#8B5CF6");
  ringGrad.addColorStop(0.55, "#10B981");
  ringGrad.addColorStop(1, "#F59E0B");

  if (input.percent > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.lineWidth = 28;
    ctx.lineCap = "round";
    ctx.strokeStyle = ringGrad;
    ctx.stroke();
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 112px Cairo, sans-serif";
  ctx.fillText(`${input.percent}%`, cx, cy + 25);

  ctx.fillStyle = "#A1A1B2";
  ctx.font = "700 34px Cairo, sans-serif";
  ctx.fillText(`${input.completedCount} من ${input.totalCount} هدف مكتمل`, cx, cy + 90);

  // Rank Pill
  drawRoundedRect(ctx, 210, 845, width - 420, 86, 43);
  ctx.fillStyle = "rgba(245, 158, 11, 0.14)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
  ctx.stroke();
  ctx.fillStyle = "#FBBF24";
  ctx.font = "800 38px Cairo, sans-serif";
  ctx.fillText(`الرتبة: ${input.rankTitle}`, cx, 902);

  // Stats Row
  const statsY = 980;
  const boxW = 430;
  const boxH = 160;

  // XP Box
  drawRoundedRect(ctx, 100, statsY, boxW, boxH, 30);
  ctx.fillStyle = "rgba(139, 92, 246, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(139, 92, 246, 0.35)";
  ctx.stroke();
  ctx.fillStyle = "#C4B5FD";
  ctx.font = "700 30px Cairo, sans-serif";
  ctx.fillText("إجمالي الخبرة", 100 + boxW / 2, statsY + 58);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 52px Cairo, sans-serif";
  ctx.fillText(`${input.xp.toLocaleString("en-US")} XP`, 100 + boxW / 2, statsY + 124);

  // Days Left Box
  drawRoundedRect(ctx, width - 100 - boxW, statsY, boxW, boxH, 30);
  ctx.fillStyle = "rgba(16, 185, 129, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(16, 185, 129, 0.35)";
  ctx.stroke();
  ctx.fillStyle = "#6EE7B7";
  ctx.font = "700 30px Cairo, sans-serif";
  ctx.fillText("متبقي في ٢٠٢٧", width - 100 - boxW / 2, statsY + 58);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 52px Cairo, sans-serif";
  ctx.fillText(`${input.daysLeft} يوم`, width - 100 - boxW / 2, statsY + 124);

  // Highlighted Completed Goals
  ctx.textAlign = "right";
  ctx.fillStyle = "#E4E4EE";
  ctx.font = "800 36px Cairo, sans-serif";
  ctx.fillText("أبرز الإنجازات المحققة:", width - 108, 1225);

  const items = input.highlightedGoals.slice(0, 4);
  if (items.length === 0) {
    drawRoundedRect(ctx, 100, 1265, width - 200, 140, 28);
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = "#9CA3AF";
    ctx.font = "700 34px Cairo, sans-serif";
    ctx.fillText("الرحلة لسه بتبدأ.. ٢٠٢٧ سنة الإنجازات!", cx, 1345);
  } else {
    items.forEach((goal, idx) => {
      const y = 1265 + idx * 124;
      drawRoundedRect(ctx, 100, y, width - 200, 104, 24);
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle =
        goal.difficulty === "Legendary"
          ? "rgba(245, 158, 11, 0.45)"
          : "rgba(16, 185, 129, 0.3)";
      ctx.stroke();

      ctx.textAlign = "right";
      ctx.fillStyle = goal.difficulty === "Legendary" ? "#FBBF24" : "#34D399";
      ctx.font = "800 32px Cairo, sans-serif";
      const lines = wrapText(ctx, `✓  ${goal.title}`, width - 260);
      ctx.fillStyle = "#F4F4F6";
      ctx.font = "700 30px Cairo, sans-serif";
      ctx.fillText(lines[0], width - 135, y + (lines.length > 1 ? 45 : 62));
      if (lines[1]) {
        ctx.fillText(lines[1], width - 135, y + 84);
      }
    });
  }

  // Footer
  ctx.textAlign = "center";
  ctx.fillStyle = "#717182";
  ctx.font = "700 28px Cairo, sans-serif";
  ctx.fillText("Lawaty 2027 • رحلة الـ ٢١ هدف", cx, height - 125);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error("فشل إنشاء الصورة"));
      else resolve(blob);
    }, "image/png");
  });
}

export async function shareOrDownloadStoryCard(input: ShareCardInput): Promise<"shared" | "downloaded"> {
  const blob = await generateStoryCardBlob(input);
  const file = new File([blob], "lawaty-2027-story.png", { type: "image/png" });

  if (
    typeof navigator !== "undefined" &&
    "canShare" in navigator &&
    navigator.canShare?.({ files: [file] })
  ) {
    try {
      await navigator.share({
        title: "إنجازي في نظام ٢٠٢٧",
        text: `وصلت لـ ${input.percent}% من أهداف ٢٠٢٧ (${input.xp} XP) 🔥`,
        files: [file],
      });
      return "shared";
    } catch {
      // Fallback to download if user cancels or share fails
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "lawaty-2027-story.png";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return "downloaded";
}
