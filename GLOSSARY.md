# GitHub Profile Generator

The domain of generating a monochrome, self-contained SVG bento profile for `jmahiswara1` and compiling it into the root `README.md`.

## Language

### Visual System

**Tile**:
A single self-contained monochrome SVG graphic placed into a **Grid Slot** on the profile canvas.
_Avoid_: Widget, component, image, banner

**Grid Slot**:
A fractional column width (`full`, `half`, `third`, `quarter`) on the 900-unit profile row that locks adjacent **Tiles** onto shared horizontal edges.
_Avoid_: Column, span, layout box

**Surface Polarity**:
The contrast role of a **Tile**, classifying it as either an **Anchor Surface** or a **Neutral Surface**.
_Avoid_: Theme mode, color scheme, style

**Anchor Surface**:
A high-contrast inverted monochrome surface (`#0B0B0B` / `#FAFAFA`) reserved for primary focal **Tiles** such as the Hero, key telemetry cards, and Footer.
_Avoid_: Loud card, dark card, hero theme

**Neutral Surface**:
An adaptive monochrome surface rendered in paired Light and Dark variants so a **Tile** blends with GitHub's active appearance via `<picture>`.
_Avoid_: Calm card, light card, normal card

### Content & Data

**Stack Group**:
A named category of technologies or tools (such as `Frontend & Mobile`, `Backend & Data`, or `Daily Tools`) rendered as one labeled band inside the Tech Stack **Tile**.
_Avoid_: Skill list, badge row, tech category

**Stats Snapshot**:
The committed JSON record (`profile/data/stats.json`) holding normalized GitHub (and optional WakaTime) telemetry so **Tiles** render deterministically offline and refresh automatically in CI.
_Avoid_: Cache, metrics dump, API response
