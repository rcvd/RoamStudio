/** Stylesheets are bundled as plain strings by webpack's `asset/source` rule. */
declare module "*.css" {
  const css: string;
  export default css;
}

/** The compiled themes as one table of lines (build/theme-table.js, components/theme-table.ts). */
declare module "*.table" {
  /** Every distinct line of the themes, most used first, joined with line breaks. */
  export const lines: string;
  /** Each theme, by its file's name, as the numbers of its lines. */
  export const themes: Record<string, string>;
}
