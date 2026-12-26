// Architectural Editorial Monochrome design tokens.
// 100% achromatic (zero saturation): hierarchy comes from polarity, luminance steps,
// concentric geometry, and typographic scale.

// Concentric corner radii (better-ui: outer radius = inner radius + padding).
// card 28 ─(pad 18)→ tile 10 ─(inset 4)→ chip 6 ; pill = h/2 ; heatmap cell = 2.
export const R = { card: 28, pad: 18, tile: 10, inset: 4, chip: 6, cell: 2 };
R.tile = R.card - R.pad;
R.chip = R.tile - R.inset;

// Transparent outer padding baked into every SVG so adjacent tiles have a uniform 2 * GUTTER gap.
export const GUTTER = 8;
export const GUTTER_Y = 8;
// All tiles align onto shared edges of a 900-unit row: full=900, half=450, third=300, quarter=225.
export const ROW = 900;

// Pure achromatic grayscale ramp (every fg/sub pair verified >= 5.5:1 WCAG AA+).
export const PAL = {
  black: "#0A0A0A",
  obsidian: "#0F0F0F",
  charcoal: "#141414",
  graphite: "#1C1C1C",
  iron: "#292929",
  steel: "#3F3F3F",
  ash: "#525252",
  slate: "#616161",
  silver: "#A3A3A3",
  mist: "#CFCFCF",
  cloud: "#E2E2E2",
  alabaster: "#F4F4F4",
  paper: "#F6F6F6",
  white: "#FFFFFF",
};

// Anchor Surface palettes (high-contrast inverted monochrome cards, constant across GitHub themes).
// Dark anchors carry a crisp 1px iron hairline; light anchors carry a 1px cloud hairline so edges
// stay defined on both GitHub Light (#FFFFFF) and GitHub Dark (#0D1117).
export const ANCHOR = {
  obsidian: {
    bg: PAL.black,
    stroke: PAL.iron,
    tile: "#161616",
    tileStroke: "#262626",
    fg: "#FAFAFA",
    sub: "#A8A8A8",
    faint: "#8A8A8A",
    accent: PAL.white,
    track: "#262626",
    deco: PAL.white,
  },
  alabaster: {
    bg: PAL.alabaster,
    stroke: "#DFDFDF",
    tile: PAL.white,
    tileStroke: "#E4E4E4",
    fg: PAL.black,
    sub: "#4A4A4A",
    faint: "#5E5E5E",
    accent: PAL.black,
    track: "#DCDCDC",
    deco: PAL.black,
  },
};

// Neutral Surface palettes (adaptive GitHub Light / Dark via <picture>).
export const THEMES = {
  light: {
    name: "light",
    surface: "#F5F5F5",
    stroke: "#E2E2E2",
    tile: PAL.white,
    tileStroke: "#E6E6E6",
    text: PAL.black,
    muted: "#4A4A4A",
    faint: "#616161",
    track: "#E4E4E4",
    chipBg: "#EFEFEF",
    chipStroke: "#DCDCDC",
    ink: PAL.black,
    inverseBg: PAL.black,
    inverseFg: "#FAFAFA",
    // Inverted high-contrast section headers (02–06) distinct from light content cards
    header: {
      bg: PAL.black,
      stroke: "#262626",
      fg: "#FAFAFA",
      sub: "#B5B5B5",
      faint: "#A3A3A3",
      arrowBg: "#1C1C1C",
      arrowStroke: "#2F2F2F",
      arrowFg: "#FAFAFA",
      deco: PAL.white,
    },
  },
  dark: {
    name: "dark",
    surface: "#141414",
    stroke: "#282828",
    tile: "#1C1C1C",
    tileStroke: "#2B2B2B",
    text: "#FAFAFA",
    muted: "#B5B5B5",
    faint: "#8E8E8E",
    track: "#2A2A2A",
    chipBg: "#242424",
    chipStroke: "#333333",
    ink: "#FAFAFA",
    inverseBg: "#FAFAFA",
    inverseFg: PAL.black,
    // Inverted high-contrast section headers (02–06) distinct from dark content cards
    header: {
      bg: "#EFEFEF",
      stroke: "#DCDCDC",
      fg: PAL.black,
      sub: "#454545",
      faint: "#525252",
      arrowBg: PAL.black,
      arrowStroke: null,
      arrowFg: "#FAFAFA",
      deco: PAL.black,
    },
  },
};

// Ordered monochrome luminance ramps for charts, stacked language bars, and heatmap cells.
export const HEATMAP_LIGHT = ["#E4E4E4", "#BDBDBD", "#858585", "#4A4A4A", "#0A0A0A"];
export const HEATMAP_DARK = ["#222222", "#474747", "#7A7A7A", "#B8B8B8", "#FAFAFA"];

export const SERIES_ON_LIGHT = ["#0A0A0A", "#3D3D3D", "#6B6B6B", "#9A9A9A", "#C4C4C4", "#DCDCDC"];
export const SERIES_ON_DARK = ["#FAFAFA", "#CCCCCC", "#9A9A9A", "#6B6B6B", "#474747", "#303030"];
