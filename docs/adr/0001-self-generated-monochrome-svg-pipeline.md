# Self-Generated Monochrome SVG Pipeline

We generate all profile **Tiles** (including telemetry cards and tech-stack/tool icons) locally via a Node.js ESM pipeline with `opentype.js` text measurement, per-card `subset-font` woff2 embedding, and a committed **Stats Snapshot** (`profile/data/stats.json`), refreshed daily by GitHub Actions. This guarantees 100% achromatic monochrome fidelity, zero external runtime dependencies, exact support for stack icons missing from third-party packs (TanStack, Framer, GSAP), and reliable typography inside GitHub's image proxy (Camo).

## Considered Options

- **Third-party stat widgets + `skillicons.dev` badges**: Rejected because external endpoints break unpredictably, enforce fixed color palettes that clash with monochrome design, and lack consistent monochrome icons for TanStack, Framer, and GSAP.
- **Pre-rendered raster PNG cards**: Rejected because rasters blur on HiDPI displays, bloat git history on daily refreshes, and cannot support lightweight CSS entrance motion or `prefers-reduced-motion`.

## Consequences

- Every text glyph used in a **Tile** is subsetted and base64-inlined as woff2, keeping SVGs crisp and self-contained at the cost of committing OFL font files under `profile/assets/fonts/`.
- Offline local builds (`npm run generate`) always succeed deterministically using the last committed **Stats Snapshot** when `GH_TOKEN` is absent.
