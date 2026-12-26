// Featured Projects (3x2), Recently Shipped (3x2), and Connect (4x1) Neutral Surface Tiles.
import { text, label, anim, sq } from "../render/svg.mjs";
import { wrap, truncate } from "../render/fonts.mjs";
import { R } from "../render/theme.mjs";
import { SOCIAL_ICONS, renderIcon } from "../icons.mjs";
import { W, arrow, starGlyph, pill, fmtDate, sectionHeaderTile } from "./kit.mjs";

export function tiles({ profile, stats }) {
  const out = [];

  // --- Featured Projects (3x2 grid) ---
  const projects = (profile.projects || []).slice(0, 6);
  if (projects.length) {
    out.push(
      sectionHeaderTile({
        key: "h-projects",
        group: "projects",
        index: "02 /",
        title: "Featured projects",
        right: `${projects.length} selected works`,
        href: profile.links?.website,
      })
    );
    for (const p of projects) {
      const live = stats.projectMeta?.[p.slug] || {};
      out.push({
        key: `project-${p.slug}`,
        slot: "third",
        group: "projects",
        href: p.url || `https://github.com/${p.repo}`,
        themed: true,
        alt: `${p.name}: ${p.description}`,
        draw: (t) => drawProject(p, live, t),
      });
    }
  }

  // --- Recently Shipped (3x2 grid, auto-fetched from GitHub) ---
  const recent = (stats.recentRepos || []).slice(0, 6);
  if (recent.length) {
    out.push(
      sectionHeaderTile({
        key: "h-shipped",
        group: "shipped",
        index: "03 /",
        title: "Recently shipped",
        right: "auto-synced from GitHub",
        href: `https://github.com/${profile.handle}?tab=repositories&sort=updated`,
      })
    );
    for (const r of recent) {
      const slug = r.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      out.push({
        key: `repo-${slug}`,
        slot: "third",
        group: "shipped",
        href: r.url,
        themed: true,
        alt: `${r.name}${r.description ? `: ${r.description}` : ""}`,
        draw: (t) => drawRepo(r, t),
      });
    }
  }

  // --- Connect (4x1 grid) ---
  const socials = (profile.socials || []).slice(0, 8);
  if (socials.length) {
    out.push(
      sectionHeaderTile({
        key: "h-connect",
        group: "connect",
        index: "05 /",
        title: "Connect",
        right: "direct channels",
      })
    );
    for (const s of socials) {
      out.push({
        key: `social-${s.key}`,
        slot: "quarter",
        group: "connect",
        href: s.href,
        themed: true,
        alt: `${s.label}: ${s.handle}`,
        draw: (t) => drawSocial(s, t),
      });
    }
  }

  return out;
}

function drawProject(p, live, t) {
  const w = W.third;
  const h = 204;
  const P = R.pad + 4;

  let b = "";
  const tag = pill(P, P, p.tag || live.language || "Project", {
    bg: t.chipBg,
    stroke: t.chipStroke,
    fg: t.muted,
    size: 9,
    h: 22,
    px: 8,
  });
  b += anim(tag.svg, "fade");
  b += anim(arrow(w - P - 24, P - 1, { fill: t.tile, stroke: t.tileStroke, color: t.text, s: 24 }), "pop");

  b += anim(
    text(P, P + 54, truncate(p.name, "displaySemi", 19, w - P * 2), { f: "displaySemi", size: 19, fill: t.text }),
    "rise"
  );

  const lines = wrap(p.description, "regular", 12.5, w - P * 2, 3);
  let ly = P + 76;
  for (const line of lines) {
    b += anim(text(P, ly, line, { f: "regular", size: 12.5, fill: t.muted }), "rise");
    ly += 18;
  }

  // Bottom metadata strip
  const footY = h - 22;
  b += `<path d="M${P} ${footY - 20}H${w - P}" stroke="${t.stroke}" stroke-width="1"/>`;
  const lang = live.language || "Web";
  b += sq(P, footY - 8, 7, 7, { r: "pill", fill: t.text });
  b += text(P + 12, footY, truncate(lang, "mono", 10, 120), { f: "mono", size: 10, fill: t.faint });

  if (live.stars > 0) {
    b += starGlyph(w - P - 26, footY - 10, t.muted, 11);
    b += text(w - P, footY, String(live.stars), { f: "mono", size: 10, fill: t.faint, anchor: "end", tabular: true });
  } else {
    const host = (p.url || "").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    b += text(w - P, footY, truncate(host, "mono", 9.5, 130), { f: "mono", size: 9.5, fill: t.faint, anchor: "end" });
  }

  return { w, h, body: b, bg: t.surface, stroke: t.stroke, title: p.name };
}

function drawRepo(r, t) {
  const w = W.third;
  const h = 162;
  const P = R.pad + 4;

  let b = "";
  b += anim(
    text(P, P + 16, truncate(r.name, "displaySemi", 16.5, w - P * 2 - 32), {
      f: "displaySemi",
      size: 16.5,
      fill: t.text,
    }),
    "rise"
  );
  b += anim(arrow(w - P - 24, P - 1, { fill: t.tile, stroke: t.tileStroke, color: t.text, s: 24 }), "pop");

  const desc = r.description || `Public ${r.language || "code"} repository on GitHub.`;
  const lines = wrap(desc, "regular", 12.2, w - P * 2, 2);
  let ly = P + 44;
  for (const line of lines) {
    b += anim(text(P, ly, line, { f: "regular", size: 12.2, fill: t.muted }), "rise");
    ly += 18;
  }

  const footY = h - 22;
  b += `<path d="M${P} ${footY - 20}H${w - P}" stroke="${t.stroke}" stroke-width="1"/>`;
  if (r.language) {
    b += sq(P, footY - 8, 7, 7, { r: "pill", fill: t.text });
    b += text(P + 12, footY, truncate(r.language, "mono", 10, 110), { f: "mono", size: 10, fill: t.faint });
  } else {
    b += text(P, footY, "REPO", { f: "mono", size: 9.5, fill: t.faint });
  }

  const rightMeta = r.pushedAt ? fmtDate(r.pushedAt) : r.stars ? `${r.stars} stars` : "";
  if (rightMeta) {
    b += text(w - P, footY, rightMeta, { f: "mono", size: 9.8, fill: t.faint, anchor: "end", tabular: true });
  }

  return { w, h, body: b, bg: t.surface, stroke: t.stroke, title: r.name };
}

function drawSocial(s, t) {
  const w = W.quarter;
  const h = 116;
  const P = R.pad;

  let b = "";
  // Concentric icon tile (R.tile = 10)
  b += anim(sq(P, P, 36, 36, { r: R.tile, fill: t.tile, stroke: t.tileStroke, sw: 1 }), "pop");
  const iconSvg = SOCIAL_ICONS[s.key] || SOCIAL_ICONS.website;
  b += anim(renderIcon(iconSvg, P + 9, P + 9, 18, t.text), "fade");

  b += anim(arrow(w - P - 24, P + 2, { fill: t.tile, stroke: t.tileStroke, color: t.text, s: 24 }), "pop");

  b += anim(text(P, h - 34, s.label, { f: "displaySemi", size: 15.5, fill: t.text }), "rise");
  b += anim(
    text(P, h - 16, truncate(s.handle, "mono", 10, w - P * 2), { f: "mono", size: 10, fill: t.faint }),
    "fade"
  );

  return { w, h, body: b, bg: t.surface, stroke: t.stroke, title: s.label };
}
