// Activity & Streak Anchor Tile (half width, crisp alabaster yin-yang counterpart to Stats).
import { text, label, anim, sq, rollNumber, delayed, shapes, deco, fmt } from "../render/svg.mjs";
import { fit } from "../render/fonts.mjs";
import { ANCHOR, HEATMAP_LIGHT, R } from "../render/theme.mjs";
import { W, pill } from "./kit.mjs";
import { ROW_H } from "./stats.mjs";

const C = ANCHOR.alabaster;

export function tiles({ profile, stats }) {
  const { streaks, tempo } = stats.derived;
  return [
    {
      key: "activity",
      slot: "half",
      group: "telemetry",
      href: `https://github.com/${profile.handle}`,
      themed: false,
      alt: `${streaks.longest}-day longest streak, ${tempo}`,
      draw: () => draw(stats),
    },
  ];
}

function levelOf(count, maxDay) {
  if (count <= 0) return 0;
  const denom = Math.max(4, maxDay);
  const ratio = count / denom;
  if (ratio <= 0.2) return 1;
  if (ratio <= 0.45) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

function draw(stats) {
  const w = W.half;
  const h = ROW_H;
  const P = R.pad + 12;
  const { streaks, activeDays, peakDay, tempo, maxDay, weeks } = stats.derived;

  let b = "";
  b += anim(label(P, P + 12, "ACTIVITY · LAST 365 DAYS", { fill: C.faint, size: 10 }), "fade");

  const badge = pill(0, 0, tempo, { bg: C.fg, fg: C.bg, size: 9.5, h: 24, px: 10 });
  b += anim(badge.svg, "pop", w - P - badge.w, P - 4);

  const nStr = String(streaks.longest);
  const nSize = fit(nStr, "display", 78, w - P * 2 - 120, 46);
  const numY = P + 104;
  b += anim(rollNumber(P - 2, numY, nStr, { size: nSize, fill: C.fg, delay: 0.22 }), "rise");
  b += anim(text(P, numY + 28, "day longest streak", { f: "displaySemi", size: 21, fill: C.sub }), "rise");
  b += anim(
    text(
      P,
      numY + 50,
      `${streaks.current}d current · ${fmt(activeDays)} active days · peak ${peakDay}`,
      { f: "mono", size: 11, fill: C.faint, tabular: true }
    ),
    "fade"
  );

  // Inner concentric white tile holding the last 26 weeks monochrome heatmap
  const boxY = numY + 72;
  const boxW = w - R.pad * 2;
  const boxH = h - R.pad - boxY;
  let hm = sq(0, 0, boxW, boxH, { r: R.tile, fill: C.tile, stroke: C.tileStroke, sw: 1 });

  const shownWeeks = weeks.slice(-26);
  const padX = 16;
  const padTop = 28;
  const cols = Math.max(1, shownWeeks.length);
  const gap = 3.5;
  const cell = Math.min(11.5, Math.floor(((boxW - padX * 2 - gap * (cols - 1)) / cols) * 10) / 10);
  const gridW = cols * cell + (cols - 1) * gap;
  const startX = (boxW - gridW) / 2;

  hm += label(padX, 18, "26-WEEK CADENCE", { fill: C.faint, size: 9 });
  // Legend swatches on top right
  const legX = boxW - padX - 5 * 9 - 24;
  hm += text(legX - 6, 18, "LESS", { f: "mono", size: 8.5, fill: C.faint, anchor: "end" });
  HEATMAP_LIGHT.forEach((col, idx) => {
    hm += sq(legX + idx * 9, 11, 7, 7, { r: R.cell, fill: col });
  });
  hm += text(legX + 5 * 9 + 4, 18, "MORE", { f: "mono", size: 8.5, fill: C.faint });

  let cellsSvg = "";
  shownWeeks.forEach((wk, ci) => {
    wk.forEach((day, ri) => {
      const cx = startX + ci * (cell + gap);
      const cy = padTop + ri * (cell + gap);
      const lvl = levelOf(day.count, maxDay);
      cellsSvg += sq(cx, cy, cell, cell, { r: R.cell, fill: HEATMAP_LIGHT[lvl] });
    });
  });
  hm += delayed(cellsSvg, "fade", 0.35);

  b += anim(hm, "rise", R.pad, boxY);

  const decor =
    deco(shapes.grid(w - 140, 0, 140, 140, 22, C.deco, 0.04), "fade", 0) +
    deco(shapes.crosshair(w - 42, 86, 14, C.deco, 0.22), "fade", 0.2) +
    shapes.grain(w, h, 0.03, 23);

  return { w, h, body: b, decor, bg: C.bg, stroke: C.stroke, title: `${streaks.longest}-day longest streak` };
}
