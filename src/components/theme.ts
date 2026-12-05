/**
 * Theme selection: which stylesheet is injected and, for a theme with contrast levels
 * (Gruvbox, Everforest), which level its backgrounds use.
 *
 * Both choices are settings (`rs-theme`, and the theme's own contrast setting such as
 * `rs-gruvbox-contrast`) read through the
 * settings store. Changing one applies at once: the single theme `<style>` element
 * gets the other stylesheet's text, and the contrast is a class on `<html>`. The
 * appearance mode (Auto/Dark/Light, see dm-toggle) is not touched.
 */
import bearCss from "../themes/bear.css";
import blueprintCss from "../themes/blueprint.css";
import catppuccinCss from "../themes/catppuccin.css";
import craftCss from "../themes/craft.css";
import everforestCss from "../themes/everforest.css";
import gruvboxCss from "../themes/gruvbox.css";
import kronbergCss from "../themes/kronberg.css";
import quattroCss from "../themes/quattro.css";
import minimalCss from "../themes/minimal.css";
import octarineCss from "../themes/octarine.css";
import solarizedCss from "../themes/solarized.css";
import thingsCss from "../themes/things.css";
import themeFonts from "../themes/fonts.json";
import {
  CONTRAST_MEDIUM,
  CONTRAST_ONLY_WITH,
  CONTRAST_SETTINGS,
  type CONTRASTS,
  SETTING_THEME,
  STYLE_ELEMENT_ID,
  THEME_BEAR,
  THEME_BLUEPRINT,
  THEME_CATPPUCCIN,
  THEME_CRAFT,
  THEME_EVERFOREST,
  THEME_GRUVBOX,
  THEME_KRONBERG,
  THEME_QUATTRO,
  THEME_MINIMAL,
  THEME_OCTARINE,
  THEME_SOLARIZED,
  THEME_OPTIONS,
  THEME_THINGS,
  type THEMES,
} from "../constants";
import type { SettingsStore } from "../settings/store";

export type Theme = (typeof THEMES)[number];
export type Contrast = (typeof CONTRASTS)[number];

const STYLESHEETS: Record<Theme, string> = {
  [THEME_QUATTRO]: quattroCss,
  [THEME_CRAFT]: craftCss,
  [THEME_THINGS]: thingsCss,
  [THEME_BLUEPRINT]: blueprintCss,
  [THEME_GRUVBOX]: gruvboxCss,
  [THEME_CATPPUCCIN]: catppuccinCss,
  [THEME_EVERFOREST]: everforestCss,
  [THEME_SOLARIZED]: solarizedCss,
  [THEME_MINIMAL]: minimalCss,
  [THEME_BEAR]: bearCss,
  [THEME_OCTARINE]: octarineCss,
  [THEME_KRONBERG]: kronbergCss,
};

/**
 * The embedded fonts each theme uses (components/fonts.ts), from the theme files'
 * `fonts` (themes/fonts.json, written by `npm run generate`); Inter comes with Roam.
 */
export const THEME_FONTS = Object.fromEntries(
  (Object.keys(STYLESHEETS) as Theme[]).map((theme) => [theme, (themeFonts as Record<string, string[]>)[theme.toLowerCase()] ?? []]),
) as unknown as Record<Theme, readonly string[]>;

/** The contrast class for a theme and level: `roamstudio-<theme>-hard` or `-soft`; none for medium or a theme without levels. */
export const contrastClass = (theme: Theme, contrast: Contrast): string | undefined =>
  CONTRAST_SETTINGS[theme] && contrast !== CONTRAST_MEDIUM ? `roamstudio-${theme.toLowerCase()}-${contrast}` : undefined;

const ALL_CONTRAST_CLASSES = Object.keys(CONTRAST_SETTINGS).flatMap((theme) => ["hard", "soft"].map((level) => `roamstudio-${theme.toLowerCase()}-${level}`));

/** The stored theme; the store falls back to the default theme for anything invalid. */
export const storedTheme = (store: SettingsStore): Theme => store.get(SETTING_THEME) as Theme;

/** Whether a theme's contrast setting applies under its stored options (CONTRAST_ONLY_WITH). */
export const contrastApplies = (store: SettingsStore, theme: Theme): boolean => {
  const only = CONTRAST_ONLY_WITH[theme];
  return Boolean(CONTRAST_SETTINGS[theme]) && (!only || String(store.get(only.key)) === only.value);
};

/** The stored contrast of a theme with contrast levels, or medium (also where the contrast does not apply). */
export const storedContrast = (store: SettingsStore, theme: Theme = storedTheme(store)): Contrast =>
  contrastApplies(store, theme) ? (store.get(CONTRAST_SETTINGS[theme]) as Contrast) : CONTRAST_MEDIUM;

/** Every class a theme option can set (THEME_OPTIONS). */
const ALL_OPTION_CLASSES = Object.values(THEME_OPTIONS).flatMap((options) => options.flatMap((o) => o.values.map((v) => o.className(v)).filter((c): c is string => Boolean(c))));

function clearContrastClasses() {
  document.documentElement.classList.remove(...ALL_CONTRAST_CLASSES, ...ALL_OPTION_CLASSES);
}

/** The `<html>` classes of a theme's stored options (Minimal's schemes, contrast and colorful headings). */
export function optionClasses(theme: Theme, store: SettingsStore): string[] {
  return (THEME_OPTIONS[theme] ?? []).map((o) => o.className(String(store.get(o.key)))).filter((c): c is string => Boolean(c));
}

/**
 * Injects the theme's stylesheet into the single theme `<style>` element (creating
 * it if needed) and sets the theme's contrast class, if it has contrast levels.
 */
export function applyTheme(theme: Theme, contrast: Contrast, options: readonly string[] = []) {
  let style = document.getElementById(STYLE_ELEMENT_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ELEMENT_ID;
    // First in <head> among the extension's elements: the settings, module and font
    // styles come after it.
    document.head.appendChild(style);
  }
  const css = STYLESHEETS[theme];
  if (style.textContent !== css) style.textContent = css;

  clearContrastClasses();
  const cls = contrastClass(theme, contrast);
  if (cls) document.documentElement.classList.add(cls);
  if (options.length) document.documentElement.classList.add(...options);
}

/** Applies the stored theme, its contrast and its options. */
export function applyStoredTheme(store: SettingsStore) {
  const theme = storedTheme(store);
  applyTheme(theme, storedContrast(store, theme), optionClasses(theme, store));
}

/** Removes the theme stylesheet and the contrast classes. */
export function removeTheme() {
  document.getElementById(STYLE_ELEMENT_ID)?.remove();
  clearContrastClasses();
}
