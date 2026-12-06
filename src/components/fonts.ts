/**
 * Embedded fonts: one `<style id="roamstudio-fonts">` with the @font-face rules of
 * exactly the families the active theme and the current font settings use. Every
 * source is a WOFF2 data URL (scripts/build-fonts.mjs), so fonts work offline and
 * nothing is fetched. Inter and Fira Code are not embedded: Roam ships them itself
 * (ROAM_FONTS in settings/schema.ts). Every family here is a choice of a font setting.
 *
 * A font menu of the settings panel shows every option in its own font. While it is
 * open, the panel adds the regular face of the options' other families in a
 * stylesheet of its own (`previewFonts`, `previewCss`; panel/panel.tsx), so this one
 * changes only with the theme and the settings.
 */
import hankenGrotesk from "../fonts/hanken-grotesk.css";
import iaWriterMonoS from "../fonts/ia-writer-mono-s.css";
import iaWriterQuattroS from "../fonts/ia-writer-quattro-s.css";
import ibarraRealNova from "../fonts/ibarra-real-nova.css";
import inconsolata from "../fonts/inconsolata.css";
import karla from "../fonts/karla.css";
import lato from "../fonts/lato.css";
import nunitoSans from "../fonts/nunito-sans.css";
import robotoMono from "../fonts/roboto-mono.css";
import sourceSerif4 from "../fonts/source-serif-4.css";
import { FONTS_STYLE_ID } from "../constants";
import { SETTINGS, type Lookup, type Option } from "../settings/schema";
import type { SettingsStore } from "../settings/store";
import { THEME_FONTS, storedTheme } from "./theme";

/** Every embedded family's @font-face rules, by family name. */
export const FONT_CSS: Record<string, string> = {
  "iA Writer Quattro S": iaWriterQuattroS,
  "iA Writer Mono S": iaWriterMonoS,
  "Nunito Sans": nunitoSans,
  "Ibarra Real Nova": ibarraRealNova,
  "Lato": lato,
  "Inconsolata": inconsolata,
  "Roboto Mono": robotoMono,
  "Karla": karla,
  "Hanken Grotesk": hankenGrotesk,
  "Source Serif 4": sourceSerif4,
};

/** The embedded families the font settings currently choose. */
export function settingFonts(get: Lookup): string[] {
  const out: string[] = [];
  for (const setting of SETTINGS) {
    if (setting.control !== "font") continue;
    const font = setting.options.find((o) => o.value === get(setting.key))?.font;
    if (font) out.push(font);
  }
  return out;
}

/** The families to load: the theme's and the settings', embedded ones only, in FONT_CSS order. */
export function requiredFonts(themeFonts: readonly string[], get: Lookup): string[] {
  const wanted = new Set([...themeFonts, ...settingFonts(get)]);
  return Object.keys(FONT_CSS).filter((family) => wanted.has(family));
}

/** The families the stored theme and font settings need: what the fonts stylesheet holds. */
export const storedFonts = (store: SettingsStore): string[] => requiredFonts(THEME_FONTS[storedTheme(store)], store.lookup);

/**
 * The families a font menu must add to show these options in their own fonts: the
 * options' embedded families that `loaded` (what the page holds anyway) lacks, in
 * FONT_CSS order.
 */
export function previewFonts(options: readonly Option[], loaded: readonly string[]): string[] {
  const wanted = new Set(options.map((o) => o.font));
  return Object.keys(FONT_CSS).filter((family) => wanted.has(family) && !loaded.includes(family));
}

/**
 * A family's regular upright face, which is all a menu needs to show the family's
 * name; the whole family where it has no face of exactly that weight and style.
 */
export function regularFace(family: string): string {
  const faces = FONT_CSS[family].match(/@font-face\s*\{[^}]*\}/g) ?? [];
  return faces.find((face) => /font-weight:\s*400;/.test(face) && /font-style:\s*normal;/.test(face)) ?? FONT_CSS[family];
}

/** The @font-face rules a font menu adds for these families: one regular face each. */
export const previewCss = (families: readonly string[]): string => families.map(regularFace).join("\n");

/** Writes the fonts stylesheet for these families, or removes it when there are none. */
export function applyFonts(families: string[]): void {
  const css = families.map((f) => FONT_CSS[f]).join("");
  let style = document.getElementById(FONTS_STYLE_ID);
  if (!css) {
    style?.remove();
    return;
  }
  if (!style) {
    style = document.createElement("style");
    style.id = FONTS_STYLE_ID;
    document.head.appendChild(style);
  }
  if (style.textContent !== css) style.textContent = css;
}

export function removeFonts(): void {
  document.getElementById(FONTS_STYLE_ID)?.remove();
}
