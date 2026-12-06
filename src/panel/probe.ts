/**
 * Probes: read what the active theme paints, in Light and in Dark, without touching
 * the page. A hidden container holds Roam's markup for the element in question
 * twice, once in a `.bp3-light` and once in a `.bp3-dark` wrapper (each with its own
 * `color-scheme`), and getComputedStyle reads the result. The color picker uses
 * this for the "Theme default" and "Theme accent" swatches and for the contrast
 * warning's background, so they show the theme's actual colors, not placeholders.
 *
 * Reading is the costly part. The theme's own value is read with the user's
 * settings stylesheet switched off, and switching a stylesheet of `:root` custom
 * properties off and on makes the browser restyle the whole document, twice. So a
 * reading takes every token at once, in one container and under one switch, and is
 * kept until the page's state changes: the panel renders on every store change and
 * asks for several pairs per color control each time.
 */

import { SETTINGS_STYLE_ID } from "../constants";

export interface Pair {
  light: string;
  dark: string;
}

/** Roam's markup and the property to read, per color token. */
const PROBES: Record<string, { html: string; property: string }> = {
  "page-link-color": { html: '<span class="rm-page-ref rm-page-ref--link">x</span>', property: "color" },
  "page-link-underline-color": { html: '<span class="rm-page-ref rm-page-ref--link">x</span>', property: "border-bottom-color" },
  "external-link-color": { html: '<div class="roam-block"><a class="rm-alias rm-alias--external">x</a></div>', property: "color" },
  "external-link-underline-color": { html: '<div class="roam-block"><a class="rm-alias rm-alias--external">x</a></div>', property: "border-bottom-color" },
  "alias-color": { html: '<a class="rm-alias rm-alias--page">x</a>', property: "color" },
  "alias-underline-color": { html: '<a class="rm-alias rm-alias--page">x</a>', property: "border-bottom-color" },
  "block-ref-color": { html: '<div class="roam-block"><span class="rm-block-ref">x</span></div>', property: "color" },
  "block-ref-underline-color": { html: '<span class="rm-block-ref">x</span>', property: "border-bottom-color" },
  "tag-color": { html: '<span class="rm-page-ref rm-page-ref--tag">x</span>', property: "color" },
  "tag-background": { html: '<span class="rm-page-ref rm-page-ref--tag">x</span>', property: "background-color" },
  "tag-underline-color": { html: '<span class="rm-page-ref rm-page-ref--tag">x</span>', property: "border-bottom-color" },
  "date-color": { html: '<span data-link-uid="11-22-2026"><span class="rm-page-ref rm-page-ref--link">x</span></span>', property: "color" },
  "date-background": { html: '<span data-link-uid="11-22-2026"><span class="rm-page-ref rm-page-ref--link">x</span></span>', property: "background-color" },
  // Unset, a hovered link keeps its own underline color: the page link's stands for it.
  "link-hover-underline-color": { html: '<span class="rm-page-ref rm-page-ref--link" style="border-bottom-color: var(--rs-link-hover-underline-color, var(--rs-page-link-underline-color, currentcolor))">x</span>', property: "border-bottom-color" },
  "date-underline-color": { html: '<span data-link-uid="11-22-2026"><span class="rm-page-ref rm-page-ref--link">x</span></span>', property: "border-bottom-color" },
  "h1-color": { html: '<div class="rm-heading-level-1"><div class="rm-block__self"><div class="rm-block__input">x</div></div></div>', property: "color" },
  "h2-color": { html: '<div class="rm-heading-level-2"><div class="rm-block__self"><div class="rm-block__input">x</div></div></div>', property: "color" },
  "h3-color": { html: '<div class="rm-heading-level-3"><div class="rm-block__self"><div class="rm-block__input">x</div></div></div>', property: "color" },
  accent: { html: '<span style="color: var(--rs-accent)">x</span>', property: "color" },
  "main-background": { html: '<span style="color: var(--rs-main-background)">x</span>', property: "color" },
};

export const probedTokens = (): string[] => Object.keys(PROBES);

/** The innermost element of a probe's markup: the one Roam's rules style. */
function target(root: Element): Element {
  let el = root;
  while (el.firstElementChild) el = el.firstElementChild;
  return el;
}

/** One reading of every probe, and the state of the page it was taken in. */
interface Reading {
  state: string;
  pairs: Map<string, Pair>;
}

