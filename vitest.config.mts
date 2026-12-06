import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { defineConfig, type Plugin } from "vitest/config";
import themeTableBuild from "./build/theme-table.js";

const { moduleSource } = themeTableBuild as { moduleSource: (dir: string) => string };

const PREFIX = "\0css-source:";
const SUFFIX = ".source.js";

/**
 * Mirrors webpack's `asset/source` rule: `.css` imports resolve to the file's text.
 * A virtual module id (not ending in `.css`) keeps Vite's own CSS handling
 * from replacing the module with an empty one.
 */
function cssAsSource(): Plugin {
  return {
    name: "css-as-source",
    enforce: "pre",
    resolveId(source, importer) {
      if (!source.endsWith(".css") || !importer) return null;
      return PREFIX + resolve(dirname(importer), source) + SUFFIX;
    },
    load(id) {
      if (!id.startsWith(PREFIX)) return null;
      const css = readFileSync(id.slice(PREFIX.length, -SUFFIX.length), "utf8");
      return `export default ${JSON.stringify(css)};`;
    },
  };
}

const TABLE_PREFIX = "\0theme-table:";

/**
 * Mirrors the webpack loader for `themes.table` (build/theme-table-loader.js): the
 * import resolves to the module that build/theme-table.js writes, so the tests put
 * the themes together from the same table as the bundle.
 */
function themeTable(): Plugin {
  return {
    name: "theme-table",
    enforce: "pre",
    resolveId(source, importer) {
      if (!source.endsWith(".table") || !importer) return null;
      return TABLE_PREFIX + resolve(dirname(importer), source) + SUFFIX;
    },
    load(id) {
      if (!id.startsWith(TABLE_PREFIX)) return null;
      return moduleSource(dirname(id.slice(TABLE_PREFIX.length, -SUFFIX.length)));
    },
  };
}

export default defineConfig({
  plugins: [cssAsSource(), themeTable()],
  resolve: {
    // Roam provides BlueprintJS at runtime; tests use a plain-HTML stand-in.
    alias: { "@blueprintjs/core": resolve(import.meta.dirname, "test/stubs/blueprint.tsx") },
  },
  esbuild: { jsx: "transform", jsxFactory: "React.createElement", jsxFragment: "React.Fragment" },
  test: {
    environment: "jsdom",
    include: ["test/**/*.test.ts", "test/**/*.test.tsx"],
    // `npm run check` runs Vitest next to the other checks, and jsdom parses each theme
    // stylesheet a test injects (about 0.3 s each), so a test can take several seconds on
    // a busy machine. The timeout only catches a test that hangs.
    testTimeout: 30_000,
  },
});
