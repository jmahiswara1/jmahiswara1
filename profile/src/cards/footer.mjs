// Footer Anchor Banner + 3 CTA Tiles (1 inverted primary action + 2 dark secondary actions).
import { text, label, anim, shapes, deco } from "../render/svg.mjs";
import { ANCHOR, PAL, R } from "../render/theme.mjs";
import { SOCIAL_ICONS, renderIcon } from "../icons.mjs";
import { W, arrow } from "./kit.mjs";

const C = ANCHOR.obsidian;

export function tiles({ profile }) {
  const links = profile.links || {};
  return [
    {
      key: "footer",
      slot: "full",
      group: "footer",
      href: links.email || links.website,
      themed: false,
      alt: "Let's build something crisp together",
      draw: () => drawBanner(profile),
    },
    {
      key: "cta-email",
      slot: "third",
      group: "footer",
      href: links.email,
      themed: false,
      alt: "Email me",
      draw: () => drawCta({ title: "Email me", sub: "Direct reply", icon: "email", primary: true }),
    },
    {
      key: "cta-website",
      slot: "third",
      group: "footer",
      href: links.website,
      themed: false,
      alt: "Visit portfolio",
      draw: () => drawCta({ title: "Portfolio", sub: "jmahiswara.my.id", icon: "website", primary: false }),
    },
    {
      key: "cta-linkedin",
      slot: "third",
      group: "footer",
      href: links.linkedin,
      themed: false,
      alt: "Connect on LinkedIn",
      draw: () => drawCta({ title: "LinkedIn", sub: "in/gadangmahiswara", icon: "linkedin", primary: false }),
    },
  ];
}

function drawBanner(profile) {
  const w = W.full;
  const h = 172;
  const P = R.pad + 16;

  let b = "";
  b += anim(label(P, P + 12, "06 / COLLABORATE", { fill: C.faint, size: 10 }), "fade");
  b += anim(
    text(P, P + 56, "Let’s build something crisp together.", { f: "display", size: 34, fill: C.fg }),
    "rise"
  );
  b += anim(
    text(
      P,
      P + 86,
      `Open for internships, full-stack product builds, and motion-focused UI work · ${profile.location}`,
      { f: "regular", size: 13.8, fill: C.sub }
    ),
    "rise"
  );

  const decor =
    deco(shapes.grid(w - 260, 0, 260, h, 28, C.deco, 0.045), "fade", 0) +
    deco(shapes.rings(w - 76, h / 2, 28, C.deco, 4, 20, 1, 0.14), "fade", 0.12) +
    deco(shapes.crosshair(w - 76, h / 2, 16, C.deco, 0.35), "fade", 0.16) +
    shapes.grain(w, h, 0.045, 53);

  return { w, h, body: b, decor, bg: C.bg, stroke: C.stroke, title: "Let's build something crisp together" };
}

function drawCta({ title, sub, icon, primary }) {
  const w = W.third;
  const h = 70;
  const P = R.pad + 2;

  const bg = primary ? PAL.white : C.bg;
  const stroke = primary ? "#DCDCDC" : C.stroke;
  const fg = primary ? PAL.black : C.fg;
  const muted = primary ? "#4A4A4A" : C.faint;
  const arrowBg = primary ? PAL.black : C.tile;
  const arrowStroke = primary ? null : C.tileStroke;
  const arrowFg = primary ? PAL.white : C.fg;

  let b = "";
  b += anim(renderIcon(SOCIAL_ICONS[icon], P, h / 2 - 10, 20, fg), "fade");
  b += anim(text(P + 30, h / 2 - 2, title, { f: "displaySemi", size: 15.5, fill: fg }), "rise");
  b += anim(text(P + 30, h / 2 + 15, sub, { f: "mono", size: 10, fill: muted }), "fade");
  b += anim(arrow(w - P - 28, h / 2 - 14, { fill: arrowBg, stroke: arrowStroke, color: arrowFg, s: 28 }), "pop");

  return { w, h, body: b, bg, stroke, title, r: 20 };
}
