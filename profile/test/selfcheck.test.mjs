// Automated self-check suite verifying concentric geometry, monochrome purity,
// prefers-reduced-motion, accessibility attributes, zero external SVG refs, and README integrity.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { R } from "../src/render/theme.mjs";
import { sqPath, rollNumber, resetAnim } from "../src/render/svg.mjs";
import { loadFonts } from "../src/render/fonts.mjs";
import { computeStreaks, computeLanguages } from "../src/stats/derive.mjs";
import { validate } from "../src/stats/validate.mjs";
import { renderReadme } from "../src/readme.mjs";

const PROFILE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT_DIR = path.resolve(PROFILE_DIR, "..");
const DIST_DIR = path.join(PROFILE_DIR, "dist", "cards");

test("concentric radius tokens obey outer = inner + inset (better-ui)", () => {
  assert.equal(R.tile, R.card - R.pad);
  assert.equal(R.chip, R.tile - R.inset);
  const d = sqPath(0, 0, 100, 60, 16);
  assert.ok(d.startsWith("M20 0H80C"));
  assert.ok(d.endsWith("Z"));
  assert.match(sqPath(0, 0, 100, 20, "pill"), /A10 10/);
});

test("card modules never hardcode rx/ry (all corners route through sq() and R tokens)", async () => {
  const dir = path.join(PROFILE_DIR, "src", "cards");
  for (const f of await readdir(dir)) {
    const src = await readFile(path.join(dir, f), "utf8");
    assert.doesNotMatch(src, /\brx=|\bry=/, `${f} uses raw rx/ry`);
  }
});

test("rollNumber renders one 0-9 strip per digit with final value on baseline", async () => {
  await loadFonts();
  resetAnim();
  const out = rollNumber(0, 100, "2,450", { size: 48, fill: "#FAFAFA" });
  const strips = out.match(/<g class="roll"/g) || [];
  assert.equal(strips.length, 4, "4 digits rolled, comma static");
  assert.match(out, />,</);
  for (const [i, d] of [..."2450"].entries()) {
    const strip = out.split('<g class="roll"')[i + 1].split("</g>")[0];
    assert.equal((strip.match(/<text /g) || []).length, 10);
    assert.match(strip, new RegExp(`y="100"[^>]*>${d}<`));
  }
});

test("streaks & language derivation handle real edge cases", () => {
  const days = [
    { count: 1 }, { count: 2 }, { count: 0 },
    { count: 4 }, { count: 3 }, { count: 1 }, { count: 0 },
  ];
  assert.deepEqual(computeStreaks(days), { longest: 3, current: 3 });

  const langs = computeLanguages([
    { edges: [{ size: 700, node: { name: "TypeScript" } }, { size: 300, node: { name: "PHP" } }] },
  ]);
  assert.equal(langs[0].name, "TypeScript");
  assert.equal(langs[0].pct, 70);
});

test("stats validator blocks catastrophic API drop", () => {
  const prev = { login: "jmahiswara1", allTime: { contributions: 1000 }, yearly: [{ year: 2025, count: 500 }], repos: { public: 40 } };
  const bad = { login: "jmahiswara1", allTime: { contributions: 20 }, yearly: [{ year: 2025, count: 20 }], repos: { public: 40 } };
  assert.throws(() => validate(bad, prev), /Suspicious drop/);
});

test("README compiler places every tile, escapes URLs, and rejects unplaced tiles", () => {
  const tiles = [
    { key: "a", slot: "full", href: "https://x.test/?a=1&b=2", alt: "A <x>", themed: true },
    { key: "b", slot: "half", group: "g", href: "https://y.test", alt: "B", themed: false },
  ];
  const md = renderReadme({ profile: { handle: "jmahiswara1" } }, tiles, "<!-- tiles: a --><!-- tiles: g -->");
  assert.match(md, /a-dark\.svg/);
  assert.match(md, /a-light\.svg/);
  assert.match(md, /a=1&amp;b=2/);
  assert.throws(() => renderReadme({ profile: {} }, tiles, "<!-- tiles: a -->"), /not placed/);
});