/** The latest readings: the theme's own values, and what the page paints with the user's settings. */
let themeReading: Reading | null = null;
let pageReading: Reading | null = null;
/** Counts what the extension changes outside `<html>`'s classes: the theme's stylesheet and the modules. */
let epoch = 0;

/**
 * Drops the readings. The extension calls this when it changes what a theme paints
 * (the theme, its options, the modules, the appearance); the classes on `<html>`,
 * the system's color scheme and the settings stylesheet's text are compared on
 * every reading anyway.
 */
export function resetProbes(): void {
  epoch++;
  themeReading = null;
  pageReading = null;
}

/** What the theme's values depend on besides its stylesheet: the extension's classes on `<html>` and the system's scheme. */
function pageState(): string {
  const classes = [...document.documentElement.classList].filter((c) => c === "bp3-dark" || c === "bp3-light" || c.startsWith("roamstudio-"));
  const dark = typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches;
  return `${epoch}|${classes.join(" ")}|${dark ? "dark" : "light"}`;
}

/**
 * Reads every probe in one container: one insertion, one style recalculation, and,
 * with a settings stylesheet to switch off, one pair of switches for all of them.
 */
function readAll(settings: CSSStyleSheet | null): Map<string, Pair> {
  const tokens = Object.keys(PROBES);
  const host = document.createElement("div");
  host.className = "roamstudio-probe";
  host.setAttribute("aria-hidden", "true");
  host.style.cssText = "position: absolute; visibility: hidden; pointer-events: none; left: -10000px; top: 0;";
  // Each token has its own two wrappers, so no probe's markup is another's sibling.
  host.innerHTML = tokens.map((token) => `<div class="bp3-light" style="color-scheme: light">${PROBES[token].html}</div><div class="bp3-dark" style="color-scheme: dark">${PROBES[token].html}</div>`).join("");
  document.body.appendChild(host);
  // The theme's own values: the user's settings stylesheet is switched off for the
  // reading, which is synchronous, so the page never renders without it.
  if (settings) settings.disabled = true;
  try {
    const pairs = new Map<string, Pair>();
    tokens.forEach((token, i) => {
      const read = (wrapper: Element) => getComputedStyle(target(wrapper)).getPropertyValue(PROBES[token].property).trim();
      pairs.set(token, { light: read(host.children[2 * i]), dark: read(host.children[2 * i + 1]) });
    });
    return pairs;
  } finally {
    if (settings) settings.disabled = false;
    host.remove();
  }
}

/** The current reading, taken again only when the page's state changed. */
function reading(ignoreSettings: boolean): Map<string, Pair> {
  const style = document.getElementById(SETTINGS_STYLE_ID) as HTMLStyleElement | null;
  const state = pageState();
  // Without a settings stylesheet the page paints the theme's own values: one reading serves both.
  if (ignoreSettings || !style?.sheet) {
    if (themeReading?.state !== state) themeReading = { state, pairs: readAll(style?.sheet ?? null) };
    return themeReading.pairs;
  }
  const withSettings = `${state}\n${style.textContent ?? ""}`;
  if (pageReading?.state !== withSettings) pageReading = { state: withSettings, pairs: readAll(null) };
  return pageReading.pairs;
}

/**
 * What the active theme (and the user's settings, unless `ignoreSettings`) paints
 * for a color token, in Light and in Dark, as computed `rgb()` strings.
 */
export function probe(token: string, { ignoreSettings = false }: { ignoreSettings?: boolean } = {}): Pair | null {
  if (!PROBES[token]) return null;
  return reading(ignoreSettings).get(token) ?? null;
}

/** Parses `rgb()`/`rgba()`/`#hex` into [r, g, b, a]. */
export function parseRgb(value: string): [number, number, number, number] | null {
  const hex = value.trim().match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const m = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null;
}

/** WCAG relative luminance. */
function luminance([r, g, b]: [number, number, number, number]): number {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio of two colors (the foreground composited over the background when translucent). */
export function contrastRatio(foreground: string, background: string): number | null {
  const fg = parseRgb(foreground);
  const bg = parseRgb(background);
  if (!fg || !bg) return null;
  const a = fg[3];
  const blended: [number, number, number, number] = [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)) as unknown as [number, number, number, number];
  blended[3] = 1;
  const [l1, l2] = [luminance(blended), luminance(bg)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
