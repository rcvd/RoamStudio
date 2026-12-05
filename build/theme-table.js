/**
 * The themes as one table of lines.
 *
 * The compiled themes (src/themes/<name>.css) repeat each other: on 2026-12-05,
 * twelve themes of 16.3 MB consisted of 36,000 distinct lines, 2.4 MB. As twelve
 * strings they cost that 16.3 MB in the bundle and in memory, with one theme in
 * use. So the bundle holds every distinct line once, and each theme as the numbers
 * of its lines; src/components/theme-table.ts puts the selected theme together
 * again, byte for byte the committed file (test/theme-table.test.ts,
 * test/embed-css.test.ts).
 *
 * The table lists the lines by how often the themes use them, most used first, so
 * the frequent ones get the short numbers. A number is text, one to three
 * characters of a 91-character alphabet ("#" to "~" without the backslash, so a
 * JavaScript string needs no escape): the first character says how many follow.
 * `LEADS` must match the reader's constants.
 *
 * Used by the webpack loader (theme-table-loader.js) and by vitest.config.mts, so
 * tests run the code the build runs.
 */
const { readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");

const ALPHABET = Array.from({ length: 92 }, (_, i) => String.fromCharCode(35 + i)).filter((char) => char !== "\\");
const BASE = ALPHABET.length;
/** How many first characters stand alone, and how many start a two-character number; the rest start three. */
const LEADS = { one: 16, two: 64 };
const TWO_FROM = LEADS.one;
const THREE_FROM = TWO_FROM + LEADS.two * BASE;
/** The number of distinct lines the numbering can hold. */
const MAX_LINES = THREE_FROM + (BASE - LEADS.one - LEADS.two) * BASE * BASE;

/** A line's number as text. */
function encodeId(id) {
  if (id < TWO_FROM) return ALPHABET[id];
  if (id < THREE_FROM) {
    const n = id - TWO_FROM;
    return ALPHABET[LEADS.one + Math.floor(n / BASE)] + ALPHABET[n % BASE];
  }
  if (id >= MAX_LINES) {
    throw new Error(`The themes have more than ${MAX_LINES} distinct lines: give three-character numbers more first characters (LEADS in plugin/build/theme-table.js and src/components/theme-table.ts).`);
  }
  const n = id - THREE_FROM;
  return ALPHABET[LEADS.one + LEADS.two + Math.floor(n / (BASE * BASE))] + ALPHABET[Math.floor(n / BASE) % BASE] + ALPHABET[n % BASE];
}

/**
 * Packs stylesheets by name: `lines` is every distinct line once, joined with line
 * breaks, and `themes` gives each stylesheet as the numbers of its lines.
 */
function pack(texts) {
  const names = Object.keys(texts).sort();
  const split = names.map((name) => texts[name].split("\n"));
  const counts = new Map();
  for (const lines of split) for (const line of lines) counts.set(line, (counts.get(line) ?? 0) + 1);
  // Most used first; lines used equally often keep the order they were first seen in.
  const table = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([line]) => line);
  const ids = new Map(table.map((line, id) => [line, encodeId(id)]));
  const themes = {};
  names.forEach((name, i) => {
    themes[name] = split[i].map((line) => ids.get(line)).join("");
  });
  return { lines: table.join("\n"), themes };
}

/** The compiled themes of a directory: their files, sorted. */
function themeFiles(dir) {
  return readdirSync(dir)
    .filter((file) => file.endsWith(".css"))
    .sort()
    .map((file) => join(dir, file));
}

/** The ES module the bundle holds in place of the directory's stylesheets. */
function moduleSource(dir) {
  const texts = {};
  for (const file of themeFiles(dir)) texts[file.slice(dir.length + 1, -".css".length)] = readFileSync(file, "utf8");
  const { lines, themes } = pack(texts);
  return `export const lines = ${JSON.stringify(lines)};\nexport const themes = ${JSON.stringify(themes)};\n`;
}

module.exports = { LEADS, MAX_LINES, encodeId, moduleSource, pack, themeFiles };
