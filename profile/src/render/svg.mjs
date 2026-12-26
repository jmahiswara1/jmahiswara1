// Monochrome SVG primitives, continuous-curvature squircles, tabular counters,
// architectural geometric decorations, and prefers-reduced-motion compliant motion.
import { FAMILY, TRACK, fontFaces, width } from "./fonts.mjs";
import { R, GUTTER, GUTTER_Y } from "./theme.mjs";

export const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const fmt = (n) => new Intl.NumberFormat("en-US").format(Math.round(Number(n) || 0));

const n2 = (v) => Number(v.toFixed(2));

let animStep = 0;
let uid = 0;
export function resetAnim() {
  animStep = 0;
  uid = 0;
}
const nextId = (prefix) => `${prefix}${++uid}`;

// Continuous-curvature squircle path (Apple-style smooth corners).
// When r === "pill" or r >= min(w, h) / 2, draws an exact stadium capsule.
export function sqPath(x, y, w, h, r = R.tile) {
  const rad = r === "pill" ? Math.min(w, h) / 2 : Math.min(r, w / 2, h / 2);
  if (rad <= 0) return `M${n2(x)} ${n2(y)}H${n2(x + w)}V${n2(y + h)}H${n2(x)}Z`;
  if (rad >= Math.min(w, h) / 2 - 0.01) {
    const rr = n2(rad);
    return (
      `M${n2(x + rr)} ${n2(y)}H${n2(x + w - rr)}` +
      `A${rr} ${rr} 0 0 1 ${n2(x + w - rr)} ${n2(y + h)}` +
      `H${n2(x + rr)}A${rr} ${rr} 0 0 1 ${n2(x + rr)} ${n2(y)}Z`
    );
  }
  const a = Math.min(rad * 1.25, w / 2, h / 2);
  const c = a * 0.09;
  const x0 = x, y0 = y, x1 = x + w, y1 = y + h;
  return (
    `M${n2(x0 + a)} ${n2(y0)}` +
    `H${n2(x1 - a)}` +
    `C${n2(x1 - c)} ${n2(y0)} ${n2(x1)} ${n2(y0 + c)} ${n2(x1)} ${n2(y0 + a)}` +
    `V${n2(y1 - a)}` +
    `C${n2(x1)} ${n2(y1 - c)} ${n2(x1 - c)} ${n2(y1)} ${n2(x1 - a)} ${n2(y1)}` +
    `H${n2(x0 + a)}` +
    `C${n2(x0 + c)} ${n2(y1)} ${n2(x0)} ${n2(y1 - c)} ${n2(x0)} ${n2(y1 - a)}` +
    `V${n2(y0 + a)}` +
    `C${n2(x0)} ${n2(y0 + c)} ${n2(x0 + c)} ${n2(y0)} ${n2(x0 + a)} ${n2(y0)}Z`
  );
}

