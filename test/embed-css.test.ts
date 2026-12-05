import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import webpack from "webpack";
import extension from "../src/index";
import { STYLE_ELEMENT_ID } from "../src/constants";

const require = createRequire(import.meta.url);
const baseConfig = require("../webpack.config.js") as webpack.Configuration;

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const fixtureCss = here("fixtures/tricky.css");

function bundle(entry: string, outDir: string, mode: "none" | "production" = "none"): Promise<void> {
  return new Promise((done, fail) => {
    webpack(
      {
        ...baseConfig,
        entry,
        mode,
        // CommonJS output so the test can load the bundle with require();
        // the module rules under test are the real ones.
        output: { filename: "bundle.js", path: outDir, library: { type: "commonjs2" } },
        experiments: {},
      },
      (err, stats) => {
        if (err) return fail(err);
        if (stats?.hasErrors()) return fail(new Error(stats.toString("errors-only")));
        done();
      },
    );
  });
}

describe("compiled CSS is embedded unchanged", () => {
  it("webpack keeps backslashes, quotes and line breaks byte for byte", async () => {
    const outDir = mkdtempSync(join(tmpdir(), "rs-embed-"));
    await bundle(here("fixtures/embed-entry.ts"), outDir);
    const output = require(join(outDir, "bundle.js")) as { default: string };
    expect(output.default).toBe(readFileSync(fixtureCss, "utf8"));
  }, 30_000);

  it("the minified bundle holds only ASCII and keeps every string's characters", async () => {
    const outDir = mkdtempSync(join(tmpdir(), "rs-embed-"));
    await bundle(here("fixtures/non-ascii-entry.ts"), outDir, "production");
    const source = readFileSync(join(outDir, "bundle.js"), "utf8");
    // eslint-disable-next-line no-control-regex
    expect(source).not.toMatch(/[^\x00-\x7f]/);
    const output = require(join(outDir, "bundle.js")) as { css: string; label: string };
    expect(output.css).toBe(readFileSync(fixtureCss, "utf8"));
    expect(output.label).toBe("Choose a file\u2026 1\u20133 Frapp\u00e9");
  }, 30_000);

  it("the built bundle puts every theme together exactly as compiled", async () => {
    // The real loader and the minifier: what Roam Depot builds.
    const outDir = mkdtempSync(join(tmpdir(), "rs-embed-"));
    await bundle(here("fixtures/themes-entry.ts"), outDir, "production");
    const built = require(join(outDir, "bundle.js")) as { packedThemes: () => string[]; themeCss: (name: string) => string };
    const names = readdirSync(here("../src/themes")).filter((file) => file.endsWith(".css")).map((file) => file.slice(0, -4));
    expect(built.packedThemes().sort()).toEqual(names.sort());
    for (const name of names) {
      // Compared as a boolean: a failure must not print two stylesheets of 1.4 MB.
      expect(built.themeCss(name) === readFileSync(here(`../src/themes/${name}.css`), "utf8"), name).toBe(true);
    }
    // The table, not twelve stylesheets: Quattro alone is 1.3 MB.
    expect(readFileSync(join(outDir, "bundle.js")).length).toBeLessThan(6_000_000);
  }, 60_000);

  it("every compiled stylesheet the bundle embeds holds only ASCII", () => {
    for (const dir of ["themes", "modules", "fonts"]) {
      for (const name of readdirSync(here(`../src/${dir}`)).filter((file) => file.endsWith(".css"))) {
        // eslint-disable-next-line no-control-regex
        const other = readFileSync(here(`../src/${dir}/${name}`), "utf8").match(/[^\x00-\x7f]/);
        expect(other && `${dir}/${name}: ${other[0]}`).toBeNull();
      }
    }
  });

  it("onload injects the default theme's CSS (Quattro) exactly as compiled", () => {
    extension.onload({ extensionAPI: { settings: { get: () => null, set: () => undefined } } });
    const compiled = readFileSync(here("../src/themes/quattro.css"), "utf8");
    expect(document.getElementById(STYLE_ELEMENT_ID)?.textContent).toBe(compiled);
    extension.onunload();
  });

  it("onload injects the Gruvbox CSS exactly as compiled when Gruvbox is selected", () => {
    const stored = new Map<string, unknown>([["rs-theme", "Gruvbox"]]);
    extension.onload({ extensionAPI: { settings: { get: (key) => stored.get(key) ?? null, set: (key, value) => void stored.set(key, value) } } });
    const compiled = readFileSync(here("../src/themes/gruvbox.css"), "utf8");
    expect(document.getElementById(STYLE_ELEMENT_ID)?.textContent).toBe(compiled);
    extension.onunload();
  });
});
