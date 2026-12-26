// Top Languages Tile.
// Automatically adapts slot & surface polarity:
// - When WakaTime is inactive: half-width Alabaster anchor paired with Obsidian History (checkerboard rhythm).
// - When WakaTime is active: full-width Neutral adaptive tile above WakaTime + History.
import { text, label, anim, sq, delayed, shapes, deco } from "../render/svg.mjs";
import { truncate } from "../render/fonts.mjs";
import { ANCHOR, SERIES_ON_LIGHT, SERIES_ON_DARK, R } from "../render/theme.mjs";
import { W, arrow } from "./kit.mjs";

export const HALF_H = 336;

export function tiles({ profile, stats }) {
  const langs = stats.derived.languages || [];
  if (!langs.length) return [];
  const hasWaka = Boolean(stats.wakatime);
  const top = langs[0];

  if (hasWaka) {
    return [
      {
        key: "languages",
        slot: "full",
        group: "languages",
        href: `https://github.com/${profile.handle}?tab=repositories`,
        themed: true,
        alt: `Top language: ${top.name} (${top.pct}%)`,
        draw: (t) => drawFull(langs, t),
      },
    ];
  }

  return [
    {
      key: "languages",
      slot: "half",
      group: "time",
      href: `https://github.com/${profile.handle}?tab=repositories`,
      themed: false,
      alt: `Top language: ${top.name} (${top.pct}%)`,
      draw: () => drawHalf(langs),
    },
  ];
}

function drawBar(x, y, barW, barH, langs, palette) {
  const gap = 3;
  const usable = barW - gap * Math.max(0, langs.length - 1);
  const sumPct = langs.reduce((a, l) => a + l.pct, 0) || 100;
  let cx = x;
  let out = "";
  langs.forEach((l, i) => {
    const segW = Math.max(8, (usable * l.pct) / sumPct);
    const wClamped = i === langs.length - 1 ? Math.max(6, x + barW - cx) : Math.min(segW, x + barW - cx);
    if (wClamped > 0) {
      out += delayed(
        sq(cx, y, wClamped, barH, { r: 4, fill: palette[i % palette.length] }),
        "sweep",
        0.24 + i * 0.06
      );
      cx += wClamped + gap;
    }
  });
  return out;
}

function drawHalf(langs) {
  const C = ANCHOR.alabaster;
  const w = W.half;
  const h = HALF_H;
  const P = R.pad + 12;
  const top = langs[0];

  let b = "";
  b += anim(label(P, P + 12, "TOP LANGUAGES · PUBLIC REPOS", { fill: C.faint, size: 10 }), "fade");
  b += anim(arrow(w - P - 24, P - 4, { fill: C.tile, stroke: C.tileStroke, color: C.fg, s: 24 }), "pop");

  b += anim(text(P, P + 62, top.name, { f: "display", size: 38, fill: C.fg }), "rise");
  b += anim(
    text(P, P + 86, `${top.pct.toFixed(1)}% of measured codebase across owned repos`, { f: "mono", size: 11, fill: C.faint, tabular: true }),
    "fade"
  );

  // Stacked monochrome bar
  const barY = P + 106;
  b += drawBar(P, barY, w - P * 2, 14, langs, SERIES_ON_LIGHT);

  // Inner concentric tile with 2-column language breakdown
  const boxY = barY + 28;
  const boxW = w - R.pad * 2;
  const boxH = h - R.pad - boxY;
  let list = sq(0, 0, boxW, boxH, { r: R.tile, fill: C.tile, stroke: C.tileStroke, sw: 1 });

  const pad = 16;
  const colGap = 20;
  const colW = (boxW - pad * 2 - colGap) / 2;
  langs.slice(0, 6).forEach((l, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = pad + col * (colW + colGap);
    const y = 26 + row * 38;
    list += sq(x, y - 9, 10, 10, { r: 2.5, fill: SERIES_ON_LIGHT[i % SERIES_ON_LIGHT.length] });
    list += text(x + 17, y, truncate(l.name, "semibold", 12.5, colW - 60), { f: "semibold", size: 12.5, fill: C.fg });
    list += text(x + colW, y, `${l.pct.toFixed(1)}%`, { f: "mono", size: 11, fill: C.faint, anchor: "end", tabular: true });
    // Micro bar
    list += sq(x, y + 8, colW, 3.5, { r: "pill", fill: C.track });
    list += delayed(
      sq(x, y + 8, Math.max(6, (colW * Math.min(100, l.pct)) / 100), 3.5, {
        r: "pill",
        fill: SERIES_ON_LIGHT[i % SERIES_ON_LIGHT.length],
      }),
      "sweep",
      0.35 + i * 0.05
    );
  });

  b += anim(list, "rise", R.pad, boxY);

  const decor =
    deco(shapes.rings(w - 28, 48, 22, C.deco, 3, 14, 1, 0.08), "fade", 0.1) +
    shapes.grain(w, h, 0.025, 31);

  return { w, h, body: b, decor, bg: C.bg, stroke: C.stroke, title: `Top language: ${top.name}` };
}

function drawFull(langs, t) {
  const w = W.full;
  const h = 216;
  const P = R.pad + 12;
  const top = langs[0];
  const series = t.name === "dark" ? SERIES_ON_DARK : SERIES_ON_LIGHT;

  let b = "";
  b += anim(label(P, P + 12, "TOP LANGUAGES · PUBLIC REPOS", { fill: t.faint, size: 10 }), "fade");
  b += anim(text(P, P + 54, `${top.name} leads at ${top.pct.toFixed(1)}%`, { f: "display", size: 32, fill: t.text }), "rise");
  b += anim(arrow(w - P - 26, P - 2, { fill: t.tile, stroke: t.tileStroke, color: t.text, s: 26 }), "pop");

  const barY = P + 74;
  b += drawBar(P, barY, w - P * 2, 14, langs, series);

  const boxY = barY + 26;
  const boxW = w - R.pad * 2;
  const boxH = h - R.pad - boxY;
  let list = sq(0, 0, boxW, boxH, { r: R.tile, fill: t.tile, stroke: t.tileStroke, sw: 1 });

  const pad = 18;
  const cols = Math.min(6, langs.length);
  const gap = 16;
  const colW = (boxW - pad * 2 - gap * (cols - 1)) / cols;
  langs.slice(0, cols).forEach((l, i) => {
    const x = pad + i * (colW + gap);
    list += sq(x, 18, 9, 9, { r: 2.5, fill: series[i % series.length] });
    list += text(x + 15, 26, truncate(l.name, "semibold", 12, colW - 15), { f: "semibold", size: 12, fill: t.text });
    list += text(x, 48, `${l.pct.toFixed(1)}%`, { f: "mono", size: 13, fill: t.muted, tabular: true });
  });

  b += anim(list, "rise", R.pad, boxY);

  return { w, h, body: b, bg: t.surface, stroke: t.stroke, title: `Top language: ${top.name}` };
}
