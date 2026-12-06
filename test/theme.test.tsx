import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import extension from "../src/index";
import { APPEARANCE_DARK, CSS_CLASS_EVERFOREST_HARD, CSS_CLASS_EVERFOREST_SOFT, CSS_CLASS_GRUVBOX_HARD, CSS_CLASS_GRUVBOX_SOFT, SETTING_APPEARANCE, SETTING_EVERFOREST_CONTRAST, SETTING_GRUVBOX_CONTRAST, SETTING_GRUVBOX_STYLE, SETTING_MINIMAL_COLORFUL_HEADINGS, SETTING_MINIMAL_DARK_CONTRAST, SETTING_MINIMAL_DARK_SCHEME, SETTING_MINIMAL_LIGHT_CONTRAST, SETTING_MINIMAL_LIGHT_SCHEME, SETTING_OCTARINE_DARK_SCHEME, SETTING_OCTARINE_LIGHT_SCHEME, SETTING_THEME, STYLE_ELEMENT_ID, THEMES } from "../src/constants";
import type { ExtensionAPI } from "../src/types";
import { chooseSegment, chooseTheme, load, q, qa, setting } from "./helpers";

// Fixed paths: Vite rewrites `new URL()` with a template string into a glob import.
const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const blueprint = readFileSync(here("../src/themes/blueprint.css"), "utf8");
const catppuccin = readFileSync(here("../src/themes/catppuccin.css"), "utf8");
const everforest = readFileSync(here("../src/themes/everforest.css"), "utf8");
const solarized = readFileSync(here("../src/themes/solarized.css"), "utf8");
const minimal = readFileSync(here("../src/themes/minimal.css"), "utf8");
const bear = readFileSync(here("../src/themes/bear.css"), "utf8");
const octarine = readFileSync(here("../src/themes/octarine.css"), "utf8");
const kronberg = readFileSync(here("../src/themes/kronberg.css"), "utf8");
const claudette = readFileSync(here("../src/themes/claudette.css"), "utf8");
const gruvbox = readFileSync(here("../src/themes/gruvbox.css"), "utf8");
const quattro = readFileSync(here("../src/themes/quattro.css"), "utf8");

const styles = () => document.querySelectorAll(`#${STYLE_ELEMENT_ID}`);
const styleText = () => document.getElementById(STYLE_ELEMENT_ID)?.textContent;
const hasClass = (cls: string) => document.documentElement.classList.contains(cls);

let current: ReturnType<typeof load> | null = null;
afterEach(() => {
  current?.unmount();
  current = null;
  extension.onunload();
  document.body.innerHTML = "";
});

