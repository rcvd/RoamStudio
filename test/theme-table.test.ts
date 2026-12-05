import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { stylesheet } from "../src/components/theme";
import { packedThemes, themeCss, unpack } from "../src/components/theme-table";
import { THEMES } from "../src/constants";

interface Packed {
  lines: string;
  themes: Record<string, string>;
}
const require = createRequire(import.meta.url);
const { MAX_LINES, encodeId, pack } = require("../build/theme-table.js") as {
  MAX_LINES: number;
  encodeId: (id: number) => string;
  pack: (texts: Record<string, string>) => Packed;
};

// A variable path: Vite would turn a literal `new URL("…", import.meta.url)` into an asset URL.
const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const dir = here("../src/themes/");
const compiled = readdirSync(dir)
  .filter((file) => file.endsWith(".css"))
  .map((file) => file.slice(0, -4))
  .sort();

/** Packs the texts and puts each one together again. */
function roundTrip(texts: Record<string, string>): Record<string, string> {
  const { lines, themes } = pack(texts);
  return Object.fromEntries(Object.keys(texts).map((name) => [name, unpack(lines, themes[name])]));
}

describe("the themes' table of lines", () => {
  it("puts every theme together exactly as compiled", () => {
    expect(compiled.length).toBeGreaterThan(0);
    for (const name of compiled) {
      // Compared as a boolean: a failure must not print two stylesheets of 1.4 MB.
      expect(themeCss(name) === readFileSync(`${dir}${name}.css`, "utf8"), name).toBe(true);
    }
  });

  it("holds a stylesheet for every theme the extension offers, and no other", () => {
    expect(packedThemes().sort()).toEqual(compiled);
    expect(THEMES.map((theme) => theme.toLowerCase()).sort()).toEqual(compiled);
    for (const theme of THEMES) expect(stylesheet(theme).length, theme).toBeGreaterThan(100_000);
  });

  it("fails on a theme without a compiled stylesheet, and on an object's own property names", () => {
    expect(() => themeCss("no-such-theme")).toThrow('No compiled stylesheet for the theme "no-such-theme"');
    expect(() => themeCss("constructor")).toThrow("No compiled stylesheet");
    expect(() => themeCss("__proto__")).toThrow("No compiled stylesheet");
  });

  it("holds each distinct line once, the most used first, and is far smaller than the stylesheets", () => {
    const { lines, themes } = pack(Object.fromEntries(compiled.map((name) => [name, readFileSync(`${dir}${name}.css`, "utf8")])));
    const table = lines.split("\n");
    expect(new Set(table).size).toBe(table.length);
    const total = compiled.reduce((sum, name) => sum + readFileSync(`${dir}${name}.css`).length, 0);
    const packed = lines.length + Object.values(themes).reduce((sum, ids) => sum + ids.length, 0);
    // 3.2 MB for 16.3 MB on 2026-12-05. A table that grows past a third of the
    // stylesheets means the themes stopped sharing their lines.
    expect(packed).toBeLessThan(total / 3);
  });
});

describe("packing and unpacking", () => {
  it("round-trips empty texts, texts without a final line break and repeated lines", () => {
    const texts = { empty: "", one: "a", open: "a\nb", closed: "a\nb\n", blank: "\n\n\n", repeated: "x\ny\nx\nx\ny\n" };
    expect(roundTrip(texts)).toEqual(texts);
  });

  it("round-trips every ASCII character, also the ones the numbers are written with", () => {
    const all = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");
    const texts = { a: `${all}\n"\\"\n#~\n\t\r\n${all}`, b: `\\\n${all}\n'` };
    expect(roundTrip(texts)).toEqual(texts);
  });

  it("round-trips more distinct lines than one- and two-character numbers hold", () => {
    const lines = Array.from({ length: 9000 }, (_, i) => `.rule-${i} { color: red; }`);
    // Uneven use, so the numbers are not in the order of the lines.
    const texts = { a: lines.join("\n"), b: lines.filter((_, i) => i % 3 === 0).reverse().join("\n"), c: lines.slice(8000).join("\n") };
    const { themes } = pack(texts);
    expect(themes.a.length).toBeGreaterThan(2 * 9000);
    expect(roundTrip(texts)).toEqual(texts);
  });

  it("gives the most used lines the shortest numbers", () => {
    const { lines, themes } = pack({ a: "}\n}\n}\nrare", b: "}\nother" });
    expect(lines.split("\n")[0]).toBe("}");
    expect(themes.a).toHaveLength(4);
    expect(themes.a.slice(0, 3)).toBe(encodeId(0).repeat(3));
  });

  it("does not depend on the order the texts are given in", () => {
    const a = "x\ny\nz\n";
    const b = "z\ny\nw\n";
    expect(pack({ a, b })).toEqual(pack({ b, a }));
  });

  it("writes numbers of one, two and three characters that the reader takes apart at the same borders", () => {
    const borders = [0, 15, 16, 16 + 64 * 91 - 1, 16 + 64 * 91, MAX_LINES - 1];
    expect(borders.map((id) => encodeId(id).length)).toEqual([1, 1, 2, 2, 3, 3]);
    const table = Array.from({ length: MAX_LINES }, (_, i) => `l${i}`).join("\n");
    expect(unpack(table, borders.map(encodeId).join(""))).toBe(borders.map((id) => `l${id}`).join("\n"));
  });

  it("writes numbers a JavaScript string holds without an escape", () => {
    for (let id = 0; id < MAX_LINES; id += 97) expect(encodeId(id)).toMatch(/^[#-[\]-~]+$/);
    expect(encodeId(MAX_LINES - 1)).toMatch(/^[#-[\]-~]+$/);
  });

  it("fails on more distinct lines than the numbers hold, and says where to change that", () => {
    expect(() => encodeId(MAX_LINES)).toThrow(/more than \d+ distinct lines.*LEADS/);
  });
});
