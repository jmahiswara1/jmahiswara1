// Hero Anchor Tile (full width, deep obsidian editorial monochrome with studio cutout portrait).
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { text, label, anim, shapes, deco } from "../render/svg.mjs";
import { fit, wrap } from "../render/fonts.mjs";
import { ANCHOR, R } from "../render/theme.mjs";
import { W, arrow, pill } from "./kit.mjs";

const C = ANCHOR.obsidian;
const ASSETS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "assets");

function loadPortraitDataUri() {
  const p = path.join(ASSETS_DIR, "portrait.png");
  if (!existsSync(p)) return null;
  const buf = readFileSync(p);
  // Read PNG IHDR width/height directly (bytes 16..23)
  const imgW = buf.readUInt32BE(16);
  const imgH = buf.readUInt32BE(20);
  return {
    href: `data:image/png;base64,${buf.toString("base64")}`,
    imgW,
    imgH,
  };
}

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
  const h = 304;
  const P = R.pad + 16;
  const portrait = loadPortraitDataUri();

  // Reserve clean right-stage for the cutout portrait so typography never crowds the subject
  const rightStageW = portrait ? 270 : 120;
  const leftMaxW = w - P * 2 - rightStageW;

  let b = "";

  // Top row: editorial index + pulsing availability pill on the left rail
  b += anim(label(P, P + 11, "01 / GITHUB PROFILE · MONOCHROME EDITION", { fill: C.faint, size: 10 }), "fade");
  if (profile.availability) {
    const badge = pill(0, 0, profile.availability, {
      bg: C.tile,
      stroke: C.tileStroke,
      fg: C.fg,
      size: 9.5,
      h: 24,
      px: 11,
      dot: C.accent,
    });
    b += anim(badge.svg, "fade", P, P + 24);
  }

  // Main display name
  const nameY = P + 106;
  const nameSize = fit(profile.name, "display", 49, leftMaxW, 32);
  b += anim(text(P, nameY, profile.name, { f: "display", size: nameSize, fill: C.fg }), "rise");

  // Headline & capped-measure tagline
  b += anim(text(P, nameY + 32, profile.headline, { f: "semibold", size: 16.5, fill: C.sub }), "rise");
  const tagLines = wrap(profile.tagline, "regular", 13.8, Math.min(530, leftMaxW), 2);
  let ty = nameY + 58;
  for (const line of tagLines) {
    b += anim(text(P, ty, line, { f: "regular", size: 13.8, fill: C.faint }), "rise");
    ty += 20;
  }

  // Bottom metadata strip spanning the left editorial column
  const barY = h - 54;
  const barEndX = portrait ? w - rightStageW - 12 : w - P;
  b += `<path d="M${P} ${barY}H${barEndX}" stroke="${C.stroke}" stroke-width="1"/>`;
  const domain = (profile.links?.website || "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  const metaParts = [profile.location, `@${profile.handle}`, domain].filter(Boolean).join("   ·   ");
  b += anim(text(P, barY + 31, metaParts, { f: "mono", size: 11.2, fill: C.sub }), "fade");

  // Interactive link cue pinned cleanly in bottom-right corner
  b += anim(
    arrow(w - P - 28, barY + 12, { fill: C.accent, stroke: C.bg, color: C.bg, s: 28 }),
    "pop"
  );

  // Right-side studio backdrop + portrait cutout (inside card clip-path so bottom & right edges stay razor-clean)
  const stageCx = w - 146;
  const stageCy = 152;
  let decor =
    `<defs>` +
    `<radialGradient id="heroGlow" cx="50%" cy="46%" r="54%">` +
    `<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.16"/>` +
    `<stop offset="55%" stop-color="#FFFFFF" stop-opacity="0.05"/>` +
    `<stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<linearGradient id="heroFloor" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0%" stop-color="#0A0A0A" stop-opacity="0"/>` +
    `<stop offset="65%" stop-color="#0A0A0A" stop-opacity="0.35"/>` +
    `<stop offset="100%" stop-color="#0A0A0A" stop-opacity="0.96"/>` +
    `</linearGradient>` +
    `</defs>` +
    deco(shapes.grid(w - 300, 0, 300, h, 26, C.deco, 0.04), "fade", 0) +
    `<circle cx="${stageCx}" cy="${stageCy}" r="145" fill="url(#heroGlow)"/>` +
    deco(shapes.rings(stageCx, stageCy - 14, 52, C.deco, 4, 24, 1, 0.13), "fade", 0.08) +
    deco(shapes.arc(stageCx, stageCy - 14, 100, 215, 325, C.deco, 1.4, 0.34), "fade", 0.14) +
    deco(shapes.dots(w - 284, 34, 4, 3, 14, C.deco, 1.05, 0.2), "fade", 0.16);

  if (portrait) {
    // Place portrait flush to the card bottom with generous headroom (~22px top breathing room)
    const drawH = h - 18;
    const drawW = Number(((portrait.imgW / portrait.imgH) * drawH).toFixed(2));
    const drawX = Number((stageCx - drawW / 2 - 4).toFixed(2));
    const drawY = h - drawH;
    decor +=
      `<g class="fade" style="animation-delay:0.14s">` +
      `<image href="${portrait.href}" x="${drawX}" y="${drawY}" width="${drawW}" height="${drawH}" preserveAspectRatio="xMidYMax meet"/>` +
      `</g>` +
      // Soft floor vignette so the bottom of the blazer merges cinematically into the obsidian card
      `<rect x="${w - 310}" y="${h - 76}" width="310" height="76" fill="url(#heroFloor)"/>`;
  } else {
    decor += deco(shapes.crosshair(stageCx, stageCy - 14, 18, C.deco, 0.42), "fade", 0.18);
  }

  decor += shapes.grain(w, h, 0.04, 11);

  return { w, h, body: b, decor, bg: C.bg, stroke: C.stroke, title: `${profile.name} — ${profile.headline}` };
}
