// Experience Neutral Surface Tile (half width, paired at exact height with Education).
import { text, label, anim, sq, shapes, deco } from "../render/svg.mjs";
import { truncate } from "../render/fonts.mjs";
import { R } from "../render/theme.mjs";
import { W, arrow, fmtYM } from "./kit.mjs";

export const BIO_H = 392;

export function tiles({ profile }) {
  if (!profile.experience?.length) return [];
  const top = profile.experience[0];
  return [
    {
      key: "experience",
      slot: "half",
      group: "bio",
      href: profile.links?.linkedin || profile.links?.website,
      themed: true,
      alt: `Experience: ${top.role} at ${top.company}`,
      draw: (t) => draw(profile.experience, t),
    },
  ];
}

function draw(items, t) {
  const w = W.half;
  const h = BIO_H;
  const P = R.pad + 12;

  let b = "";
  b += anim(label(P, P + 12, "EXPERIENCE", { fill: t.faint, size: 10 }), "fade");
  b += anim(text(P, P + 46, "Recent roles", { f: "display", size: 28, fill: t.text }), "rise");
  b += anim(arrow(w - P - 26, P - 2, { fill: t.tile, stroke: t.tileStroke, color: t.text, s: 26 }), "pop");

  const shown = items.slice(0, 3);
  const railX = P + 6;
  const textX = P + 24;
  const maxW = w - textX - P;
  const startY = P + 78;
  const stepY = 98;

  // Vertical monochrome timeline rail connecting role nodes
  if (shown.length > 1) {
    const lineEnd = startY + (shown.length - 1) * stepY + 6;
    b += `<path d="M${railX} ${startY + 6}V${lineEnd}" stroke="${t.stroke}" stroke-width="1.25"/>`;
  }

  shown.forEach((item, i) => {
    const y = startY + i * stepY;
    const isFirst = i === 0;
    let row = "";
    // Timeline node: filled circle for latest role, hollow crisp circle for prior roles
    row += isFirst
      ? `<circle cx="${railX}" cy="${y + 6}" r="4.5" fill="${t.text}"/>`
      : `<circle cx="${railX}" cy="${y + 6}" r="4.2" fill="${t.surface}" stroke="${t.muted}" stroke-width="1.5"/>`;

    const range = `${fmtYM(item.start)} – ${fmtYM(item.end)}`;
    row += text(textX, y + 10, truncate(item.role, "semibold", 14, maxW - 118), {
      f: "semibold",
      size: 14,
      fill: t.text,
    });
    row += text(w - P, y + 10, range, {
      f: "mono",
      size: 9.8,
      fill: t.faint,
      anchor: "end",
      tabular: true,
    });
    row += text(textX, y + 29, truncate(item.company, "mono", 11, maxW), {
      f: "mono",
      size: 11,
      fill: t.muted,
    });

    (item.highlights || []).slice(0, 2).forEach((hl, hi) => {
      const hy = y + 48 + hi * 17;
      row += sq(textX, hy - 5, 4, 4, { r: "pill", fill: t.faint, opacity: 0.65 });
      row += text(textX + 10, hy, truncate(hl, "regular", 12, maxW - 10), {
        f: "regular",
        size: 12,
        fill: t.faint,
      });
    });

    b += anim(row, "rise");
  });

  const decor = deco(shapes.rings(w - 22, h - 18, 28, t.text, 3, 16, 1, 0.05), "fade", 0.15);

  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: "Experience" };
}
