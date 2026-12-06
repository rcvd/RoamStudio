import { act } from "react-dom/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import extension from "../src/index";
import { previewFonts } from "../src/components/fonts";
import { CSS_CLASS_ICON } from "../src/constants";
import { contrastWarnings } from "../src/panel/color";
import { probedTokens } from "../src/panel/probe";
import * as colorValue from "../src/settings/color-value";
import { CODE_FONTS, TEXT_FONTS } from "../src/settings/schema";
import { change, chooseTheme, click, group, header, load, q, qa, setting, settingsCss } from "./helpers";

let current: ReturnType<typeof load> | null = null;
beforeEach(() => {
  current = null;
});
afterEach(() => {
  current?.unmount();
  extension.onunload();
  document.body.innerHTML = "";
  document.head.innerHTML = "";
  vi.restoreAllMocks();
});

/** The element that holds an element's text: the innermost one. */
const textElement = (el: HTMLElement): HTMLElement => {
  let node = el;
  while (node.firstElementChild) node = node.firstElementChild as HTMLElement;
  return node;
};

/** A font stack as the DOM serializes it. */
const serialized = (fontFamily: string): string => {
  const probe = document.createElement("span");
  probe.style.fontFamily = fontFamily;
  return probe.style.fontFamily;
};

/** The families of every @font-face rule on the page, whichever stylesheet declares them; one that is declared twice is listed twice. */
const declaredFonts = (): string[] => {
  const families: string[] = [];
  for (const style of document.querySelectorAll("style")) {
    const own = new Set([...(style.textContent ?? "").matchAll(/@font-face\s*\{[^}]*?font-family: "([^"]+)";/g)].map((m) => m[1]));
    families.push(...own);
  }
  return families.sort();
};

describe("settings panel", () => {
  it("is one reactComponent row in a tab titled Roam Studio", () => {
    current = load();
    expect(current.panel).toHaveLength(1);
    expect(current.panel[0].action.type).toBe("reactComponent");
  });

  it("lists the groups in order, with Theme & Appearance open and every other group closed", () => {
    current = load();
    expect(qa(".roamstudio-group__toggle").map((b) => b.textContent)).toEqual([
      "Theme & Appearance", "Typography", "Headings", "Code", "Links", "Tags", "Dates", "Sidebars & Top Bar", "Blocks & Content", "Mobile", "Performance",
    ]);
    expect(qa(".roamstudio-group__toggle").map((b) => b.getAttribute("aria-expanded"))).toEqual(["true", ...Array(10).fill("false")]);
    expect(qa(".roamstudio-group__body")).toHaveLength(1);
  });

  it("opens and closes a group from its header, a focusable button", () => {
    current = load();
    expect(header("links").tagName).toBe("BUTTON");
    click(header("links"));
    expect(q(".roamstudio-group__body", group("links"))).not.toBeNull();
    expect(qa(".roamstudio-section__title", group("links")).map((h) => h.textContent)).toEqual(["Page links", "External links", "Reference links", "Block references", "Hover"]);
    click(header("links"));
    expect(q(".roamstudio-group__body", group("links"))).toBeNull();
  });

  it("remembers the open groups when the panel is opened again", () => {
    current = load();
    click(header("tags"));
    click(header("dates"));
    click(header("theme"));
    current.unmount();
    current.render();
    expect(qa(".roamstudio-group--open").map((g) => g.dataset.group)).toEqual(["tags", "dates"]);
    expect(JSON.parse(current.store.get("rs-panel-open-groups") as string)).toEqual(["tags", "dates"]);
  });

  it("counts the customized settings of a group, also while it is closed", () => {
    current = load({ "rs-page-link-color": "rose-600", "rs-external-link-weight": "bold" });
    expect(q(".roamstudio-group__count", group("links")).textContent).toBe("2");
    expect(group("tags").querySelector(".roamstudio-group__count")).toBeNull();
  });

  it("resets a group: theme defaults, stored values cleared, applied at once", () => {
    current = load({ "rs-tag-color": "rose-600", "rs-tag-padding": "large", "rs-tag-radius": "heavy", "rs-page-link-color": "rose-600" });
    expect(settingsCss()).toContain("--rs-tag-radius");
    click(q(".roamstudio-group__reset", group("tags")));
    for (const key of ["rs-tag-color", "rs-tag-padding", "rs-tag-radius"]) expect(current.store.has(key)).toBe(false);
    expect(settingsCss()).not.toContain("--rs-tag");
    expect(settingsCss()).toContain("--rs-page-link-color");
    click(header("tags"));
    expect(q<HTMLSelectElement>("select", setting("rs-tag-padding")).value).toBe("");
    expect(q("option[value='']", setting("rs-tag-padding")).textContent).toBe("Theme default");
  });

  it("shows the Gruvbox contrast only while Gruvbox is selected, without remounting", () => {
    current = load();
    expect(document.querySelector('[data-setting="rs-gruvbox-contrast"]')).toBeNull();
    change(q<HTMLSelectElement>("select", setting("rs-theme")), "Gruvbox");
    expect(setting("rs-gruvbox-contrast")).not.toBeNull();
    change(q<HTMLSelectElement>("select", setting("rs-theme")), "Blueprint");
    expect(document.querySelector('[data-setting="rs-gruvbox-contrast"]')).toBeNull();
  });

  it("switches Phosphor's weight with the theme, without a reload", () => {
    current = load({ "rs-icon-theme": "phosphor", "rs-theme": "Quattro" });
    const sheets = () => [...document.querySelectorAll('style[id^="roamstudio-module-icons-"]')].map((e) => e.id);
    expect(sheets()).toEqual(["roamstudio-module-icons-phosphor-light"]);
    change(q<HTMLSelectElement>("select", setting("rs-theme")), "Gruvbox");
    expect(sheets()).toEqual(["roamstudio-module-icons-phosphor-regular"]);
  });

  it("shows Octarine's Lucide as the icon theme's default, and keeps a stored choice through theme switches", () => {
    current = load({ "rs-theme": "Octarine" });
    const sheets = () => [...document.querySelectorAll('style[id^="roamstudio-module-icons-"]')].map((e) => e.id);
    const icons = () => q<HTMLSelectElement>("select", setting("rs-icon-theme"));
    expect(sheets()).toEqual(["roamstudio-module-icons-lucide"]);
    expect(icons().value).toBe("");
    expect(icons().selectedOptions[0].textContent).toBe("Theme default: Lucide");
    expect(current.store.has("rs-icon-theme")).toBe(false);
    change(icons(), "blueprint");
    expect(current.store.get("rs-icon-theme")).toBe("blueprint");
    expect(sheets()).toEqual([]);
    change(q<HTMLSelectElement>("select", setting("rs-theme")), "Quattro");
    change(q<HTMLSelectElement>("select", setting("rs-theme")), "Octarine");
    expect(sheets()).toEqual([]);
    change(icons(), "");
    expect(current.store.has("rs-icon-theme")).toBe(false);
    expect(sheets()).toEqual(["roamstudio-module-icons-lucide"]);
    change(q<HTMLSelectElement>("select", setting("rs-theme")), "Quattro");
    expect(sheets()).toEqual([]);
    expect(icons().selectedOptions[0].textContent).toBe("Theme default: BlueprintJS (Roam's icons)");
  });

  it("shows Kronberg's Phosphor as the icon theme's default, and a stored choice wins", () => {
    current = load({ "rs-theme": "Kronberg" });
    const sheets = () => [...document.querySelectorAll('style[id^="roamstudio-module-icons-"]')].map((e) => e.id);
    const icons = () => q<HTMLSelectElement>("select", setting("rs-icon-theme"));
    expect(sheets()).toEqual(["roamstudio-module-icons-phosphor-regular"]);
    expect(icons().selectedOptions[0].textContent).toBe("Theme default: Phosphor");
    expect(current.store.has("rs-icon-theme")).toBe(false);
    change(q<HTMLSelectElement>("select", setting("rs-theme")), "Blueprint");
    expect(sheets()).toEqual([]);
    change(q<HTMLSelectElement>("select", setting("rs-theme")), "Kronberg");
    expect(sheets()).toEqual(["roamstudio-module-icons-phosphor-regular"]);
    change(icons(), "blueprint");
    expect(sheets()).toEqual([]);
    expect(current.store.get("rs-icon-theme")).toBe("blueprint");
  });

  it("hides a link's underline color while its underline style is none", () => {
    current = load();
    click(header("links"));
    expect(setting("rs-external-link-underline-color")).not.toBeNull();
    change(q<HTMLSelectElement>("select", setting("rs-external-link-underline")), "none");
    expect(document.querySelector('[data-setting="rs-external-link-underline-color"]')).toBeNull();
  });

  it("keeps a custom link color through a theme switch, while defaults follow the theme", () => {
    current = load({ "rs-page-link-color": "violet-600" });
    const before = settingsCss();
    chooseTheme("Gruvbox");
    expect(document.getElementById("roamstudio-theme")?.textContent).toContain("--gruvbox-bg-dark");
    expect(settingsCss()).toBe(before);
    expect(settingsCss()).not.toContain("--rs-tag");
  });

  it("applies a change at once", () => {
    current = load();
    click(header("typography"));
    change(q<HTMLSelectElement>("select", setting("rs-font-size")), "l");
    expect(settingsCss()).toContain("--rs-font-size: 16px;");
    expect(current.store.get("rs-font-size")).toBe("l");
  });

  it("previews each font in its own font, also where a rule sets the font of every div", () => {
    current = load();
    // Roam's site.css and the theme's stylesheet set the UI font on every div, which stops inheritance.
    document.head.insertAdjacentHTML("beforeend", "<style>div { font-family: Inter, sans-serif; }</style>");
    click(header("typography"));
    click(q(".roamstudio-font-button", setting("rs-font-main")));
    const items = qa(".roamstudio-font-menu [role=menuitem]");
    expect(items.map((i) => i.textContent)).toEqual(["Theme default", ...TEXT_FONTS.map((o) => o.label)]);
    expect(getComputedStyle(textElement(items[0])).fontFamily).toBe("Inter, sans-serif");
    for (const option of TEXT_FONTS) {
      // The element that holds the text carries the font itself, as an inline style.
      const text = textElement(items.find((i) => i.textContent === option.label)!);
      expect(text.style.fontFamily, option.label).toBe(serialized(option.css!));
      expect(getComputedStyle(text).fontFamily, option.label).toBe(serialized(option.css!));
    }
    click(items.find((i) => i.textContent === "Lato")!);
    expect(settingsCss()).toContain("--rs-font-main: Lato, sans-serif;");
    expect(document.getElementById("roamstudio-fonts")?.textContent).toContain('font-family: "Lato"');
  });

  it("loads the embedded fonts a font menu shows while it is open, and removes them when it closes", () => {
    // Kronberg's own embedded fonts are Hanken Grotesk and Roboto Mono.
    current = load({ "rs-theme": "Kronberg", "rs-font-heading": "lato" });
    const page = document.getElementById("roamstudio-fonts")!.textContent;
    expect(declaredFonts()).toEqual(["Hanken Grotesk", "Lato", "Roboto Mono"]);
    click(header("typography"));
    click(header("code"));
    expect(declaredFonts()).toEqual(["Hanken Grotesk", "Lato", "Roboto Mono"]);

    // Open: the menu's other embedded families, each once, in a stylesheet inside the menu's popover.
    click(q(".roamstudio-font-button", setting("rs-font-main")));
    const textFonts = [...new Set(TEXT_FONTS.flatMap((o) => o.font ?? []))];
    expect(textFonts.length).toBeGreaterThan(2);
    expect(declaredFonts()).toEqual([...new Set([...textFonts, "Roboto Mono"])].sort());
    const preview = q(".bp3-popover style.roamstudio-fonts-preview").textContent!;
    expect(preview).not.toContain('font-family: "Lato"');
    expect(preview).not.toContain('font-family: "Hanken Grotesk"');
    expect(preview).not.toContain('font-family: "Roboto Mono"');
    // One face per family the page does not hold (it holds Lato and Hanken Grotesk), the regular upright one: all a name in the menu needs.
    expect(preview.match(/@font-face/g)).toHaveLength(textFonts.length - 2);
    expect(preview).not.toMatch(/font-weight: (?!400;)|font-style: italic/);
    expect(document.getElementById("roamstudio-fonts")!.textContent).toBe(page);

    // Closed without a choice: only what the theme and the settings use.
    click(q(".roamstudio-font-button", setting("rs-font-main")));
    expect(document.querySelector(".roamstudio-fonts-preview")).toBeNull();
    expect(declaredFonts()).toEqual(["Hanken Grotesk", "Lato", "Roboto Mono"]);

    // The code menu loads the code fonts, and a choice leaves only the chosen one.
    click(q(".roamstudio-font-button", setting("rs-font-code")));
    expect(declaredFonts()).toEqual([...new Set([...CODE_FONTS.flatMap((o) => o.font ?? []), "Hanken Grotesk", "Lato", "Roboto Mono"])].sort());
    click(qa(".roamstudio-font-menu [role=menuitem]").find((i) => i.textContent === "Inconsolata")!);
    expect(document.querySelector(".roamstudio-fonts-preview")).toBeNull();
    expect(declaredFonts()).toEqual(["Hanken Grotesk", "Inconsolata", "Lato", "Roboto Mono"]);
  });

  it("adds no stylesheet for a font menu whose fonts the page holds already", () => {
    current = load({ "rs-theme": "Blueprint", "rs-font-main": "inter" });
    click(header("typography"));
    click(q(".roamstudio-font-button", setting("rs-font-main")));
    expect(document.querySelector(".roamstudio-fonts-preview")).not.toBeNull();
    current.unmount();
    expect(document.querySelector(".roamstudio-fonts-preview")).toBeNull();
    expect(previewFonts(TEXT_FONTS, TEXT_FONTS.flatMap((o) => o.font ?? []))).toEqual([]);
    expect(previewFonts([{ value: "system", label: "System font stack", css: "sans-serif" }], [])).toEqual([]);
    current.render();
  });

  it("offers another theme's fonts in the font menus, and loads the one chosen", () => {
    current = load({ "rs-theme": "Kronberg" });
    click(header("typography"));
    expect(q(".roamstudio-setting__description", setting("rs-font-main")).textContent).toContain("come from your device");
    click(q(".roamstudio-font-button", setting("rs-font-main")));
    const text = qa(".roamstudio-font-menu [role=menuitem]");
    expect(text.map((i) => i.textContent)).toEqual(["Theme default", "Anthropic Sans, Inter", "Anthropic Serif, Source Serif 4", "Avenir Next, Nunito Sans", "Hanken Grotesk", "iA Writer Quattro S", "Ibarra Real Nova", "Inter", "Karla", "Lato", "Nunito Sans", "Source Serif 4", "System font stack"]);
    click(text.find((i) => i.textContent === "Karla")!);
    expect(settingsCss()).toContain("--rs-font-main: Karla, sans-serif;");
    expect(q(".roamstudio-font-button", setting("rs-font-main")).textContent).toBe("Karla");
    click(header("code"));
    click(q(".roamstudio-font-button", setting("rs-font-code")));
    const code = qa(".roamstudio-font-menu [role=menuitem]");
    expect(code.map((i) => i.textContent)).toEqual(["Theme default", "Fira Code", "iA Writer Mono S", "Inconsolata", "Roboto Mono", "SF Mono, Monaco, Inconsolata", "System monospace stack"]);
    expect(textElement(code.find((i) => i.textContent === "Fira Code")!).style.fontFamily).toContain("Fira Code");
    click(code.find((i) => i.textContent === "SF Mono, Monaco, Inconsolata")!);
    expect(settingsCss()).toContain('--rs-font-code: "SF Mono", "Monaco", "Inconsolata"');
    // Kronberg's own Hanken Grotesk and Roboto Mono, Octarine's Karla and the SF Mono choice's Inconsolata, and nothing else.
    const fonts = document.getElementById("roamstudio-fonts")?.textContent ?? "";
    expect([...fonts.matchAll(/font-family: "([^"]+)";/g)].map((m) => m[1]).filter((f, i, all) => all.indexOf(f) === i)).toEqual(["Inconsolata", "Roboto Mono", "Karla", "Hanken Grotesk"]);
  });

  it("switches modules from their group", () => {
    current = load();
    click(header("sidebars"));
    act(() => q<HTMLInputElement>("input[type=checkbox]", setting("rs-module-masonry")).click());
    expect(document.getElementById("roamstudio-module-masonry")).not.toBeNull();
  });

  it("keeps the panel and the top-bar toggle in sync", () => {
    current = load();
    click(qa("button", setting("rs-appearance")).find((b) => b.textContent === "Light")!);
    expect(document.documentElement.classList.contains("bp3-light")).toBe(true);
    expect(q(`.${CSS_CLASS_ICON}`).classList.contains("bp3-icon-flash")).toBe(true);
    click(q(`.${CSS_CLASS_ICON}`).parentElement!); // Light → Auto
    click(q(`.${CSS_CLASS_ICON}`).parentElement!); // Auto → Dark
    const active = qa("button", setting("rs-appearance")).filter((b) => b.classList.contains("bp3-active"));
    expect(active.map((b) => b.textContent)).toEqual(["Dark"]);
  });

  it("widens its Depot row and leaves Roam's markup as it was on unmount", () => {
    document.body.innerHTML = "";
    current = load();
    // Rebuild Depot's row structure around the panel, as Roam renders it.
    current.unmount();
    current.host.outerHTML = '<section class="rm-settings-panel__section flex-h-box"><div><h4></h4><span class="rm-settings-panel__description"></span></div><div id="depot"></div></section>';
    current.render();
    const row = q("section.rm-settings-panel__section");
    expect(row.classList.contains("roamstudio-panel-row")).toBe(true);
    expect(row.children[0].classList.contains("roamstudio-panel-label")).toBe(true);
    expect(row.children[1].classList.contains("roamstudio-panel-host")).toBe(true);
    current.unmount();
    expect(q("section.rm-settings-panel__section").className).toBe("rm-settings-panel__section flex-h-box");
    current.render();
  });
});

describe("color picker", () => {
  const swatches = () => qa(".roamstudio-color-popover .roamstudio-swatch");
  const openPicker = (key: string) => click(q(".roamstudio-color__button", setting(key)));

  it("offers Theme default, Theme accent and every family at seven shades", () => {
    current = load();
    click(header("links"));
    openPicker("rs-page-link-color");
    expect(qa(".roamstudio-swatches__name").map((n) => n.textContent)).toEqual(["Theme default", "Theme accent"]);
    expect(qa(".roamstudio-swatches__family")).toHaveLength(18);
    expect(swatches()).toHaveLength(2 + 18 * 7);
    expect(swatches()[2].getAttribute("aria-label")).toBe("rose 100 (Dark: rose 900)");
  });

  it("previews a hovered swatch on the samples and restores them on Escape, storing nothing", () => {
    current = load();
    click(header("links"));
    openPicker("rs-page-link-color");
    const violet = swatches().find((s) => s.getAttribute("aria-label")?.startsWith("violet 600"))!;
    act(() => violet.dispatchEvent(new MouseEvent("mouseover", { bubbles: true })));
    const samples = qa(".roamstudio-sample");
    expect(samples).toHaveLength(2);
    for (const s of samples) expect(s.style.getPropertyValue("--rs-page-link-color")).toBe("light-dark(#7c3aed, #a78bfa)");
    act(() => violet.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    for (const s of samples) expect(s.style.getPropertyValue("--rs-page-link-color")).toBe("");
    expect(current.store.has("rs-page-link-color")).toBe(false);
  });

  it("stores and applies a chosen color, and labels the button with it", () => {
    current = load();
    click(header("headings"));
    openPicker("rs-h1-color");
    click(swatches().find((s) => s.getAttribute("aria-label")?.startsWith("emerald 800"))!);
    expect(current.store.get("rs-h1-color")).toBe("emerald-800");
    expect(settingsCss()).toContain("--rs-h1-color: light-dark(#065f46, #a7f3d0);");
    const button = q(".roamstudio-color__button", setting("rs-h1-color"));
    expect(button.textContent).toBe("emerald 800");
    expect(qa(".roamstudio-swatch__light, .roamstudio-swatch__dark", button).map((s) => s.style.background)).toEqual(["rgb(6, 95, 70)", "rgb(167, 243, 208)"]);
  });

  it("shows the theme's actual default and accent in Light and Dark", () => {
    // jsdom does not compute the theme's CSS: stub what the probes read.
    const real = window.getComputedStyle;
    vi.spyOn(window, "getComputedStyle").mockImplementation((el: Element, pseudo?: string | null) => {
      const style = real(el, pseudo);
      const wrapper = el.closest(".roamstudio-probe > div");
      if (!wrapper) return style;
      const dark = wrapper.classList.contains("bp3-dark");
      return { ...style, getPropertyValue: () => (dark ? "rgb(138, 155, 168)" : "rgb(92, 112, 128)") } as CSSStyleDeclaration;
    });
    current = load();
    click(header("tags"));
    openPicker("rs-tag-color");
    const themeDefault = swatches()[0];
    expect(themeDefault.getAttribute("aria-label")).toBe("Theme default");
    expect(qa("span", themeDefault).map((s) => s.style.background)).toEqual(["rgb(92, 112, 128)", "rgb(138, 155, 168)"]);
  });

  it("flags low contrast against the main background, per mode, and still applies the color", () => {
    const background = { light: "rgb(245, 248, 250)", dark: "rgb(32, 43, 51)" };
    expect(contrastWarnings({ light: "#fef08a", dark: "#854d0e" }, background)).toEqual(["Light 1.1:1", "Dark 2.1:1"]);
    expect(contrastWarnings({ light: "#eab308", dark: "#eab308" }, background)).toEqual(["Light 1.8:1"]);
    expect(contrastWarnings({ light: "#9f1239", dark: "#fecdd3" }, background)).toEqual([]);
    current = load({ "rs-page-link-color": "yellow-500" });
    expect(settingsCss()).toContain("--rs-page-link-color: #eab308;");
  });
});

describe("color picker cost", () => {
  /** Counts the computed-style reads of probe elements; jsdom computes no theme CSS. */
  function countProbeReads() {
    const counter = { reads: 0 };
    const real = window.getComputedStyle;
    vi.spyOn(window, "getComputedStyle").mockImplementation((el: Element, pseudo?: string | null) => {
      const style = real(el, pseudo);
      const wrapper = el.closest(".roamstudio-probe > div");
      if (!wrapper) return style;
      counter.reads++;
      return { ...style, getPropertyValue: () => (wrapper.classList.contains("bp3-dark") ? "rgb(32, 43, 51)" : "rgb(245, 248, 250)") } as CSSStyleDeclaration;
    });
    return counter;
  }
  const ONE_READING = probedTokens().length * 2;

  it("reads the theme's colors once, however often the panel renders", () => {
    const counter = countProbeReads();
    // A customized color: there is a settings stylesheet, and a contrast warning to compute.
    current = load({ "rs-page-link-color": "yellow-500", "rs-tag-color": "accent" });
    for (const id of ["headings", "links", "tags", "dates"]) click(header(id));
    expect(qa(".roamstudio-color")).toHaveLength(18);
    // One reading of the theme's own values and one of the page's, for all 18 controls.
    expect(counter.reads).toBe(2 * ONE_READING);
    // Renders that change nothing the probes read: groups opened and closed.
    click(header("blocks"));
    click(header("typography"));
    click(header("typography"));
    expect(counter.reads).toBe(2 * ONE_READING);
    // A module changes what the theme paints: both readings are taken once more.
    click(q("input", setting("rs-module-done")));
    click(header("blocks"));
    expect(counter.reads).toBe(4 * ONE_READING);
    // A color chosen: the page's values are read again, the theme's own are kept.
    click(q(".roamstudio-color__button", setting("rs-h1-color")));
    click(qa(".roamstudio-color-popover .roamstudio-swatch").find((s) => s.getAttribute("aria-label")?.startsWith("emerald 800"))!);
    expect(counter.reads).toBe(5 * ONE_READING);
  });

  it("reads the theme's colors again after a theme change", () => {
    const counter = countProbeReads();
    current = load();
    click(header("links"));
    expect(counter.reads).toBe(ONE_READING);
    chooseTheme("Gruvbox");
    expect(counter.reads).toBe(2 * ONE_READING);
    expect(document.querySelector(".roamstudio-probe")).toBeNull();
  });

  it("reads the theme's colors anew when the panel is opened again", () => {
    const counter = countProbeReads();
    current = load();
    click(header("links"));
    expect(counter.reads).toBe(ONE_READING);
    current.unmount();
    current.render();
    expect(counter.reads).toBe(2 * ONE_READING);
  });

  it("builds a picker's swatches only while it is open", () => {
    const built = vi.spyOn(colorValue, "colorPair");
    current = load();
    for (const id of ["headings", "links", "tags", "dates"]) click(header(id));
    click(header("blocks"));
    // 17 closed pickers, rendered several times: no swatch grid yet.
    expect(built).not.toHaveBeenCalled();
    click(q(".roamstudio-color__button", setting("rs-tag-color")));
    expect(built).toHaveBeenCalledTimes(18 * 7);
  });
});

describe("contrast warning", () => {
  it("is shown for a chosen color only, not for the theme's default", () => {
    const real = window.getComputedStyle;
    vi.spyOn(window, "getComputedStyle").mockImplementation((el: Element, pseudo?: string | null) => {
      const style = real(el, pseudo);
      const wrapper = el.closest(".roamstudio-probe > div");
      if (!wrapper) return style;
      const dark = wrapper.classList.contains("bp3-dark");
      // Main background and the theme's (low-contrast) tag color.
      const value = el.getAttribute("style")?.includes("main-background") ? (dark ? "rgb(32, 43, 51)" : "rgb(245, 248, 250)") : "rgb(138, 155, 168)";
      return { ...style, getPropertyValue: () => value } as CSSStyleDeclaration;
    });
    current = load({ "rs-page-link-color": "yellow-500" });
    click(header("tags"));
    click(header("links"));
    expect(setting("rs-tag-color").querySelector(".roamstudio-color__warning")).toBeNull();
    expect(setting("rs-page-link-color").querySelector(".roamstudio-color__warning")?.getAttribute("title")).toBe("Low contrast: Light 1.8:1");
  });
});
