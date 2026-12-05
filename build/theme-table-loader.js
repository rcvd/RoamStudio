/**
 * webpack loader for src/themes/themes.table: the module that holds every compiled
 * theme of that directory as one table of lines (theme-table.js). The file itself is
 * only the name to import; each stylesheet is a dependency, so `webpack --watch`
 * rebuilds when one changes.
 */
const { dirname } = require("node:path");
const { moduleSource, themeFiles } = require("./theme-table");

module.exports = function themeTableLoader() {
  const dir = dirname(this.resourcePath);
  this.addContextDependency(dir);
  for (const file of themeFiles(dir)) this.addDependency(file);
  return moduleSource(dir);
};