describe("theme selection", () => {
  it("injects Quattro, the default, without a contrast class when nothing is stored, and stores nothing", () => {
    current = load();
    expect(styleText()).toBe(quattro);
    expect(hasClass(CSS_CLASS_GRUVBOX_HARD) || hasClass(CSS_CLASS_GRUVBOX_SOFT)).toBe(false);
    expect(current.store.size).toBe(0);
  });

  it("applies a stored Gruvbox with hard contrast", () => {
    current = load({ [SETTING_THEME]: "Gruvbox", [SETTING_GRUVBOX_CONTRAST]: "hard" });
    expect(styleText()).toBe(gruvbox);
    expect(hasClass(CSS_CLASS_GRUVBOX_HARD)).toBe(true);
  });

  it("offers every theme, and the contrasts once Gruvbox is chosen", () => {
    current = load();
    expect(qa("option", setting(SETTING_THEME)).map((o) => o.textContent)).toEqual([...THEMES]);
    chooseTheme("Gruvbox");
    expect(qa("button", setting(SETTING_GRUVBOX_CONTRAST)).map((b) => b.textContent)).toEqual(["medium", "hard", "soft"]);
  });

  it("lists the themes in panel order, Catppuccin, Everforest and Solarized after Gruvbox", () => {
    expect([...THEMES]).toEqual(["Quattro", "Craft", "Things", "Blueprint", "Gruvbox", "Catppuccin", "Everforest", "Solarized", "Minimal", "Bear", "Octarine", "Kronberg", "Claudette"]);
  });

  it("switches to Catppuccin with exactly one theme stylesheet and no contrast class, whatever contrast is stored", () => {
    current = load({ [SETTING_THEME]: "Gruvbox", [SETTING_GRUVBOX_CONTRAST]: "hard" });
    expect(hasClass(CSS_CLASS_GRUVBOX_HARD)).toBe(true);
    chooseTheme("Catppuccin");
    expect(styles()).toHaveLength(1);
    expect(styleText()).toBe(catppuccin);
    expect(hasClass(CSS_CLASS_GRUVBOX_HARD) || hasClass(CSS_CLASS_GRUVBOX_SOFT)).toBe(false);
    expect(setting(SETTING_GRUVBOX_CONTRAST)).toBeNull();
  });

  it("applies a stored Everforest with soft contrast, from its own setting", () => {
    current = load({ [SETTING_THEME]: "Everforest", [SETTING_EVERFOREST_CONTRAST]: "soft", [SETTING_GRUVBOX_CONTRAST]: "hard" });
    expect(styleText()).toBe(everforest);
    expect(hasClass(CSS_CLASS_EVERFOREST_SOFT)).toBe(true);
    expect(hasClass(CSS_CLASS_GRUVBOX_HARD)).toBe(false);
  });

  it("keeps two contrast settings apart: Gruvbox soft, then Everforest hard", () => {
    current = load({ [SETTING_THEME]: "Gruvbox", [SETTING_GRUVBOX_CONTRAST]: "soft", [SETTING_EVERFOREST_CONTRAST]: "hard" });
    expect(hasClass(CSS_CLASS_GRUVBOX_SOFT)).toBe(true);
    chooseTheme("Everforest");
    expect(styles()).toHaveLength(1);
    expect(hasClass(CSS_CLASS_EVERFOREST_HARD)).toBe(true);
    expect(hasClass(CSS_CLASS_GRUVBOX_SOFT)).toBe(false);
    expect(setting(SETTING_GRUVBOX_CONTRAST)).toBeNull();
    expect(qa("button", setting(SETTING_EVERFOREST_CONTRAST)).map((b) => b.textContent)).toEqual(["medium", "hard", "soft"]);
    chooseSegment(SETTING_EVERFOREST_CONTRAST, "medium");
    expect(hasClass(CSS_CLASS_EVERFOREST_HARD) || hasClass(CSS_CLASS_EVERFOREST_SOFT)).toBe(false);
    expect(styleText()).toBe(everforest);
  });

  it("switches to Solarized with one theme stylesheet and no contrast class or control", () => {
    current = load({ [SETTING_THEME]: "Everforest", [SETTING_EVERFOREST_CONTRAST]: "soft" });
    chooseTheme("Solarized");
    expect(styles()).toHaveLength(1);
    expect(styleText()).toBe(solarized);
    expect(hasClass(CSS_CLASS_EVERFOREST_SOFT)).toBe(false);
    expect(setting(SETTING_EVERFOREST_CONTRAST)).toBeNull();
    expect(setting(SETTING_GRUVBOX_CONTRAST)).toBeNull();
  });

  it("applies Gruvbox's Obsidian style as a class on <html>, without the stored contrast", () => {
    current = load({ [SETTING_THEME]: "Gruvbox", [SETTING_GRUVBOX_STYLE]: "obsidian", [SETTING_GRUVBOX_CONTRAST]: "hard" });
    expect(styleText()).toBe(gruvbox);
    expect(hasClass("roamstudio-gruvbox-obsidian")).toBe(true);
    expect(hasClass(CSS_CLASS_GRUVBOX_HARD)).toBe(false);
    expect(current.store.get(SETTING_GRUVBOX_CONTRAST)).toBe("hard");
  });

  it("shows Gruvbox style with Gruvbox, hides the contrast under the Obsidian style, and switches both at once", () => {
    current = load({ [SETTING_GRUVBOX_CONTRAST]: "soft" });
    expect(setting(SETTING_GRUVBOX_STYLE)).toBeNull();
    chooseTheme("Gruvbox");
    expect(current.store.has(SETTING_GRUVBOX_STYLE)).toBe(false);
    expect(qa("button", setting(SETTING_GRUVBOX_STYLE)).map((b) => b.textContent)).toEqual(["Gruvbox", "Obsidian"]);
    expect(hasClass(CSS_CLASS_GRUVBOX_SOFT)).toBe(true);
    chooseSegment(SETTING_GRUVBOX_STYLE, "Obsidian");
    expect(hasClass("roamstudio-gruvbox-obsidian")).toBe(true);
    expect(hasClass(CSS_CLASS_GRUVBOX_SOFT)).toBe(false);
    expect(setting(SETTING_GRUVBOX_CONTRAST)).toBeNull();
    expect(styles()).toHaveLength(1);
    chooseSegment(SETTING_GRUVBOX_STYLE, "Gruvbox");
    expect(hasClass("roamstudio-gruvbox-obsidian")).toBe(false);
    expect(hasClass(CSS_CLASS_GRUVBOX_SOFT)).toBe(true);
    expect(setting(SETTING_GRUVBOX_CONTRAST)).not.toBeNull();
  });

  it("removes the Obsidian style on another theme and restores it when Gruvbox comes back", () => {
    current = load({ [SETTING_THEME]: "Gruvbox", [SETTING_GRUVBOX_STYLE]: "obsidian" });
    chooseTheme("Craft");
    expect(hasClass("roamstudio-gruvbox-obsidian")).toBe(false);
    expect(setting(SETTING_GRUVBOX_STYLE)).toBeNull();
    chooseTheme("Gruvbox");
    expect(hasClass("roamstudio-gruvbox-obsidian")).toBe(true);
  });

  it("switches to Minimal with one theme stylesheet and no contrast class", () => {
    current = load({ [SETTING_THEME]: "Everforest", [SETTING_EVERFOREST_CONTRAST]: "soft" });
    chooseTheme("Minimal");
    expect(styles()).toHaveLength(1);
    expect(styleText()).toBe(minimal);
    expect(hasClass(CSS_CLASS_EVERFOREST_SOFT)).toBe(false);
  });

  it("switches to Bear with one theme stylesheet, and loads only its fonts", () => {
    current = load({ [SETTING_THEME]: "Quattro" });
    chooseTheme("Bear");
    expect(styles()).toHaveLength(1);
    expect(styleText()).toBe(bear);
    const fonts = document.getElementById("roamstudio-fonts")?.textContent ?? "";
    expect(fonts).toContain('font-family: "Nunito Sans"');
    expect(fonts).toContain('font-family: "Roboto Mono"');
    expect(fonts).not.toContain("iA Writer");
  });

  it("leaves only Quattro's fonts after switching from Bear to Quattro", () => {
    current = load({ [SETTING_THEME]: "Bear" });
    chooseTheme("Quattro");
    const fonts = document.getElementById("roamstudio-fonts")?.textContent ?? "";
    expect(fonts).toContain("iA Writer Quattro S");
    expect(fonts).not.toContain("Nunito Sans");
    expect(fonts).not.toContain("Roboto Mono");
  });

  it("switches to Kronberg with one theme stylesheet, and loads only Hanken Grotesk and Roboto Mono", () => {
    current = load({ [SETTING_THEME]: "Quattro" });
    chooseTheme("Kronberg");
    expect(styles()).toHaveLength(1);
    expect(styleText()).toBe(kronberg);
    const fonts = document.getElementById("roamstudio-fonts")?.textContent ?? "";
    const families = [...fonts.matchAll(/font-family: "([^"]+)";/g)].map((m) => m[1]).filter((f, i, all) => all.indexOf(f) === i);
    expect(families).toEqual(["Roboto Mono", "Hanken Grotesk"]);
  });

  it("switches to Claudette with one theme stylesheet, and loads only Source Serif 4 and Inconsolata", () => {
    current = load({ [SETTING_THEME]: "Quattro" });
    chooseTheme("Claudette");
    expect(styles()).toHaveLength(1);
    expect(styleText()).toBe(claudette);
    const fonts = document.getElementById("roamstudio-fonts")?.textContent ?? "";
    const families = [...fonts.matchAll(/font-family: "([^"]+)";/g)].map((m) => m[1]).filter((f, i, all) => all.indexOf(f) === i);
    expect(families.sort()).toEqual(["Inconsolata", "Source Serif 4"]);
  });

  it("loads Bear's fonts after switching from Kronberg to Bear", () => {
    current = load({ [SETTING_THEME]: "Kronberg" });
    chooseTheme("Bear");
    expect(styleText()).toBe(bear);
    const fonts = document.getElementById("roamstudio-fonts")?.textContent ?? "";
    expect(fonts).toContain('font-family: "Nunito Sans"');
    expect(fonts).toContain('font-family: "Roboto Mono"');
  });

  it("applies Minimal's stored schemes, contrast levels and colorful headings as classes on <html>", () => {
    current = load({
      [SETTING_THEME]: "Minimal",
      [SETTING_MINIMAL_LIGHT_SCHEME]: "flexoki",
      [SETTING_MINIMAL_DARK_SCHEME]: "atom",
      [SETTING_MINIMAL_LIGHT_CONTRAST]: "white",
      [SETTING_MINIMAL_DARK_CONTRAST]: "black",
      [SETTING_MINIMAL_COLORFUL_HEADINGS]: true,
    });
    for (const cls of ["light-flexoki", "dark-atom", "light-white", "dark-black", "colorful-headings"]) expect(hasClass(`roamstudio-minimal-${cls}`)).toBe(true);
  });

  it("stores nothing for Minimal's options when Minimal is chosen, and sets no option class", () => {
    current = load();
    chooseTheme("Minimal");
    for (const key of [SETTING_MINIMAL_LIGHT_SCHEME, SETTING_MINIMAL_DARK_SCHEME, SETTING_MINIMAL_LIGHT_CONTRAST, SETTING_MINIMAL_DARK_CONTRAST, SETTING_MINIMAL_COLORFUL_HEADINGS]) expect(current.store.has(key)).toBe(false);
    expect([...document.documentElement.classList].filter((c) => c.startsWith("roamstudio-minimal-"))).toEqual([]);
  });

  it("shows Minimal's options only while Minimal is chosen, and applies a choice at once", () => {
    current = load();
    expect(setting(SETTING_MINIMAL_LIGHT_SCHEME)).toBeNull();
    chooseTheme("Minimal");
    expect(qa("option", setting(SETTING_MINIMAL_DARK_SCHEME)).map((o) => o.textContent)).toEqual(["Default", "macOS", "Flexoki", "Notion", "Atom", "Ayu"]);
    expect(qa("button", setting(SETTING_MINIMAL_DARK_CONTRAST)).map((b) => b.textContent)).toEqual(["Default", "Low contrast", "True black"]);
    chooseSegment(SETTING_MINIMAL_LIGHT_CONTRAST, "Low contrast");
    expect(hasClass("roamstudio-minimal-light-tonal")).toBe(true);
    expect(styleText()).toBe(minimal);
    chooseTheme("Everforest");
    expect(setting(SETTING_MINIMAL_LIGHT_CONTRAST)).toBeNull();
    expect(hasClass("roamstudio-minimal-light-tonal")).toBe(false);
  });

  it("removes Minimal's classes on another theme and on unload, and restores them when Minimal comes back", () => {
    current = load({ [SETTING_THEME]: "Minimal", [SETTING_MINIMAL_DARK_SCHEME]: "ayu", [SETTING_MINIMAL_DARK_CONTRAST]: "black" });
    chooseTheme("Quattro");
    expect(hasClass("roamstudio-minimal-dark-ayu") || hasClass("roamstudio-minimal-dark-black")).toBe(false);
    chooseTheme("Minimal");
    expect(hasClass("roamstudio-minimal-dark-ayu") && hasClass("roamstudio-minimal-dark-black")).toBe(true);
    current.unmount();
    current = null;
    extension.onunload();
    expect([...document.documentElement.classList].filter((c) => c.startsWith("roamstudio-minimal-"))).toEqual([]);
  });

  it("switches to Octarine with one theme stylesheet, its fonts, and no scheme class for its defaults", () => {
    current = load({ [SETTING_THEME]: "Bear" });
    chooseTheme("Octarine");
    expect(styles()).toHaveLength(1);
    expect(styleText()).toBe(octarine);
    const fonts = document.getElementById("roamstudio-fonts")?.textContent ?? "";
    expect(fonts).toContain('font-family: "Karla"');
    expect(fonts).toContain('font-family: "Roboto Mono"');
    expect(fonts).not.toContain("Nunito Sans");
    expect(current.store.has(SETTING_OCTARINE_LIGHT_SCHEME) || current.store.has(SETTING_OCTARINE_DARK_SCHEME)).toBe(false);
    expect([...document.documentElement.classList].filter((c) => c.startsWith("roamstudio-octarine-"))).toEqual([]);
  });

  it("shows Octarine's light and dark theme only while Octarine is chosen, with Octarine's names and order", () => {
    current = load();
    expect(setting(SETTING_OCTARINE_DARK_SCHEME)).toBeNull();
    chooseTheme("Octarine");
    const light = qa("option", setting(SETTING_OCTARINE_LIGHT_SCHEME)).map((o) => o.textContent);
    const dark = qa("option", setting(SETTING_OCTARINE_DARK_SCHEME)).map((o) => o.textContent);
    expect(light).toHaveLength(13);
    expect(dark).toHaveLength(23);
    expect(light.slice(0, 3)).toEqual(["Light", "Bright", "Rose"]);
    expect(dark.slice(0, 3)).toEqual(["Dark", "Dim", "True Dark"]);
    expect(dark).toContain("Dracula");
    chooseTheme("Quattro");
    expect(setting(SETTING_OCTARINE_LIGHT_SCHEME)).toBeNull();
  });

  it("applies Octarine's stored themes as classes on <html>, and removes them for another theme", () => {
    current = load({ [SETTING_THEME]: "Octarine", [SETTING_OCTARINE_LIGHT_SCHEME]: "rosepine-dawn", [SETTING_OCTARINE_DARK_SCHEME]: "dracula" });
    expect(hasClass("roamstudio-octarine-light-rosepine-dawn") && hasClass("roamstudio-octarine-dark-dracula")).toBe(true);
    chooseTheme("Quattro");
    expect([...document.documentElement.classList].filter((c) => c.startsWith("roamstudio-octarine-"))).toEqual([]);
    const fonts = document.getElementById("roamstudio-fonts")?.textContent ?? "";
    expect(fonts).not.toContain("Karla");
  });

  it("reads an unknown stored Octarine theme as the default, without writing", () => {
    current = load({ [SETTING_THEME]: "Octarine", [SETTING_OCTARINE_DARK_SCHEME]: "nord" });
    expect([...document.documentElement.classList].filter((c) => c.startsWith("roamstudio-octarine-"))).toEqual([]);
    expect((q("select", setting(SETTING_OCTARINE_DARK_SCHEME)) as HTMLSelectElement).value).toBe("default-dark");
    expect(current.store.get(SETTING_OCTARINE_DARK_SCHEME)).toBe("nord");
  });

  it("stores no contrast when Everforest is chosen", () => {
    current = load();
    chooseTheme("Everforest");
    expect(current.store.has(SETTING_EVERFOREST_CONTRAST)).toBe(false);
    expect(hasClass(CSS_CLASS_EVERFOREST_HARD) || hasClass(CSS_CLASS_EVERFOREST_SOFT)).toBe(false);
  });

  it("switches the theme in the single style element and keeps the appearance mode", () => {
    current = load({ [SETTING_APPEARANCE]: APPEARANCE_DARK });
    const element = document.getElementById(STYLE_ELEMENT_ID);
    chooseTheme("Gruvbox");
    expect(styles()).toHaveLength(1);
    expect(document.getElementById(STYLE_ELEMENT_ID)).toBe(element);
    expect(styleText()).toBe(gruvbox);
    expect(current.store.get(SETTING_THEME)).toBe("Gruvbox");
    expect(hasClass("bp3-dark")).toBe(true);
    chooseTheme("Blueprint");
    expect(styleText()).toBe(blueprint);
  });

  it("changes the contrast class without touching the stylesheet", () => {
    current = load({ [SETTING_THEME]: "Gruvbox" });
    chooseSegment(SETTING_GRUVBOX_CONTRAST, "soft");
    expect(hasClass(CSS_CLASS_GRUVBOX_SOFT)).toBe(true);
    expect(styleText()).toBe(gruvbox);
    chooseSegment(SETTING_GRUVBOX_CONTRAST, "hard");
    expect(hasClass(CSS_CLASS_GRUVBOX_SOFT)).toBe(false);
    expect(hasClass(CSS_CLASS_GRUVBOX_HARD)).toBe(true);
  });

  it("applies a contrast stored while another theme was active once Gruvbox is chosen", () => {
    current = load({ [SETTING_GRUVBOX_CONTRAST]: "soft" });
    expect(hasClass(CSS_CLASS_GRUVBOX_SOFT)).toBe(false);
    expect(styleText()).toBe(quattro);
    chooseTheme("Gruvbox");
    expect(hasClass(CSS_CLASS_GRUVBOX_SOFT)).toBe(true);
  });

  it("falls back to the default theme for an unknown stored theme", () => {
    current = load({ [SETTING_THEME]: "Nord" });
    expect(styleText()).toBe(quattro);
    expect(q<HTMLSelectElement>("select", setting(SETTING_THEME)).value).toBe("Quattro");
  });

  it("works without a settings panel", () => {
    const store = new Map<string, unknown>([[SETTING_THEME, "Gruvbox"]]);
    const extensionAPI: ExtensionAPI = { settings: { get: (key) => store.get(key) ?? null, set: (key, value) => void store.set(key, value) } };
    extension.onload({ extensionAPI });
    expect(styleText()).toBe(gruvbox);
  });

  it("onunload removes the style element and every contrast class", () => {
    current = load({ [SETTING_THEME]: "Everforest", [SETTING_EVERFOREST_CONTRAST]: "hard" });
    expect(hasClass(CSS_CLASS_EVERFOREST_HARD)).toBe(true);
    current.unmount();
    current = null;
    extension.onunload();
    expect(hasClass(CSS_CLASS_EVERFOREST_HARD)).toBe(false);
    current = load({ [SETTING_THEME]: "Gruvbox", [SETTING_GRUVBOX_CONTRAST]: "soft" });
    current.unmount();
    current = null;
    extension.onunload();
    expect(styles()).toHaveLength(0);
    expect(hasClass(CSS_CLASS_GRUVBOX_SOFT) || hasClass(CSS_CLASS_GRUVBOX_HARD)).toBe(false);
  });
});
