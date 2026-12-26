// Footer Banner (06) + 3 CTA Tiles — Light/Dark adaptive so header banner always contrasts with CTA cards.
import { text, label, anim, shapes, deco } from "../render/svg.mjs";
import { R } from "../render/theme.mjs";
import { SOCIAL_ICONS, renderIcon } from "../icons.mjs";
import { W, arrow } from "./kit.mjs";

export function tiles({ profile }) {
  const links = profile.links || {};
  return [
    {
      key: "footer",
      slot: "full",
      group: "footer",
      href: links.email || links.website,
      themed: true,
      alt: "Let's build something crisp together",
      draw: (t) => drawBanner(profile, t),
    },
    {
      key: "cta-email",
      slot: "third",
      group: "footer",
      href: links.email,
      themed: true,
      alt: "Email me",
      draw: (t) => drawCta({ title: "Email me", sub: "Direct reply", icon: "email", primary: true, t }),
    },
    {
      key: "cta-website",
      slot: "third",
      group: "footer",
      href: links.website,
      themed: true,
      alt: "Visit portfolio",
      draw: (t) => drawCta({ title: "Portfolio", sub: "jmahiswara.my.id", icon: "website", primary: false, t }),
    },
    {
      key: "cta-profile",
      slot: "third",
      group: "footer",
      href: links.gravatar || "https://jmahiswara.pro",
      themed: true,
      alt: "Visit jmahiswara.pro",
      draw: (t) => drawCta({ title: "Profile Card", sub: "jmahiswara.pro", icon: "card", primary: false, t }),
    },
  ];
}

function drawBanner(profile, t) {
  const H = t.header;
  const w = W.full;
  const h = 172;
  const P = R.pad + 16;

  let b = "";
  b += anim(label(P, P + 12, "06 / COLLABORATE", { fill: H.faint, size: 10 }), "fade");
  b += anim(
    text(P, P + 56, "Let’s build something crisp together.", { f: "display", size: 34, fill: H.fg }),
    "rise"
  );
  b += anim(
    text(
      P,
      P + 86,
      `Open for internships, full-stack product builds, and motion-focused UI work · ${profile.location}`,
      { f: "regular", size: 13.8, fill: H.sub }
    ),
    "rise"
  );

  const isDarkBanner = t.name === "light";
  const decor =
    deco(shapes.grid(w - 260, 0, 260, h, 28, H.deco, isDarkBanner ? 0.045 : 0.05), "fade", 0) +
    deco(shapes.rings(w - 76, h / 2, 28, H.deco, 4, 20, 1, isDarkBanner ? 0.14 : 0.11), "fade", 0.1) +
    deco(shapes.crosshair(w - 76, h / 2, 16, H.deco, isDarkBanner ? 0.35 : 0.25), "fade", 0.14) +
    shapes.grain(w, h, isDarkBanner ? 0.045 : 0.025, 53);

  return { w, h, body: b, decor, bg: H.bg, stroke: H.stroke, title: "Let's build something crisp together" };
}

function drawCta({ title, sub, icon, primary, t }) {
  const w = W.third;
  const h = 70;
  const P = R.pad + 2;

  // Content cards sit on neutral surfaces (opposite to the inverted 06 banner above).
  // Primary CTA gets elevated tile fill + high-contrast ink border & inverted arrow capsule.
  const bg = primary ? t.tile : t.surface;
  const stroke = primary ? t.text : t.stroke;
  const fg = t.text;
  const muted = t.faint;
  const arrowBg = primary ? t.inverseBg : t.tile;
  const arrowStroke = primary ? null : t.tileStroke;
  const arrowFg = primary ? t.inverseFg : t.text;

  let b = "";
  b += anim(renderIcon(SOCIAL_ICONS[icon], P, h / 2 - 10, 20, fg), "fade");
  b += anim(text(P + 30, h / 2 - 2, title, { f: "displaySemi", size: 15.5, fill: fg }), "rise");
  b += anim(text(P + 30, h / 2 + 15, sub, { f: "mono", size: 10, fill: muted }), "fade");
  b += anim(arrow(w - P - 28, h / 2 - 14, { fill: arrowBg, stroke: arrowStroke, color: arrowFg, s: 28 }), "pop");

  return { w, h, body: b, bg, stroke, title, r: 20 };
}
