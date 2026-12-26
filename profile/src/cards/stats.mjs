// GitHub Stats Anchor Tile (half width, deep obsidian, paired with Activity alabaster tile).
import { text, label, anim, sq, rollNumber, shapes, deco, fmt } from "../render/svg.mjs";
import { fit } from "../render/fonts.mjs";
import { ANCHOR, R } from "../render/theme.mjs";
import { W, arrow } from "./kit.mjs";

const C = ANCHOR.obsidian;
export const ROW_H = 388;

export function tiles({ profile, stats }) {
  const total = stats.allTime.contributions;
  return [
    {
      key: "stats",
      slot: "half",
      group: "telemetry",
      href: `https://github.com/${profile.handle}`,
      themed: false,
      alt: `GitHub stats: ${fmt(total)} total contributions since ${stats.createdYear}`,
      draw: () => draw(stats),
    },
  ];
}

function draw(stats) {
  const w = W.half;
  const h = ROW_H;
  const P = R.pad + 12;

  let b = "";
  b += anim(label(P, P + 12, `GITHUB STATS · SINCE ${stats.createdYear}`, { fill: C.faint, size: 10 }), "fade");
  b += anim(arrow(w - P - 24, P - 4, { fill: C.tile, stroke: C.tileStroke, color: C.fg, s: 24 }), "pop");

  const nStr = fmt(stats.allTime.contributions);
  const nSize = fit(nStr, "display", 78, w - P * 2, 46);
  const numY = P + 104;
  b += anim(rollNumber(P - 2, numY, nStr, { size: nSize, fill: C.fg, delay: 0.16 }), "rise");
  b += anim(text(P, numY + 28, "all-time contributions", { f: "displaySemi", size: 21, fill: C.sub }), "rise");
  b += anim(
    text(P, numY + 50, `${fmt(stats.recent.total)} in the last 365 days`, { f: "mono", size: 11.5, fill: C.faint, tabular: true }),
    "fade"
  );

  // Inner concentric 2x2 metric matrix (R.tile = R.card - R.pad)
  const boxY = numY + 72;
  const boxW = w - R.pad * 2;
  const boxH = h - R.pad - boxY;
  let grid = sq(0, 0, boxW, boxH, { r: R.tile, fill: C.tile, stroke: C.tileStroke, sw: 1 });

  const midX = Math.round(boxW / 2);
  const midY = Math.round(boxH / 2);
  grid += `<path d="M${midX} 14V${boxH - 14}M16 ${midY}H${boxW - 16}" stroke="${C.tileStroke}" stroke-width="1"/>`;

  const cells = [
    { x: 18, y: 18, k: "COMMITS", v: fmt(stats.allTime.commits) },
    { x: midX + 18, y: 18, k: "PUBLIC REPOS", v: fmt(stats.repos.public) },
    { x: 18, y: midY + 14, k: "TOTAL STARS", v: fmt(stats.repos.stars) },
    { x: midX + 18, y: midY + 14, k: "PRS & ISSUES", v: fmt(stats.allTime.prs + stats.allTime.issues) },
  ];

  for (const c of cells) {
    grid += label(c.x, c.y + 10, c.k, { fill: C.faint, size: 9.5 });
    grid += text(c.x, c.y + 38, c.v, { f: "display", size: 24, fill: C.fg, tabular: true });
  }

  b += anim(grid, "rise", R.pad, boxY);

  const decor =
    deco(shapes.rings(w - 34, 62, 26, C.deco, 3, 18, 1, 0.14), "fade", 0.1) +
    deco(shapes.dots(w - 114, 42, 4, 3, 14, C.deco, 1, 0.2), "fade", 0.18) +
    shapes.grain(w, h, 0.04, 19);

  return { w, h, body: b, decor, bg: C.bg, stroke: C.stroke, title: `${nStr} all-time contributions` };
}
