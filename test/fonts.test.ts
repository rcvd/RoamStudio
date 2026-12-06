import { readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import extension from "../src/index";
import { FONT_CSS, applyFonts, previewCss, previewFonts, regularFace, requiredFonts, settingFonts } from "../src/components/fonts";
import { THEME_FONTS } from "../src/components/theme";
import { FONTS_STYLE_ID, THEMES } from "../src/constants";
import { CODE_FONTS, ROAM_FONTS, SETTINGS, TEXT_FONTS, type ChoiceSetting, type Option } from "../src/settings/schema";
import { SettingsStore } from "../src/settings/store";
import type { ExtensionAPI } from "../src/types";

function api(stored: Record<string, unknown> = {}): ExtensionAPI {
  const store = new Map<string, unknown>(Object.entries(stored));
  return { settings: { get: (key) => store.get(key) ?? null, set: (key, value) => void store.set(key, value) } };
}
const lookup = (stored: Record<string, unknown>) => new SettingsStore(api(stored)).lookup;
const fontsText = () => document.getElementById(FONTS_STYLE_ID)?.textContent ?? "";

const FONT_SETTINGS = SETTINGS.filter((s): s is ChoiceSetting => s.control === "font");
/** The families of a font stack, in order, without quotes. */
const families = (stack: string) => stack.split(",").map((f) => f.trim().replace(/^["']|["']$/g, ""));
const lead = (stack: string) => families(stack)[0].toLowerCase();
const GENERIC = ["serif", "sans-serif", "monospace"];
/** CSS's names for the device's own UI and monospace fonts: a stack that starts with one is a system stack. */
const SYSTEM_KEYWORDS = ["system-ui", "ui-sans-serif", "ui-monospace", "-apple-system", "blinkmacsystemfont"];

// The project's theme files and token list, outside the plugin (Vite rewrites `new URL()` for such paths).
const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "../../src");
const json = (path: string) => JSON.parse(readFileSync(resolve(SRC, path), "utf8")) as Record<string, unknown>;
const TEXT_TOKENS = ["font-ui", "font-main", "font-heading"];
const CODE_TOKENS = ["font-code", "font-code-block", "font-code-ui"];
/** Every font stack a theme paints with, per theme: its own font tokens, or Blueprint's values where it sets none. */
function themeStacks(): { theme: string; token: string; stack: string }[] {
  const defaults = json("roam/tokens.json") as Record<string, { value?: string }>;
  const themes = readdirSync(resolve(SRC, "themes")).filter((f) => /^[a-z]+\.json$/.test(f)).map((f) => f.replace(".json", ""));
  return ["blueprint", ...themes].flatMap((theme) => {
    const own = theme === "blueprint" ? {} : ((json(`themes/${theme}.json`).tokens ?? {}) as Record<string, string>);
    return [...TEXT_TOKENS, ...CODE_TOKENS].map((token) => ({ theme, token, stack: own[token] ?? (defaults[token].value as string) }));
  });
}

afterEach(() => {
  extension.onunload();
  document.head.innerHTML = "";
});

describe("embedded fonts", () => {
  it("embed every family offline: each source is a WOFF2 data URL", () => {
    for (const [family, css] of Object.entries(FONT_CSS)) {
      const sources = [...css.matchAll(/src:\s*url\("([^"]{0,40})/g)].map((m) => m[1]);
      expect(sources.length, family).toBeGreaterThanOrEqual(2);
      for (const src of sources) expect(src.startsWith("data:font/woff2;base64,"), family).toBe(true);
      expect(css).toContain(`font-family: "${family}";`);
    }
  });

  it("offer every family a font setting can choose, except Inter and Fira Code, which Roam ships", () => {
    const chosen = FONT_SETTINGS.flatMap((setting) => setting.options.flatMap((o) => settingFonts(lookup({ [setting.key]: o.value }))));
    expect(new Set(chosen).size).toBeGreaterThanOrEqual(8);
    for (const family of new Set(chosen)) expect(FONT_CSS[family], family).toBeDefined();
    for (const family of ROAM_FONTS) expect(FONT_CSS[family], family).toBeUndefined();
  });

  it("load the theme's fonts and drop them when the theme no longer uses them", () => {
    const quattroLike = ["iA Writer Quattro S", "iA Writer Mono S"];
    applyFonts(requiredFonts(quattroLike, lookup({})));
    expect(fontsText()).toContain('font-family: "iA Writer Quattro S"');
    applyFonts(requiredFonts(["Roboto Mono"], lookup({})));
    expect(fontsText()).not.toContain("iA Writer Quattro S");
    expect(fontsText()).toContain('font-family: "Roboto Mono"');
  });

  it("add the family a font setting chooses, and nothing for a system stack, Inter or Fira Code", () => {
    expect(requiredFonts([], lookup({ "rs-font-main": "lato", "rs-font-code": "inconsolata" }))).toEqual(["Lato", "Inconsolata"]);
    expect(requiredFonts([], lookup({ "rs-font-main": "karla", "rs-font-heading": "nunito-sans" }))).toEqual(["Nunito Sans", "Karla"]);
    expect(requiredFonts([], lookup({ "rs-font-main": "system", "rs-font-heading": "inter", "rs-font-code": "fira-code" }))).toEqual([]);
    expect(requiredFonts([], lookup({ "rs-font-code": "system" }))).toEqual([]);
  });

  it("add the embedded fallback of an option that starts with a font of the device", () => {
    expect(requiredFonts([], lookup({ "rs-font-main": "avenir" }))).toEqual(["Nunito Sans"]);
    expect(requiredFonts([], lookup({ "rs-font-code": "sf-mono" }))).toEqual(["Inconsolata"]);
  });

  it("add no element without fonts, and remove it on unload", () => {
    extension.onload({ extensionAPI: api({ "rs-theme": "Blueprint" }) });
    expect(document.getElementById(FONTS_STYLE_ID)).toBeNull();
    extension.onunload();
    // The default theme, Quattro, brings its iA Writer fonts.
    extension.onload({ extensionAPI: api() });
    expect(fontsText()).toContain('font-family: "iA Writer Quattro S"');
    extension.onunload();
    extension.onload({ extensionAPI: api({ "rs-font-heading": "ibarra" }) });
    expect(fontsText()).toContain('font-family: "Ibarra Real Nova"');
    extension.onunload();
    expect(document.getElementById(FONTS_STYLE_ID)).toBeNull();
  });

  it("load a font another theme brings, next to the active theme's own", () => {
    // Kronberg uses Hanken Grotesk and Roboto Mono; Karla is Octarine's, Nunito Sans Bear's, Inconsolata Things'.
    extension.onload({ extensionAPI: api({ "rs-theme": "Kronberg", "rs-font-main": "karla", "rs-font-heading": "nunito-sans", "rs-font-code": "sf-mono" }) });
    for (const family of ["Karla", "Nunito Sans", "Inconsolata", "Roboto Mono", "Hanken Grotesk"]) expect(fontsText()).toContain(`font-family: "${family}";`);
    expect(fontsText()).not.toContain("iA Writer");
  });

  it("give a font menu one regular upright face of each family the page does not hold", () => {
    for (const [family, css] of Object.entries(FONT_CSS)) {
      const face = regularFace(family);
      expect(face.match(/@font-face/g), family).toHaveLength(1);
      expect(css, family).toContain(face);
      expect(face, family).toContain(`font-family: "${family}";`);
      expect(face, family).toMatch(/font-weight: 400;/);
      expect(face, family).toMatch(/font-style: normal;/);
      expect(face, family).toMatch(/src:\s*url\("data:font\/woff2;base64,[A-Za-z0-9+/=]+"\)/);
    }
    // The text fonts' embedded families without those the theme and the settings load; never a code font.
    expect(previewFonts(TEXT_FONTS, ["Lato", "Roboto Mono"])).toEqual(["iA Writer Quattro S", "Nunito Sans", "Ibarra Real Nova", "Karla", "Hanken Grotesk", "Source Serif 4"]);
    expect(previewFonts(CODE_FONTS, [])).toEqual(["iA Writer Mono S", "Inconsolata", "Roboto Mono"]);
    expect(previewFonts(TEXT_FONTS, Object.keys(FONT_CSS))).toEqual([]);
    const css = previewCss(previewFonts(TEXT_FONTS, []));
    expect(css.match(/@font-face/g)).toHaveLength(7);
    // A menu's preview is a fraction of its families: under 300 KB, where the families are over 1 MB.
    expect(css.length).toBeLessThan(300_000);
    expect(previewCss([])).toBe("");
  });
});

describe("font choices", () => {
  const offers = (options: Option[], stack: string) =>
    options.some((o) => lead(o.css!) === lead(stack)) || (SYSTEM_KEYWORDS.includes(lead(stack)) && options.some((o) => o.value === "system" && o.device));

  it("offer every embedded family under its own name", () => {
    for (const family of Object.keys(FONT_CSS)) {
      const own = [...TEXT_FONTS, ...CODE_FONTS].filter((o) => o.font === family && lead(o.css!) === family.toLowerCase());
      expect(own.map((o) => o.label), family).toEqual([family]);
    }
  });

  it("offer every font a theme embeds, as a text font or as a code font", () => {
    const embedded = new Set(THEMES.flatMap((theme) => THEME_FONTS[theme]));
    expect([...embedded].sort()).toEqual(["Hanken Grotesk", "Inconsolata", "Karla", "Nunito Sans", "Roboto Mono", "Source Serif 4", "iA Writer Mono S", "iA Writer Quattro S"]);
    for (const family of embedded) expect([...TEXT_FONTS, ...CODE_FONTS].some((o) => o.font === family && lead(o.css!) === family.toLowerCase()), family).toBe(true);
  });

  it("offer the font of every theme's font tokens: text fonts for text, code fonts for code", () => {
    const stacks = themeStacks();
    expect(new Set(stacks.map((s) => s.theme)).size).toBe(THEMES.length);
    const missing = stacks
      .filter(({ stack }) => stack !== "inherit")
      .filter(({ token, stack }) => !offers(TEXT_TOKENS.includes(token) ? TEXT_FONTS : CODE_FONTS, stack))
      .map(({ theme, token, stack }) => `${theme} ${token}: ${stack}`);
    expect(missing).toEqual([]);
  });

  it("offer Things' code stack as it is, with the embedded Inconsolata behind the device's fonts", () => {
    const things = themeStacks().find((s) => s.theme === "things" && s.token === "font-code")!.stack;
    expect(CODE_FONTS.find((o) => o.value === "sf-mono")).toMatchObject({ css: things, font: "Inconsolata", device: true });
  });

  it("take every named family from the extension, from Roam or, declared, from the device", () => {
    for (const o of [...TEXT_FONTS, ...CODE_FONTS]) {
      const named = families(o.css!).filter((f) => !GENERIC.includes(f) && !f.startsWith("Apple Color") && !f.startsWith("Segoe UI "));
      // The embedded family is in the stack, and an option that is not declared as device-dependent names nothing else.
      if (o.font) expect(named, o.label).toContain(o.font);
      const fromDevice = named.filter((f) => f !== o.font && !ROAM_FONTS.includes(f));
      expect(fromDevice.length > 0, `${o.label}: ${fromDevice.join(", ")}`).toBe(o.device === true);
      expect(GENERIC, o.label).toContain(families(o.css!).filter((f) => GENERIC.includes(f))[0]);
    }
  });

  it("say in the description which choices depend on the device", () => {
    for (const setting of FONT_SETTINGS) {
      const device = setting.options.filter((o) => o.device);
      expect(device.length, setting.key).toBeGreaterThan(0);
      for (const o of device) expect(setting.description.toLowerCase(), `${setting.key}: ${o.label}`).toContain(o.label.split(",")[0].toLowerCase());
    }
  });

  it("can be chosen with every theme: the embedded family loads next to the theme's fonts", () => {
    for (const theme of THEMES) {
      for (const setting of FONT_SETTINGS) {
        for (const o of setting.options) {
          const loaded = requiredFonts(THEME_FONTS[theme], lookup({ "rs-theme": theme, [setting.key]: o.value }));
          expect(loaded, `${theme} ${setting.key} ${o.value}`).toEqual(Object.keys(FONT_CSS).filter((f) => f === o.font || THEME_FONTS[theme].includes(f)));
        }
      }
    }
  });
});
