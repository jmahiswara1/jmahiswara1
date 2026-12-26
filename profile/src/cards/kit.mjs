// Shared card utilities: slot dimensions, interactive link cue, date formatting, monochrome badges.
import { GUTTER, R } from "../render/theme.mjs";
import { sq, text, label } from "../render/svg.mjs";
import { width } from "../render/fonts.mjs";

export const SLOT = { full: 900, half: 450, third: 300, quarter: 225 };
export const W = Object.fromEntries(Object.entries(SLOT).map(([k, v]) => [k, v - GUTTER * 2]));

const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function fmtDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return "";
  return `${d} ${MON3[m - 1]} ${y}`;
}

export function fmtYM(ym) {
  if (!ym) return "Present";
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m) return ym;
  return `${MON3[m - 1]} ${y}`;
}

// Crisp "↗" capsule indicating an interactive link tile (better-layout: controls distinct from content).
export function arrow(x, y, { fill, stroke, color, s = 26 }) {
  const c = s / 2;
  const a = s * 0.17;
  return (
    sq(x, y, s, s, { r: "pill", fill, stroke, sw: stroke ? 1 : 0 }) +
    `<path d="M${(x + c - a).toFixed(2)} ${(y + c + a).toFixed(2)}L${(x + c + a).toFixed(2)} ${(y + c - a).toFixed(2)}M${(x + c - a * 0.55).toFixed(2)} ${(y + c - a).toFixed(2)}H${(x + c + a).toFixed(2)}V${(y + c + a * 0.55).toFixed(2)}" fill="none" stroke="${color}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`
  );
}

// Monochrome 5-point star glyph on 16x16 coordinate space.
export function starGlyph(x, y, fill, s = 11) {
  return `<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(s / 24).toFixed(4)})" d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4 6.2 20.5l1.1-6.5L2.6 9.4l6.5-.9L12 2.6z" fill="${fill}"/>`;
}

// Compact monochrome pill badge with true horizontal and vertical optical centering.
export function pill(x, y, str, { bg, stroke, fg, size = 10.5, h = 24, px = 11, dot = null } = {}) {
  const upper = String(str).toUpperCase();
  // label() renders at 0.08em tracking while width("mono") uses TRACK.mono (0.05em).
  const extraTrack = 0.03 * size * Math.max(0, upper.length - 1);
  const tw = width(upper, "mono", size) + extraTrack;
  const textY = y + h / 2 + size * 0.36;

  if (!dot) {
    const pw = Math.ceil(tw + px * 2 + 4);
    let out = sq(x, y, pw, h, { r: "pill", fill: bg, stroke, sw: stroke ? 1 : 0 });
    // +0.04 * size compensates for trailing SVG letter-spacing (0.08em) after the final glyph
    out += label(x + pw / 2 + 0.04 * size, textY, upper, { fill: fg, size, anchor: "middle" });
    return { svg: out, w: pw };
  }

  const dotR = 3;
  const dotGap = 7;
  const safety = Math.ceil(upper.length * 0.12 + 2);
  const groupW = dotR * 2 + dotGap + tw + safety;
  const pw = Math.ceil(groupW + px * 2);
  const startX = x + (pw - groupW) / 2;
  const cx = startX + dotR;
  const cy = y + h / 2;

  let out = sq(x, y, pw, h, { r: "pill", fill: bg, stroke, sw: stroke ? 1 : 0 });
  out += `<circle cx="${cx}" cy="${cy}" r="${dotR}" fill="${dot}" class="pulse"/>`;
  out += `<circle cx="${cx}" cy="${cy}" r="${dotR}" fill="${dot}"/>`;
  out += label(startX + dotR * 2 + dotGap, textY, upper, { fill: fg, size });
  return { svg: out, w: pw };
}

// Editorial inverted section header tile (02–05): contrasts against its content tiles in both Light & Dark modes.
export function sectionHeaderTile({ key, group, index, title, right, href }) {
  return {
    key,
    slot: "full",
    group,
    href,
    themed: true,
    alt: title,
    draw: (t) => {
      const H = t.header;
      const w = W.full;
      const h = 58;
      const P = R.pad + 10;
      let b = "";
      b += label(P, 33, index, { fill: H.faint, size: 10.5 });
      b += text(P + 46, 35, title, { f: "displaySemi", size: 19, fill: H.fg });
      if (right) {
        const rx = href ? w - P - 36 : w - P;
        b += text(rx, 33, right, { f: "mono", size: 11, fill: H.faint, anchor: "end" });
      }
      if (href) {
        b += arrow(w - P - 26, 16, { fill: H.arrowBg, stroke: H.arrowStroke, color: H.arrowFg, s: 26 });
      }
      return { w, h, body: b, bg: H.bg, stroke: H.stroke, title, r: 20 };
    },
  };
}
