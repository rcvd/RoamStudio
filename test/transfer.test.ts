import { describe, expect, it } from "vitest";
import { SETTING_OPEN_GROUPS } from "../src/constants";
import { SETTINGS } from "../src/settings/schema";
import { SettingsStore } from "../src/settings/store";
import {
  CURRENT_VERSION,
  FORMAT,
  MAX_INPUT_LENGTH,
  applyImport,
  exportDocument,
  exportFileName,
  importPlan,
  readDocument,
  serialize,
} from "../src/settings/transfer";
import type { ExtensionAPI } from "../src/types";

/** An extension API over a map; `lag` keeps set() values queued until flushed, like Roam's async store. */
function stub(stored: Record<string, unknown> = {}, { lag = false } = {}) {
  const map = new Map<string, unknown>(Object.entries(stored));
  const queued: [string, unknown][] = [];
  const api: ExtensionAPI = {
    settings: {
      get: (key) => map.get(key) ?? null,
      set: (key, value) => {
        if (lag) queued.push([key, value]);
        else if (value === null) map.delete(key);
        else map.set(key, value);
      },
    },
  };
  const flush = () => queued.splice(0).forEach(([k, v]) => (v === null ? map.delete(k) : map.set(k, v)));
  return { api, map, flush };
}

const storeOf = (values: Record<string, unknown>, opts = {}) => {
  const s = stub(values, opts);
  return { ...s, store: new SettingsStore(s.api) };
};

/** The error of a rejected document, or "" when it was accepted. */
const errorOf = (text: string) => {
  const result = readDocument(text);
  return "error" in result ? result.error : "";
};

const read = (text: string) => {
  const result = readDocument(text);
  if ("error" in result) throw new Error(result.error);
  return result;
};

