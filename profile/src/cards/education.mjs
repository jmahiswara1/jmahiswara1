// Education Neutral Surface Tile (half width, exact height parity with Experience).
import { text, label, anim, sq, shapes, deco } from "../render/svg.mjs";
import { truncate } from "../render/fonts.mjs";
import { R } from "../render/theme.mjs";
import { W, arrow, pill } from "./kit.mjs";
import { BIO_H } from "./experience.mjs";

export function tiles({ profile }) {
  if (!profile.education?.length) return [];
  const top = profile.education[0];
  return [
    {
      key: "education",
      slot: "half",
      group: "bio",
      href: profile.links?.linkedin || profile.links?.website,
      themed: true,
      alt: `Education: ${top.degree} at ${top.school}`,
      draw: (t) => draw(profile.education, t),
    },
  ];
}

function draw(items, t) {
  const w = W.half;
  const h = BIO_H;
  const P = R.pad + 12;

  let b = "";
  b += anim(label(P, P + 12, "EDUCATION & PROGRAMS", { fill: t.faint, size: 10 }), "fade");
  b += anim(text(P, P + 46, "Academic path", { f: "display", size: 28, fill: t.text }), "rise");
  b += anim(arrow(w - P - 26, P - 2, { fill: t.tile, stroke: t.tileStroke, color: t.text, s: 26 }), "pop");

  const shown = items.slice(0, 3);
  const boxW = w - R.pad * 2;
  const startY = P + 66;
  const gap = 12;
  const cardH = Math.floor((h - R.pad - startY - gap * (shown.length - 1)) / shown.length);

  shown.forEach((edu, i) => {
    const y = startY + i * (cardH + gap);
    let tile = sq(0, 0, boxW, cardH, { r: R.tile, fill: t.tile, stroke: t.tileStroke, sw: 1 });

    const yr = pill(0, 0, edu.year, {
      bg: i === 0 ? t.inverseBg : t.chipBg,
      stroke: i === 0 ? null : t.chipStroke,
      fg: i === 0 ? t.inverseFg : t.muted,
      size: 9.5,
      h: 22,
      px: 8,
    });
    tile += `<g transform="translate(${boxW - 14 - yr.w} 16)">${yr.svg}</g>`;

    const maxTitleW = boxW - 28 - yr.w - 10;
    tile += text(16, 33, truncate(edu.school, "semibold", 14, maxTitleW), {
      f: "semibold",
      size: 14,
      fill: t.text,
    });
    tile += text(16, 56, truncate(edu.degree, "regular", 12.5, boxW - 32), {
      f: "regular",
      size: 12.5,
      fill: t.muted,
    });

    b += anim(tile, "rise", R.pad, y);
  });

  const decor = deco(shapes.dots(w - 110, 32, 4, 2, 14, t.text, 1, 0.08), "fade", 0.12);

  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: "Education" };
}