export function sq(x, y, w, h, { r = R.tile, fill = "none", stroke, sw = 1, opacity } = {}) {
  const attrs = [
    `d="${sqPath(x, y, w, h, r)}"`,
    `fill="${fill}"`,
    stroke ? `stroke="${stroke}" stroke-width="${sw}"` : "",
    opacity != null && opacity !== 1 ? `opacity="${opacity}"` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return `<path ${attrs}/>`;
}

export function text(
  x,
  y,
  str,
  { f = "regular", size = 14, fill = "#0A0A0A", anchor = "start", opacity, track, tabular = false } = {}
) {
  const fam = FAMILY[f];
  const ls = track != null ? track : TRACK[f];
  const attrs = [
    `x="${n2(x)}"`,
    `y="${n2(y)}"`,
    `font-family="${fam}"`,
    `font-size="${n2(size)}"`,
    `fill="${fill}"`,
    anchor !== "start" ? `text-anchor="${anchor}"` : "",
    ls ? `letter-spacing="${ls}em"` : "",
    tabular ? `font-variant-numeric="tabular-nums"` : "",
    opacity != null && opacity !== 1 ? `opacity="${opacity}"` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return `<text ${attrs}>${esc(str)}</text>`;
}

export function label(x, y, str, { fill, size = 10.5, anchor = "start", opacity } = {}) {
  return text(x, y, String(str).toUpperCase(), {
    f: "mono",
    size,
    fill,
    anchor,
    opacity,
    track: 0.08,
  });
}

// Animated slot-roll counter for hero metrics (final value always sits at baseline y).
export function rollNumber(x, y, str, { size = 76, fill = "#FAFAFA", delay = 0.2 } = {}) {
  const s = String(str);
  const lineH = Math.round(size * 1.15);
  let cx = x;
  let out = "";
  let dIdx = 0;

  for (const ch of s) {
    const chW = width(ch, "display", size);
    if (!/\d/.test(ch)) {
      out += text(cx, y, ch, { f: "display", size, fill, tabular: true });
      cx += chW;
      continue;
    }
    const target = Number(ch);
    const cid = nextId("dr");
    const padX = Math.max(4, size * 0.06);
    const clipTop = y - size * 0.92;
    const clipH = size * 1.14;
    const startOffset = (9 - target) * lineH;

    let strip = "";
    for (let d = 0; d <= 9; d++) {
      // Digit `target` sits exactly at baseline y; others sit above it.
      const dy = y - (target - d) * lineH;
      strip += text(cx, dy, String(d), { f: "display", size, fill, tabular: true });
    }
    const dDelay = (delay + dIdx * 0.06).toFixed(2);
    out +=
      `<defs><clipPath id="${cid}"><rect x="${n2(cx - padX)}" y="${n2(clipTop)}" width="${n2(chW + padX * 2)}" height="${n2(clipH)}"/></clipPath></defs>` +
      `<g clip-path="url(#${cid})"><g class="roll" style="--from:-${n2(Math.max(lineH, startOffset))}px;animation-delay:${dDelay}s">${strip}</g></g>`;
    cx += chW;
    dIdx++;
  }
  return out;
}

export function anim(content, kind = "rise", tx = 0, ty = 0) {
  const d = Math.min(0.36, 0.04 + animStep++ * 0.035).toFixed(2);
  const inner = `<g class="${kind}" style="animation-delay:${d}s">${content}</g>`;
  return tx || ty ? `<g transform="translate(${n2(tx)} ${n2(ty)})">${inner}</g>` : inner;
}

export function delayed(content, kind = "fade", delay = 0.2) {
  return `<g class="${kind}" style="animation-delay:${Number(delay).toFixed(2)}s">${content}</g>`;
}

// Architectural monochrome geometric decorations (strictly hairline/dot/grid/ring/grain).
export const shapes = {
  circle(cx, cy, r, fill, opacity = 0.08) {
    return `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${n2(r)}" fill="${fill}" opacity="${opacity}"/>`;
  },
  rings(cx, cy, r0, color, count = 4, step = 18, sw = 1, opacity = 0.14) {
    let out = "";
    for (let i = 0; i < count; i++) {
      out += `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${n2(r0 + i * step)}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-opacity="${n2(opacity * (1 - i * 0.16))}"/>`;
    }
    return out;
  },
  dots(x, y, cols, rows, gap, color, r = 1.2, opacity = 0.18) {
    let d = "";
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        d += `M${n2(x + i * gap)} ${n2(y + j * gap)}h0`;
      }
    }
    return `<path d="${d}" stroke="${color}" stroke-width="${n2(r * 2)}" stroke-linecap="round" stroke-opacity="${opacity}"/>`;
  },
  grid(x, y, w, h, step, color, opacity = 0.07) {
    let d = "";
    for (let xx = x; xx <= x + w; xx += step) d += `M${n2(xx)} ${n2(y)}V${n2(y + h)}`;
    for (let yy = y; yy <= y + h; yy += step) d += `M${n2(x)} ${n2(yy)}H${n2(x + w)}`;
    return `<path d="${d}" stroke="${color}" stroke-width="1" stroke-opacity="${opacity}"/>`;
  },
  crosshair(cx, cy, size, color, opacity = 0.28) {
    const h = size / 2;
    return `<path d="M${n2(cx - h)} ${n2(cy)}H${n2(cx + h)}M${n2(cx)} ${n2(cy - h)}V${n2(cy + h)}" stroke="${color}" stroke-width="1" stroke-opacity="${opacity}"/>`;
  },
  arc(cx, cy, r, startDeg, endDeg, color, sw = 1.5, opacity = 0.25) {
    const toRad = (deg) => ((deg - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(toRad(startDeg));
    const y1 = cy + r * Math.sin(toRad(startDeg));
    const x2 = cx + r * Math.cos(toRad(endDeg));
    const y2 = cy + r * Math.sin(toRad(endDeg));
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `<path d="M${n2(x1)} ${n2(y1)}A${n2(r)} ${n2(r)} 0 ${large} 1 ${n2(x2)} ${n2(y2)}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-opacity="${opacity}"/>`;
  },
  grain(w, h, opacity = 0.045, seed = 7) {
    const fid = nextId("gr");
    return (
      `<filter id="${fid}"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${seed}" stitchTiles="stitch"/>` +
      `<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.15 -0.2"/></filter>` +
      `<rect width="${w}" height="${h}" filter="url(#${fid})" opacity="${opacity}"/>`
    );
  },
};

export const deco = (content, kind = "fade", delay = 0) =>
  `<g class="${kind}" style="animation-delay:${Number(delay).toFixed(2)}s">${content}</g>`;

const KEYFRAMES = `
.rise{animation:rise .45s cubic-bezier(.2,.8,.2,1) both}
.fade{animation:fade .5s ease-out both}
.pop{transform-box:fill-box;transform-origin:center;animation:pop .42s cubic-bezier(.2,.9,.3,1) both}
.grow{transform-box:fill-box;transform-origin:bottom;animation:grow .55s cubic-bezier(.2,.8,.2,1) both}
.sweep{transform-box:fill-box;transform-origin:left;animation:sweep .55s cubic-bezier(.2,.8,.2,1) both}
.roll{animation:roll .65s cubic-bezier(.16,1,.3,1) both}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2.6s ease-out infinite}
@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes pop{from{opacity:0;transform:scale(.82)}to{opacity:1;transform:none}}
@keyframes grow{from{transform:scaleY(0)}to{transform:none}}
@keyframes sweep{from{transform:scaleX(0)}to{transform:none}}
@keyframes roll{from{transform:translateY(var(--from))}to{transform:none}}
@keyframes pulse{0%{opacity:.55;transform:scale(1)}75%,100%{opacity:0;transform:scale(2.5)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

export async function svgCard(w, h, body, title, { bg, stroke, decor = "", r = R.card }) {
  const G = GUTTER;
  const GY = GUTTER_Y;
  const W = w + G * 2;
  const H = h + GY * 2;
  const fams = [...new Set([...(body + title).matchAll(/font-family="([^"]+)"/g)].map((m) => m[1]))];
  const textContent = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)]
    .map((m) => m[1])
    .join("")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
  const faces = await fontFaces(textContent, fams);
  const card = sqPath(0, 0, w, h, r);
  const clipId = nextId("card");

  const out = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${faces}${KEYFRAMES}</style>
<defs><clipPath id="${clipId}"><path d="${card}"/></clipPath></defs>
<g transform="translate(${G} ${GY})">
<path d="${card}" fill="${bg}"${stroke ? ` stroke="${stroke}" stroke-width="1"` : ""}/>
<g clip-path="url(#${clipId})">${decor}</g>
${body}
</g>
</svg>`;
  resetAnim();
  return out;
}
