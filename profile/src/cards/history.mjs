// Contribution History Anchor Tile (half width, deep obsidian, height matches its row partner).
import { text, label, anim, sq, delayed, shapes, deco, fmt } from "../render/svg.mjs";
import { ANCHOR, R } from "../render/theme.mjs";
import { W, pill } from "./kit.mjs";
import { HALF_H } from "./languages.mjs";
import { WAKA_H } from "./wakatime.mjs";

const C = ANCHOR.obsidian;

export function tiles({ profile, stats }) {
  const yearly = stats.yearly || [];
  if (!yearly.length) return [];
  const rowH = stats.wakatime ? WAKA_H : HALF_H;
  return [
    {
      key: "history",
      slot: "half",
      group: "time",
      href: `https://github.com/${profile.handle}`,
      themed: false,
      alt: `Contributions per year since ${yearly[0].year}`,
      draw: () => draw(yearly, rowH),
    },
  ];
}

function draw(yearly, h) {
  const w = W.half;
  const P = R.pad + 12;
  const peak = yearly.reduce((best, y) => (y.count > best.count ? y : best), yearly[0]);
  const maxVal = Math.max(1, peak.count);

  let b = "";
  b += anim(label(P, P + 12, `YEARLY HISTORY · ${yearly[0].year}–${yearly[yearly.length - 1].year}`, { fill: C.faint, size: 10 }), "fade");
  const badge = pill(0, 0, `PEAK ${peak.year}`, { bg: C.accent, fg: C.bg, size: 9.5, h: 24, px: 10 });
  b += anim(badge.svg, "pop", w - P - badge.w, P - 4);

  b += anim(text(P, P + 60, `${fmt(peak.count)}`, { f: "display", size: 38, fill: C.fg, tabular: true }), "rise");
  b += anim(
    text(P, P + 84, `highest annual output in ${peak.year}`, { f: "mono", size: 11, fill: C.faint }),
    "fade"
  );

  // Inner concentric tile holding vertical monochrome bar chart
  const boxY = P + 106;
  const boxW = w - R.pad * 2;
  const boxH = h - R.pad - boxY;
  let chart = sq(0, 0, boxW, boxH, { r: R.tile, fill: C.tile, stroke: C.tileStroke, sw: 1 });

  const padX = 24;
  const baseY = boxH - 34;
  const topY = 30;
  const maxBarH = baseY - topY;
  const count = yearly.length;
  const gap = count <= 3 ? 28 : 14;
  const barW = Math.min(72, Math.floor((boxW - padX * 2 - gap * (count - 1)) / count));
  const totalW = count * barW + (count - 1) * gap;
  const startX = (boxW - totalW) / 2;

  // Baseline hairline
  chart += `<path d="M18 ${baseY}H${boxW - 18}" stroke="${C.tileStroke}" stroke-width="1"/>`;

  yearly.forEach((item, i) => {
    const isPeak = item.year === peak.year;
    // Gentle root scale keeps massive growth readable while preserving strict monotonic order
    const ratio = Math.sqrt(Math.max(0, item.count) / maxVal);
    const bh = Math.max(12, Math.round(ratio * maxBarH));
    const bx = startX + i * (barW + gap);
    const by = baseY - bh;
    const fill = isPeak ? C.accent : "#6B6B6B";

    chart += delayed(sq(bx, by, barW, bh, { r: R.chip, fill }), "grow", 0.25 + i * 0.08);
    chart += delayed(
      text(bx + barW / 2, by - 8, fmt(item.count), {
        f: "mono",
        size: 10.5,
        fill: isPeak ? C.fg : C.sub,
        anchor: "middle",
        tabular: true,
      }),
      "fade",
      0.42 + i * 0.08
    );
    chart += text(bx + barW / 2, baseY + 18, String(item.year), {
      f: "mono",
      size: 11,
      fill: isPeak ? C.fg : C.faint,
      anchor: "middle",
      tabular: true,
    });
  });

  b += anim(chart, "rise", R.pad, boxY);

  const decor =
    deco(shapes.grid(w - 136, 0, 136, 120, 22, C.deco, 0.04), "fade", 0) +
    shapes.grain(w, h, 0.04, 41);

  return { w, h, body: b, decor, bg: C.bg, stroke: C.stroke, title: `Yearly contributions since ${yearly[0].year}` };
}
