// Main entry point: collects (or falls back to) Stats Snapshot, renders all monochrome SVG Tiles,
// cleans stale artifacts, and compiles root README.md.
import { readFile, writeFile, mkdir, readdir, unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadFonts } from "./render/fonts.mjs";
import { svgCard } from "./render/svg.mjs";
import { THEMES } from "./render/theme.mjs";
import { collect } from "./github/collect.mjs";
import { derive } from "./stats/derive.mjs";
import { validate } from "./stats/validate.mjs";
import { allTiles } from "./cards/index.mjs";
import { renderReadme } from "./readme.mjs";

const SRC_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROFILE_DIR = path.resolve(SRC_DIR, "..");
const ROOT_DIR = path.resolve(PROFILE_DIR, "..");
const DIST_DIR = path.join(PROFILE_DIR, "dist", "cards");
const STATS_PATH = path.join(PROFILE_DIR, "data", "stats.json");
const PROFILE_PATH = path.join(PROFILE_DIR, "data", "profile.json");
const TEMPLATE_PATH = path.join(PROFILE_DIR, "templates", "README.md");

async function readJsonOrNull(p) {
  try {
    return JSON.parse(await readFile(p, "utf8"));
  } catch {
    return null;
  }
}

async function main() {
  await loadFonts();
  const profile = JSON.parse(await readFile(PROFILE_PATH, "utf8"));
  const prevStats = await readJsonOrNull(STATS_PATH);

  let rawStats = prevStats;
  const hasToken = Boolean(process.env.GH_TOKEN || process.env.GITHUB_TOKEN);
  const offline = process.argv.includes("--offline");

  if (hasToken && !offline) {
    console.log(`Collecting live GitHub telemetry for ${profile.handle}...`);
    const fresh = await collect(profile);
    validate(fresh, prevStats);
    rawStats = fresh;
    await writeFile(STATS_PATH, JSON.stringify(fresh, null, 2) + "\n", "utf8");
    console.log(`Updated ${path.relative(ROOT_DIR, STATS_PATH)}`);
  } else {
    if (!rawStats) {
      throw new Error("No GH_TOKEN set and no cached profile/data/stats.json found.");
    }
    console.log("Using cached Stats Snapshot (offline mode / no GH_TOKEN).");
  }

  const stats = derive(rawStats);
  const ctx = { profile, stats };
  const tiles = allTiles(ctx);

  await mkdir(DIST_DIR, { recursive: true });
  const written = new Set();

  for (const tile of tiles) {
    if (tile.themed) {
      for (const mode of ["light", "dark"]) {
        const spec = tile.draw(THEMES[mode]);
        const svg = await svgCard(spec.w, spec.h, spec.body, spec.title, spec);
        const fname = `${tile.key}-${mode}.svg`;
        await writeFile(path.join(DIST_DIR, fname), svg, "utf8");
        written.add(fname);
      }
    } else {
      const spec = tile.draw();
      const svg = await svgCard(spec.w, spec.h, spec.body, spec.title, spec);
      const fname = `${tile.key}.svg`;
      await writeFile(path.join(DIST_DIR, fname), svg, "utf8");
      written.add(fname);
    }
  }

  // Remove stale SVG tiles no longer produced
  for (const f of await readdir(DIST_DIR)) {
    if (f.endsWith(".svg") && !written.has(f)) {
      await unlink(path.join(DIST_DIR, f));
    }
  }

  const template = await readFile(TEMPLATE_PATH, "utf8");
  const readme = renderReadme(ctx, tiles, template);
  await writeFile(path.join(ROOT_DIR, "README.md"), readme, "utf8");

  console.log(`Generated ${written.size} monochrome SVG files and README.md.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
