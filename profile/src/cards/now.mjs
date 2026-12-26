// "Now" Neutral Surface Tile (full width, Light/Dark adaptive).
import { text, label, anim, sq, shapes, deco } from "../render/svg.mjs";
import { wrap, truncate } from "../render/fonts.mjs";
import { R } from "../render/theme.mjs";
import { W, arrow, pill, fmtDate } from "./kit.mjs";

export function tiles({ profile, stats }) {
  if (!profile.now) return [];
  return [
    {
      key: "now",
      slot: "full",
      group: "now",
      href: profile.links?.website || `https://github.com/${profile.handle}`,
      themed: true,
      alt: `Now: ${profile.now.headline}`,
      draw: (t) => draw(profile.now, stats.latestRepo, t),
    },
  ];
}

function draw(now, latestRepo, t) {
  const w = W.full;
  const h = 174;
  const P = R.pad + 14;

  let b = "";
  b += anim(label(P, P + 12, "NOW · CURRENT FOCUS", { fill: t.faint, size: 10 }), "fade");

  if (latestRepo?.name) {
    const repoLabel = `LATEST PUSH · ${truncate(latestRepo.name, "mono", 9.5, 190)}${latestRepo.pushedAt ? ` · ${fmtDate(latestRepo.pushedAt)}` : ""}`;
    const p = pill(0, 0, repoLabel, {
      bg: t.tile,
      stroke: t.tileStroke,
      fg: t.muted,
      size: 9.5,
      h: 24,
      px: 10,
      dot: t.text,
    });
    b += anim(p.svg, "fade", w - P - p.w, P - 4);
  }

  b += anim(text(P, P + 54, truncate(now.headline, "displaySemi", 23, w - P * 2 - 54), { f: "displaySemi", size: 23, fill: t.text }), "rise");

  const lines = wrap(now.body, "regular", 13.8, w - P * 2 - 80, 2);
  let ly = P + 84;
  for (const line of lines) {
    b += anim(text(P, ly, line, { f: "regular", size: 13.8, fill: t.muted }), "rise");
    ly += 21;
  }

  b += anim(arrow(w - P - 28, h - P - 24, { fill: t.tile, stroke: t.tileStroke, color: t.text, s: 28 }), "pop");

  const decor =
    deco(shapes.dots(w - 130, 56, 5, 3, 14, t.text, 1, 0.08), "fade", 0.1) +
    sq(P, h - 18, 48, 2, { r: "pill", fill: t.text, opacity: 0.25 });

  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: `Now: ${now.headline}` };
}
