// Hero Anchor Tile (full width, deep obsidian editorial monochrome).
import { text, label, anim, sq, shapes, deco } from "../render/svg.mjs";
import { fit, wrap } from "../render/fonts.mjs";
import { ANCHOR, R } from "../render/theme.mjs";
import { W, arrow, pill } from "./kit.mjs";

const C = ANCHOR.obsidian;

export function tiles({ profile }) {
  return [
    {
      key: "hero",
      slot: "full",
      group: "hero",
      href: profile.links?.website || `https://github.com/${profile.handle}`,
      themed: false,
      alt: `${profile.name} — ${profile.headline}`,
      draw: () => draw(profile),
    },
  ];
}

function draw(profile) {
  const w = W.full;
  const h = 290;
  const P = R.pad + 16;

  let b = "";

  // Top row: editorial index + pulsing availability pill
  b += anim(label(P, P + 12, "01 / GITHUB PROFILE · MONOCHROME EDITION", { fill: C.faint, size: 10 }), "fade");
  if (profile.availability) {
    const badge = pill(0, 0, profile.availability, {
      bg: C.tile,
      stroke: C.tileStroke,
      fg: C.fg,
      size: 10,
      h: 26,
      px: 12,
      dot: C.accent,
    });
    b += anim(badge.svg, "fade", w - P - badge.w, P - 4);
  }

  // Main display name
  const nameSize = fit(profile.name, "display", 54, w - P * 2 - 110, 34);
  b += anim(text(P, P + 86, profile.name, { f: "display", size: nameSize, fill: C.fg }), "rise");

  // Headline & capped-measure tagline (better-typography: 60-75 char measure, 1.45+ line-height)
  b += anim(text(P, P + 118, profile.headline, { f: "semibold", size: 17.5, fill: C.sub }), "rise");
  const tagLines = wrap(profile.tagline, "regular", 14, 580, 2);
  let ty = P + 146;
  for (const line of tagLines) {
    b += anim(text(P, ty, line, { f: "regular", size: 14, fill: C.faint }), "rise");
    ty += 21;
  }

  // Bottom metadata bar separated by hairline rule
  const barY = h - 56;
  b += `<path d="M${P} ${barY}H${w - P}" stroke="${C.stroke}" stroke-width="1"/>`;
  const domain = (profile.links?.website || "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  const metaParts = [profile.location, `@${profile.handle}`, domain].filter(Boolean).join("   ·   ");
  b += anim(text(P, barY + 32, metaParts, { f: "mono", size: 11.5, fill: C.sub }), "fade");

  // Interactive link cue on trailing edge
  b += anim(
    arrow(w - P - 28, barY + 13, { fill: C.accent, color: C.bg, s: 28 }),
    "pop"
  );

  // Architectural geometric monochrome artwork (right quadrant)
  const decor =
    deco(shapes.grid(w - 290, 0, 290, barY, 28, C.deco, 0.045), "fade", 0) +
    deco(shapes.rings(w - 92, 118, 36, C.deco, 5, 22, 1, 0.16), "fade", 0.1) +
    deco(shapes.arc(w - 92, 118, 80, 210, 330, C.deco, 1.6, 0.4), "fade", 0.18) +
    deco(shapes.crosshair(w - 92, 118, 18, C.deco, 0.45), "fade", 0.2) +
    deco(shapes.dots(w - 230, 56, 5, 4, 16, C.deco, 1.15, 0.22), "fade", 0.22) +
    shapes.grain(w, h, 0.045, 11);

  return { w, h, body: b, decor, bg: C.bg, stroke: C.stroke, title: `${profile.name} — ${profile.headline}` };
}
