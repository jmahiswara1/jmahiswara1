// Optional WakaTime Anchor Tile (auto-activates when profile.wakatime.shareJson or WAKATIME_SHARE_JSON is configured).
// Supports both WakaTime breakdown JSON (languages/editors/OS) and Coding Activity JSON (grand_total/best_day/range).
import { text, label, anim, sq, rollNumber, delayed, shapes, deco, fmt } from "../render/svg.mjs";
import { fit, truncate } from "../render/fonts.mjs";
import { ANCHOR, R } from "../render/theme.mjs";
import { W, arrow, fmtDate } from "./kit.mjs";

const C = ANCHOR.alabaster;
export const WAKA_H = 376;

function compactDuration(str) {
  if (!str) return "—";
  return String(str)
    .replace(/\s*hrs?\b/gi, "h")
    .replace(/\s*mins?\b/gi, "m")
    .replace(/\s*secs?\b/gi, "s")
    .replace(/\s+/g, " ")
    .trim();
}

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
  const sinceLabel = wk.since ? (String(wk.since).toLowerCase() === "all time" ? "ALL TIME" : `SINCE ${wk.since}`) : "ALL TIME";
  b += anim(label(P, P + 12, `WAKATIME · ${sinceLabel}`, { fill: C.faint, size: 10 }), "fade");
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

  const hasBreakdown =
    (wk.languages && wk.languages.length > 0) ||
    (wk.editors && wk.editors.length > 0) ||
    (wk.os && wk.os.length > 0);

  if (hasBreakdown) {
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
  } else {
    // 2x2 monochrome metric matrix matching stats.mjs rhythm
    const midX = Math.round(boxW / 2);
    const midY = Math.round(boxH / 2);
    inner += `<path d="M${midX} 14V${boxH - 14}M16 ${midY}H${boxW - 16}" stroke="${C.tileStroke}" stroke-width="1"/>`;

    const activeVal =
      wk.activeDays != null && wk.totalDays != null
        ? `${fmt(wk.activeDays)} / ${fmt(wk.totalDays)}`
        : wk.activeDays != null
          ? fmt(wk.activeDays)
          : "—";

    const cells = [
      {
        x: 18,
        y: 16,
        k: "DAILY AVERAGE",
        v: compactDuration(wk.dailyAvg),
        sub: null,
      },
      {
        x: midX + 18,
        y: 16,
        k: "ACTIVE DAYS",
        v: activeVal,
        sub: null,
      },
      {
        x: 18,
        y: midY + 13,
        k: "BEST DAY",
        v: wk.bestDay?.text ? compactDuration(wk.bestDay.text) : "—",
        sub: wk.bestDay?.date ? fmtDate(wk.bestDay.date) : null,
      },
      {
        x: midX + 18,
        y: midY + 13,
        k: "ALL ACTIVITY",
        v: wk.totalInclOther != null ? `${fmt(wk.totalInclOther)} hrs` : `${nStr} hrs`,
        sub: wk.totalInclOther != null ? "incl. other" : null,
      },
    ];

    for (const c of cells) {
      inner += label(c.x, c.y + 10, c.k, { fill: C.faint, size: 9.2 });
      const valSize = fit(c.v, "display", 22, midX - 32, 16);
      inner += text(c.x, c.y + 37, c.v, { f: "display", size: valSize, fill: C.fg, tabular: true });
      if (c.sub) {
        inner += text(c.x, c.y + 52, c.sub, { f: "mono", size: 9.2, fill: C.faint, tabular: true });
      }
    }
  }

  b += anim(inner, "rise", R.pad, boxY);

  const decor =
    deco(shapes.dots(w - 108, 42, 4, 3, 14, C.deco, 1, 0.16), "fade", 0.14) +
    shapes.grain(w, h, 0.03, 37);

  return { w, h, body: b, decor, bg: C.bg, stroke: C.stroke, title: `${nStr} hours tracked on WakaTime` };
}
