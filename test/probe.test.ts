import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SETTINGS_STYLE_ID } from "../src/constants";
import { probe, probedTokens, resetProbes } from "../src/panel/probe";

/** Every computed-style read of a probe element, as "light" or "dark". */
let reads: string[] = [];
/** What the settings stylesheet was switched to, in order. */
let switches: boolean[] = [];
/** The value the stubbed browser computes for a probe in a mode. */
let computed: (mode: string) => string = (mode) => (mode === "dark" ? "rgb(1, 1, 1)" : "rgb(2, 2, 2)");

/** Adds the settings stylesheet and records every switch of its `disabled`. */
function addSettings(css: string) {
  const style = document.createElement("style");
  style.id = SETTINGS_STYLE_ID;
  style.textContent = css;
  document.head.appendChild(style);
  watchSwitches(style);
  return style;
}

function watchSwitches(style: HTMLStyleElement) {
  let disabled = false;
  Object.defineProperty(style.sheet!, "disabled", {
    configurable: true,
    get: () => disabled,
    set: (value: boolean) => {
      disabled = value;
      switches.push(value);
    },
  });
}

/** jsdom does not compute the theme's CSS: count the reads and answer per mode. */
function stubComputedStyle() {
  const real = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((el: Element, pseudo?: string | null) => {
    const wrapper = el.closest(".roamstudio-probe > div");
    if (!wrapper) return real(el, pseudo);
    const mode = wrapper.classList.contains("bp3-dark") ? "dark" : "light";
    reads.push(mode);
    return { getPropertyValue: () => computed(mode) } as unknown as CSSStyleDeclaration;
  });
}

const ONE_READING = probedTokens().length * 2;

beforeEach(() => {
  reads = [];
  switches = [];
  computed = (mode) => (mode === "dark" ? "rgb(1, 1, 1)" : "rgb(2, 2, 2)");
  resetProbes();
  stubComputedStyle();
});

afterEach(() => {
  vi.restoreAllMocks();
  document.head.innerHTML = "";
  document.body.innerHTML = "";
  document.documentElement.className = "";
});

describe("probes", () => {
  it("read a token's Light and Dark value and leave nothing in the page", () => {
    expect(probe("tag-color")).toEqual({ light: "rgb(2, 2, 2)", dark: "rgb(1, 1, 1)" });
    expect(document.querySelector(".roamstudio-probe")).toBeNull();
    expect(probe("no-such-token")).toBeNull();
  });

  it("read every token in one pass, under one switch of the settings stylesheet", () => {
    addSettings(":root:root { --rs-tag-color: red; }");
    for (const token of probedTokens()) expect(probe(token, { ignoreSettings: true })).toEqual({ light: "rgb(2, 2, 2)", dark: "rgb(1, 1, 1)" });
    expect(reads).toHaveLength(ONE_READING);
    expect(switches).toEqual([true, false]);
  });

  it("switch the settings stylesheet back on when a read throws", () => {
    const style = addSettings(":root:root { --rs-tag-color: red; }");
    computed = () => {
      throw new Error("no style");
    };
    expect(() => probe("tag-color", { ignoreSettings: true })).toThrow("no style");
    expect(style.sheet!.disabled).toBe(false);
    expect(document.querySelector(".roamstudio-probe")).toBeNull();
  });

  it("keep the theme's own values while only the settings change", () => {
    const style = addSettings(":root:root { --rs-tag-color: red; }");
    probe("tag-color", { ignoreSettings: true });
    style.textContent = ":root:root { --rs-tag-color: blue; }";
    watchSwitches(style);
    probe("h1-color", { ignoreSettings: true });
    expect(reads).toHaveLength(ONE_READING);
    expect(switches).toEqual([true, false]);
  });

  it("read the page's values again when the settings change, without switching them off", () => {
    const style = addSettings(":root:root { --rs-accent: red; }");
    probe("accent");
    probe("main-background");
    expect(reads).toHaveLength(ONE_READING);
    computed = () => "rgb(9, 9, 9)";
    style.textContent = ":root:root { --rs-accent: blue; }";
    watchSwitches(style);
    expect(probe("accent")).toEqual({ light: "rgb(9, 9, 9)", dark: "rgb(9, 9, 9)" });
    expect(reads).toHaveLength(2 * ONE_READING);
    expect(switches).toEqual([]);
  });

  it("serve both kinds from one reading while there is no settings stylesheet", () => {
    probe("accent");
    probe("tag-color", { ignoreSettings: true });
    expect(reads).toHaveLength(ONE_READING);
  });

  it("read again after resetProbes, a class of the extension on <html>, or a change of the system's scheme", () => {
    probe("tag-color", { ignoreSettings: true });
    resetProbes();
    probe("tag-color", { ignoreSettings: true });
    expect(reads).toHaveLength(2 * ONE_READING);

    document.documentElement.classList.add("bp3-dark");
    probe("tag-color", { ignoreSettings: true });
    expect(reads).toHaveLength(3 * ONE_READING);
    document.documentElement.classList.add("roamstudio-gruvbox-hard");
    probe("tag-color", { ignoreSettings: true });
    expect(reads).toHaveLength(4 * ONE_READING);

    // jsdom has no matchMedia: a system that reports light changes nothing, one that turns dark does.
    let dark = false;
    vi.stubGlobal("matchMedia", () => ({ matches: dark }));
    probe("tag-color", { ignoreSettings: true });
    expect(reads).toHaveLength(4 * ONE_READING);
    dark = true;
    probe("tag-color", { ignoreSettings: true });
    expect(reads).toHaveLength(5 * ONE_READING);
    vi.unstubAllGlobals();
  });

  it("ignore classes on <html> that are not the extension's", () => {
    probe("tag-color", { ignoreSettings: true });
    document.documentElement.classList.add("bp3-focus-disabled");
    probe("tag-color", { ignoreSettings: true });
    expect(reads).toHaveLength(ONE_READING);
  });
});