describe("Feather icon theme", () => {
  it("round-trips a line width", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-line-width": "50rem" } }));
    expect(result.settings).toEqual({ "rs-line-width": "50rem" });
    const { store } = storeOf({ "rs-line-width": "50rem" });
    expect(exportDocument(store.lookup).settings).toEqual({ "rs-line-width": "50rem" });
  });

  it("round-trips Everforest with its own contrast", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-theme": "Everforest", "rs-everforest-contrast": "hard" } }));
    expect(result.settings).toEqual({ "rs-theme": "Everforest", "rs-everforest-contrast": "hard" });
    const { store } = storeOf({ "rs-theme": "Everforest", "rs-everforest-contrast": "hard" });
    expect(exportDocument(store.lookup).settings).toEqual({ "rs-theme": "Everforest", "rs-everforest-contrast": "hard" });
  });

  it("imports Solarized as a theme", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-theme": "Solarized" } }));
    expect(result.settings).toEqual({ "rs-theme": "Solarized" });
  });

  it("imports Minimal with a line width", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-theme": "Minimal", "rs-line-width": "50rem" } }));
    expect(result.settings).toEqual({ "rs-theme": "Minimal", "rs-line-width": "50rem" });
  });

  it("imports and exports Gruvbox's style, and skips an unknown style", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-theme": "Gruvbox", "rs-gruvbox-style": "obsidian" } }));
    expect(result.settings).toEqual({ "rs-theme": "Gruvbox", "rs-gruvbox-style": "obsidian" });
    expect(read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-gruvbox-style": "vim" } })).skipped.map((s) => s.key)).toEqual(["rs-gruvbox-style"]);
    const { store } = storeOf({ "rs-theme": "Gruvbox", "rs-gruvbox-style": "obsidian" });
    expect(exportDocument(store.lookup).settings).toEqual({ "rs-theme": "Gruvbox", "rs-gruvbox-style": "obsidian" });
  });

  it("imports Minimal's scheme and contrast, and skips an unknown scheme", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-theme": "Minimal", "rs-minimal-light-scheme": "flexoki", "rs-minimal-dark-contrast": "black", "rs-minimal-dark-scheme": "dracula" } }));
    expect(result.settings).toEqual({ "rs-theme": "Minimal", "rs-minimal-light-scheme": "flexoki", "rs-minimal-dark-contrast": "black" });
    expect(result.skipped.map((s) => s.key)).toEqual(["rs-minimal-dark-scheme"]);
    const { store } = storeOf({ "rs-theme": "Minimal", "rs-minimal-colorful-headings": true });
    expect(exportDocument(store.lookup).settings).toEqual({ "rs-theme": "Minimal", "rs-minimal-colorful-headings": true });
  });

  it("round-trips Octarine with a dark theme, and skips an unknown one", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-theme": "Octarine", "rs-octarine-dark-scheme": "dracula", "rs-octarine-light-scheme": "paper" } }));
    expect(result.settings).toEqual({ "rs-theme": "Octarine", "rs-octarine-dark-scheme": "dracula" });
    expect(result.skipped.map((s) => s.key)).toEqual(["rs-octarine-light-scheme"]);
    const { store } = storeOf({ "rs-theme": "Octarine", "rs-octarine-dark-scheme": "dracula" });
    expect(exportDocument(store.lookup).settings).toEqual({ "rs-theme": "Octarine", "rs-octarine-dark-scheme": "dracula" });
  });

  it("round-trips Bear as a theme", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-theme": "Bear" } }));
    expect(result.settings).toEqual({ "rs-theme": "Bear" });
    const { store } = storeOf({ "rs-theme": "Bear" });
    expect(exportDocument(store.lookup).settings).toEqual({ "rs-theme": "Bear" });
  });

  it("round-trips Kronberg as a theme", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-theme": "Kronberg" } }));
    expect(result.settings).toEqual({ "rs-theme": "Kronberg" });
    const { store } = storeOf({ "rs-theme": "Kronberg" });
    expect(exportDocument(store.lookup).settings).toEqual({ "rs-theme": "Kronberg" });
  });

  it("round-trips Claudette with serif page text", () => {
    const settings = { "rs-theme": "Claudette", "rs-font-main": "anthropic-serif" };
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings }));
    expect(result.settings).toEqual(settings);
    const { store } = storeOf(settings);
    expect(exportDocument(store.lookup).settings).toEqual(settings);
  });

  it("round-trips fonts of other themes, and skips a text font as code font", () => {
    const settings = { "rs-theme": "Kronberg", "rs-font-main": "karla", "rs-font-heading": "nunito-sans", "rs-font-code": "sf-mono" };
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings }));
    expect(result.settings).toEqual(settings);
    expect(result.skipped).toEqual([]);
    const { store } = storeOf(settings);
    expect(exportDocument(store.lookup).settings).toEqual(settings);
    const mixed = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-font-main": "inter", "rs-font-code": "karla", "rs-font-heading": "fira-code" } }));
    expect(mixed.settings).toEqual({ "rs-font-main": "inter" });
    expect(mixed.skipped.map((s) => s.key)).toEqual(["rs-font-code", "rs-font-heading"]);
  });

  it("imports Catppuccin as a theme", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-theme": "Catppuccin" } }));
    expect(result.settings).toEqual({ "rs-theme": "Catppuccin" });
  });

  it("exports nothing for Octarine's default icon theme, and a stored icon theme even where it matches the default", () => {
    expect(exportDocument(storeOf({ "rs-theme": "Octarine" }).store.lookup).settings).toEqual({ "rs-theme": "Octarine" });
    expect(exportDocument(storeOf({ "rs-theme": "Octarine", "rs-icon-theme": "blueprint" }).store.lookup).settings).toEqual({ "rs-theme": "Octarine", "rs-icon-theme": "blueprint" });
    expect(exportDocument(storeOf({ "rs-theme": "Octarine", "rs-icon-theme": "lucide" }).store.lookup).settings).toEqual({ "rs-theme": "Octarine", "rs-icon-theme": "lucide" });
  });

  it("imports and exports a stored Feather choice as Lucide", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-icon-theme": "feather" } }));
    expect(result.settings).toEqual({ "rs-icon-theme": "lucide" });
    expect(result.skipped).toEqual([]);
    const { store } = storeOf({ "rs-icon-theme": "feather" });
    expect(exportDocument(store.lookup).settings).toEqual({ "rs-icon-theme": "lucide" });
  });
});

describe("export", () => {
  it("holds exactly the customized settings, in panel order", () => {
    const { store } = storeOf({ "rs-page-link-color": "rose-600", "rs-theme": "Craft", [SETTING_OPEN_GROUPS]: '["tags"]' });
    expect(exportDocument(store.lookup)).toEqual({ format: FORMAT, version: CURRENT_VERSION, settings: { "rs-theme": "Craft", "rs-page-link-color": "rose-600" } });
    expect(Object.keys(exportDocument(store.lookup).settings)).toEqual(["rs-theme", "rs-page-link-color"]);
  });

  it("is a valid, empty export when nothing is customized", () => {
    const { store } = storeOf({ "rs-appearance": "Auto", "rs-module-done": false });
    const doc = exportDocument(store.lookup);
    expect(doc.settings).toEqual({});
    expect(read(serialize(doc)).settings).toEqual({});
  });

  it("writes switches as booleans and never the panel's own state", () => {
    const { store } = storeOf({ "rs-module-done": "true", [SETTING_OPEN_GROUPS]: '["tags"]' });
    const text = serialize(exportDocument(store.lookup));
    expect((JSON.parse(text) as { settings: unknown }).settings).toEqual({ "rs-module-done": true });
    expect(text).not.toContain(SETTING_OPEN_GROUPS);
  });

  it("has the documented shape", () => {
    const { store } = storeOf({ "rs-theme": "Things", "rs-appearance": "Dark" });
    expect(JSON.parse(serialize(exportDocument(store.lookup)))).toEqual({ format: "roam-studio-settings", version: 1, settings: { "rs-theme": "Things", "rs-appearance": "Dark" } });
  });

  it("names the file with the local date", () => {
    expect(exportFileName(new Date(2026, 10, 23, 23, 30))).toBe("roam-studio-settings-2026-11-23.json");
  });
});

