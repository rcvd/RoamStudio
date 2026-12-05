const path = require("node:path");

module.exports = {
  entry: "./src/index.ts",
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
      {
        // A compiled stylesheet (a module, a font) is embedded as a string, byte for byte.
        test: /\.css$/,
        type: "asset/source",
      },
      {
        // The compiled themes are embedded as one table of their distinct lines,
        // from which the selected theme is put together again (build/theme-table.js).
        test: /\.table$/,
        type: "javascript/auto",
        use: path.resolve(__dirname, "build/theme-table-loader.js"),
      },
    ],
  },
  resolve: {
    extensions: [".tsx", ".ts", ".js"],
  },
  // Roam provides these at runtime (window.React, window.ReactDOM, window.Blueprint.Core);
  // the bundle must not contain its own copies.
  externals: {
    react: "React",
    "react-dom": "ReactDOM",
    "@blueprintjs/core": ["Blueprint", "Core"],
    "chrono-node": "ChronoNode",
  },
  externalsType: "window",
  output: {
    filename: "extension.js",
    path: __dirname,
    library: {
      type: "module",
    },
  },
  experiments: {
    outputModule: true,
  },
  mode: "production",
  optimization: {
    // The bundle holds only ASCII: the minifier writes any other character of the
    // sources as an escape (`\u2026`). One character above U+00FF anywhere in the file
    // makes the engine keep the whole source with two bytes per character, 19 MB
    // more for this bundle (scripts/measure-bundle.mjs). The compiled CSS is ASCII
    // already (scripts/ascii-css.mjs), so the embedded stylesheets stay byte for byte
    // what is committed. `compress` is webpack's default for JavaScript, which this
    // object replaces.
    minimizeOptions: {
      javascript: { compress: { passes: 2 }, format: { ascii_only: true } },
    },
  },
  // turns off warning about file size
  performance: {
    hints: false,
  },
};