test("generated SVGs are 100% achromatic monochrome, self-contained, accessible, and reduced-motion safe", async () => {
  const files = (await readdir(DIST_DIR)).filter((f) => f.endsWith(".svg"));
  assert.ok(files.length >= 20, `expected >= 20 generated SVGs, got ${files.length}`);

  for (const f of files) {
    const svg = await readFile(path.join(DIST_DIR, f), "utf8");
    // Accessibility
    assert.match(svg, /role="img"/, `${f} missing role="img"`);
    assert.match(svg, /aria-label="[^"]+"/, `${f} missing aria-label`);
    assert.match(svg, /<title>[^<]+<\/title>/, `${f} missing <title>`);
    // prefers-reduced-motion compliance
    assert.match(svg, /@media \(prefers-reduced-motion:reduce\)/, `${f} missing reduced-motion rule`);
    // Self-contained: no scripts, no external http(s) URLs, and any <image> must be inline base64 data URI
    assert.doesNotMatch(svg, /<script|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i, `${f} contains external or unsafe tag`);
    for (const m of svg.matchAll(/<image\b[^>]*>/gi)) {
      assert.match(m[0], /href="data:image\/(png|webp);base64,/, `${f} has non-embedded <image>`);
    }
    // 100% Achromatic monochrome check: every #RRGGBB hex color must satisfy R === G === B
    for (const [, hex] of svg.matchAll(/#([0-9a-fA-F]{6})\b/g)) {
      const r = hex.slice(0, 2).toLowerCase();
      const g = hex.slice(2, 4).toLowerCase();
      const b = hex.slice(4, 6).toLowerCase();
      assert.ok(r === g && g === b, `${f} contains non-monochrome color #${hex}`);
    }
  }
});

test("generated README.md references only existing SVGs, has zero duplicates/emoji, and links all interactive tiles", async () => {
  const md = await readFile(path.join(ROOT_DIR, "README.md"), "utf8");
  const files = new Set(await readdir(DIST_DIR));
  const seen = new Set();
  for (const [, f] of md.matchAll(/profile\/dist\/cards\/([^"]+\.svg)/g)) {
    assert.ok(files.has(f), `README references missing SVG ${f}`);
    assert.ok(!seen.has(f), `README references duplicate SVG ${f}`);
    seen.add(f);
  }
  assert.doesNotMatch(md, /target=|\sstyle=|\sclass=|skillicons\.dev|vercel\.app\/api/);
  assert.doesNotMatch(md, /\p{Extended_Pictographic}/u, "README contains an emoji");
  for (const prefix of ["project-", "repo-", "social-", "cta-"]) {
    const matches = [...md.matchAll(new RegExp(`(<a href="[^"]+">)?(<picture>[^]*?)?<img src="profile/dist/cards/${prefix}[^"]*"`, "g"))];
    assert.ok(matches.length > 0, `no ${prefix} tiles found`);
    for (const m of matches) {
      assert.ok(m[0].includes("<a href="), `${prefix} tile is not wrapped in a link`);
    }
  }
});

test("section headers 02–06 adapt to Light/Dark and contrast distinctly from their content cards", async () => {
  const bgOf = async (file) => {
    const svg = await readFile(path.join(DIST_DIR, file), "utf8");
    const m = svg.match(/<g transform="translate\(8 8\)">\s*<path d="[^"]+" fill="(#[0-9a-fA-F]{6})"/);
    assert.ok(m, `missing background fill in ${file}`);
    return m[1].toLowerCase();
  };
  const pairs = [
    ["h-projects", "project-karsa"],
    ["h-shipped", "repo-valora"],
    ["h-stack", "stack"],
    ["h-connect", "social-website"],
    ["footer", "cta-website"],
    ["footer", "cta-email"],
  ];
  for (const mode of ["light", "dark"]) {
    for (const [hdr, body] of pairs) {
      const hBg = await bgOf(`${hdr}-${mode}.svg`);
      const bBg = await bgOf(`${body}-${mode}.svg`);
      assert.notEqual(hBg, bBg, `${hdr}-${mode}.svg (${hBg}) must differ from ${body}-${mode}.svg (${bBg})`);
    }
  }
  assert.notEqual(await bgOf("h-projects-light.svg"), await bgOf("h-projects-dark.svg"));
  assert.notEqual(await bgOf("footer-light.svg"), await bgOf("footer-dark.svg"));
});