describe("reading a document", () => {
  it.each([
    ["not JSON", "hello"],
    ["a JSON list", "[]"],
    ["no format", JSON.stringify({ version: 1, settings: {} })],
    ["a previous Roam Studio settings object", JSON.stringify({ "css-theme": "Craft", "css-page-link-color": "rose" })],
    ["a non-integer version", JSON.stringify({ format: FORMAT, version: 1.5, settings: {} })],
    ["settings that are not an object", JSON.stringify({ format: FORMAT, version: 1, settings: [] })],
  ])("rejects %s", (_, text) => {
    expect(errorOf(text)).toContain("not a Roam Studio settings export");
  });

  it("rejects an export of a newer version", () => {
    expect(errorOf(JSON.stringify({ format: FORMAT, version: CURRENT_VERSION + 1, settings: {} }))).toContain("newer version");
  });

  it("rejects oversized input before parsing it", () => {
    expect(errorOf(" ".repeat(MAX_INPUT_LENGTH + 1))).toContain("too large");
  });

  it("skips unknown keys and invalid values and keeps the rest", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-theme": "Things", "rs-tag-radius": "banana", "rs-unknown": 1 } }));
    expect(result.settings).toEqual({ "rs-theme": "Things" });
    expect(result.skipped.map((s) => s.key)).toEqual(["rs-tag-radius", "rs-unknown"]);
  });

  it("skips a switch stored as text and a css-* key inside an export", () => {
    const result = read(JSON.stringify({ format: FORMAT, version: 1, settings: { "rs-module-done": "true", "css-theme": "Craft", "rs-module-masonry": true } }));
    expect(result.settings).toEqual({ "rs-module-masonry": true });
    expect(result.skipped.map((s) => s.key)).toEqual(["rs-module-done", "css-theme"]);
  });
});

describe("importing", () => {
  it("summarizes how many settings change and how many go back to their default", () => {
    const { store } = storeOf({ "rs-tag-radius": "heavy", "rs-font-size": "l", "rs-module-done": true });
    const plan = importPlan({ "rs-theme": "Things", "rs-appearance": "Dark" }, store);
    expect(plan.changed).toHaveLength(2);
    expect(plan.reset).toHaveLength(3);
  });

  it("applies theme and appearance first", () => {
    const { store } = storeOf({});
    const plan = importPlan({ "rs-page-link-color": "rose-600", "rs-appearance": "Dark", "rs-theme": "Gruvbox" }, store);
    expect(plan.set.map(([k]) => k)).toEqual(["rs-theme", "rs-appearance", "rs-page-link-color"]);
  });

  it("leaves nothing stored after an empty import, apart from the panel's own state", () => {
    const { store, map } = storeOf({ "rs-tag-radius": "heavy", "rs-appearance": "Auto", [SETTING_OPEN_GROUPS]: '["tags"]' });
    applyImport(importPlan({}, store), store);
    expect([...map.keys()]).toEqual([SETTING_OPEN_GROUPS]);
    for (const s of SETTINGS) expect(store.raw(s.key)).toBeNull();
  });

  it("round-trips: an export right after an import equals the imported document, also while Roam stores asynchronously", () => {
    const { store: a } = storeOf({ "rs-theme": "Craft", "rs-page-link-color": "rose-600", "rs-module-done": true });
    const text = serialize(exportDocument(a.lookup));
    const b = storeOf({ "rs-tag-radius": "heavy", "rs-theme": "Things", [SETTING_OPEN_GROUPS]: '["dates"]' }, { lag: true });
    applyImport(importPlan(read(text).settings, b.store), b.store);
    expect(serialize(exportDocument(b.store.lookup))).toBe(text);
    b.flush();
    expect(serialize(exportDocument(b.store.lookup))).toBe(text);
    expect(b.map.get(SETTING_OPEN_GROUPS)).toBe('["dates"]');
  });

  it("notifies the store's listeners for every key it writes", () => {
    const { store } = storeOf({ "rs-tag-radius": "heavy" });
    const keys: string[] = [];
    store.subscribe((k) => keys.push(k));
    applyImport(importPlan({ "rs-theme": "Things" }, store), store);
    expect(keys).toEqual(["rs-theme", "rs-tag-radius"]);
  });
});
