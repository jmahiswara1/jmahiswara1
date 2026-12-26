// Optional WakaTime Anchor Tile (auto-activates when profile.wakatime.shareJson or WAKATIME_SHARE_JSON is configured).
import { text, label, anim, sq, rollNumber, delayed, shapes, deco, fmt } from "../render/svg.mjs";
import { fit, truncate } from "../render/fonts.mjs";
import { ANCHOR, R } from "../render/theme.mjs";
import { W, arrow } from "./kit.mjs";

const C = ANCHOR.alabaster;
export const WAKA_H = 376;

export function tiles({ stats, profile }) {
  if (!stats.wakatime) return [];
  return [
    {
      key: "wakatime",
      slot: "half",
      group: "time",
      href: profile.wakatime?.url || "https://wakatime.com",
      themed: false,
      alt: `${fmt(stats.wakatime.hours)} hours of coding tracked on WakaTime`,
      draw: () => draw(stats.wakatime),
    },
  ];
}

function draw(wk) {
  const w = W.half;
  const h = WAKA_H;
  const P = R.pad + 12;

  let b = "";
  b += anim(label(P, P + 12, `WAKATIME · ${wk.since || "ALL TIME"}`, { fill: C.faint, size: 10 }), "fade");
  b += anim(arrow(w - P - 24, P - 4, { fill: C.tile, stroke: C.tileStroke, color: C.fg, s: 24 }), "pop");

  const nStr = fmt(wk.hours);
  const nSize = fit(nStr, "display", 74, w - P * 2, 44);
  const numY = P + 98;
  b += anim(rollNumber(P - 2, numY, nStr, { size: nSize, fill: C.fg, delay: 0.18 }), "rise");
  b += anim(text(P, numY + 28, "hours in the editor", { f: "displaySemi", size: 20, fill: C.sub }), "rise");
  if (wk.dailyAvg) {
    b += anim(text(P, numY + 48, `${wk.dailyAvg} daily average`, { f: "mono", size: 11, fill: C.faint }), "fade");
  }

  const boxY = numY + 68;
  const boxW = w - R.pad * 2;
  const boxH = h - R.pad - boxY;
  let inner = sq(0, 0, boxW, boxH, { r: R.tile, fill: C.tile, stroke: C.tileStroke, sw: 1 });

  const cols = [
    ["Languages", wk.languages || []],
    ["Editors", wk.editors || []],
    ["OS", wk.os || []],
  ];
  const pad = 14;
  const gap = 14;
  const colW = (boxW - pad * 2 - gap * 2) / 3;

  cols.forEach(([title, rows], ci) => {
    const x0 = pad + ci * (colW + gap);
    let yy = 24;
    inner += label(x0, yy, title, { fill: C.faint, size: 9 });
    yy += 10;
    rows.slice(0, 3).forEach((r, ri) => {
      inner += text(x0, yy + 14, truncate(r.name, "semibold", 11, colW - 28), { f: "semibold", size: 11, fill: C.fg });
      inner += text(x0 + colW, yy + 14, `${r.pct}%`, { f: "mono", size: 9.5, fill: C.faint, anchor: "end", tabular: true });
      inner += sq(x0, yy + 20, colW, 4, { r: "pill", fill: C.track });
      inner += delayed(
        sq(x0, yy + 20, Math.max(5, (colW * Math.min(100, r.pct)) / 100), 4, { r: "pill", fill: C.fg }),
        "sweep",
        0.4 + ci * 0.1 + ri * 0.05
      );
      yy += 38;
    });
  });

  b += anim(inner, "rise", R.pad, boxY);

  const decor =
    deco(shapes.dots(w - 108, 42, 4, 3, 14, C.deco, 1, 0.16), "fade", 0.14) +
    shapes.grain(w, h, 0.03, 37);

  return { w, h, body: b, decor, bg: C.bg, stroke: C.stroke, title: `${nStr} hours tracked on WakaTime` };
}
