// Tech Stack & Daily Tools Neutral Surface Tile (full width) paired with inverted 04 header tile.
// Renders 100% self-generated monochrome icon + label chips with optical padding (better-ui)
// and 2x inter-group vertical spacing (better-layout).
import { text, label, anim, sq, delayed, shapes, deco } from "../render/svg.mjs";
import { width } from "../render/fonts.mjs";
import { R } from "../render/theme.mjs";
import { TECH_ICONS, renderIcon } from "../icons.mjs";
import { W, sectionHeaderTile } from "./kit.mjs";

export function tiles({ profile }) {
  const groups = (profile.stack || [])
    .map((g) => ({
      ...g,
      items: (g.items || []).filter((id) => TECH_ICONS[id]),
    }))
    .filter((g) => g.items.length > 0);
  if (!groups.length) return [];

  const allLabels = groups.flatMap((g) => g.items.map((id) => TECH_ICONS[id].label));
  return [
    sectionHeaderTile({
      key: "h-stack",
      group: "stack",
      index: "04 /",
      title: "Tech stack & daily tools",
      right: `${allLabels.length} monochrome tools · zero external assets`,
    }),
    {
      key: "stack",
      slot: "full",
      group: "stack",
      themed: true,
      alt: `Tech stack & daily tools: ${allLabels.join(", ")}`,
      draw: (t) => draw(groups, t),
    },
  ];
}

function draw(groups, t) {
  const w = W.full;
  const P = R.pad + 12;
  const railW = 166;
  const contentX = P + railW;
  const contentW = w - contentX - P;
  const chipH = 34;
  const chipGapX = 8;
  const chipGapY = 8;
  const groupGapY = 22; // >2x inner row gap (better-layout: group with space, not lines)

  let b = "";
  let y = P;
  let k = 0;

  groups.forEach((group, gi) => {
    if (gi > 0) {
      b += `<path d="M${P} ${y - groupGapY / 2}H${w - P}" stroke="${t.stroke}" stroke-width="1" opacity="0.65"/>`;
    }

    // Left rail label + zero-padded item count
    b += anim(label(P, y + 16, group.title, { fill: t.text, size: 10 }), "rise");
    b += anim(
      text(P, y + 32, `${String(group.items.length).padStart(2, "0")} items`, {
        f: "mono",
        size: 10.5,
        fill: t.faint,
        tabular: true,
      }),
      "fade"
    );

    // Flow-wrapped monochrome chips (optical alignment: 10px icon side, 12px text side)
    let cx = contentX;
    let cy = y;
    for (const id of group.items) {
      const meta = TECH_ICONS[id];
      const textW = width(meta.label, "semibold", 12.2);
      const chipW = Math.ceil(10 + 16 + 7 + textW + 12);

      if (cx > contentX && cx + chipW > contentX + contentW) {
        cx = contentX;
        cy += chipH + chipGapY;
      }

      let chip = sq(cx, cy, chipW, chipH, { r: R.chip, fill: t.tile, stroke: t.tileStroke, sw: 1 });
      chip += renderIcon(meta.svg, cx + 10, cy + 9, 16, t.text);
      chip += text(cx + 33, cy + 21.5, meta.label, { f: "semibold", size: 12.2, fill: t.text });

      b += delayed(chip, "pop", 0.12 + k++ * 0.018);
      cx += chipW + chipGapX;
    }

    y = cy + chipH + groupGapY;
  });

  const h = y - groupGapY + P;
  const decor = deco(shapes.rings(w - 28, h - 18, 36, t.text, 3, 18, 1, 0.05), "fade", 0.15);

  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: "Tech stack & daily tools" };
}
