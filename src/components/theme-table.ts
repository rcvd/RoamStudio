/**
 * The compiled themes, put together from the bundle's table of lines.
 *
 * The bundle does not hold twelve stylesheets of 1.3 MB and more: it holds every
 * distinct line of them once and each theme as the numbers of its lines
 * (build/theme-table.js, which says why). `themeCss` joins the selected theme's
 * lines again, exactly the committed `themes/<name>.css`. That takes a few
 * milliseconds and is synchronous, so the theme is in the page when `onload`
 * returns. Nothing is kept: a theme changes rarely, and a second copy of its text
 * would cost what the table saves.
 */
import { lines, themes } from "../themes/themes.table";

/** The alphabet of a line number: "#" to "~" without the backslash. */
const BASE = 91;
/** First characters that stand alone, and those that start a two-character number; the rest start three (LEADS in build/theme-table.js). */
const ONE = 16;
const TWO = 64;
const TWO_FROM = ONE;
const THREE_FROM = TWO_FROM + TWO * BASE;

/** A stylesheet from the table (`lines` joined with line breaks) and the numbers of its lines. */
export function unpack(table: string, ids: string): string {
  const line = table.split("\n");
  const out: string[] = [];
  const digit = (i: number) => {
    const code = ids.charCodeAt(i);
    // "#" is 35; the backslash (92) is left out of the alphabet.
    return code - (code > 92 ? 36 : 35);
  };
  for (let i = 0; i < ids.length; ) {
    const lead = digit(i++);
    if (lead < ONE) out.push(line[lead]);
    else if (lead < ONE + TWO) out.push(line[TWO_FROM + (lead - ONE) * BASE + digit(i++)]);
    else {
      out.push(line[THREE_FROM + ((lead - ONE - TWO) * BASE + digit(i)) * BASE + digit(i + 1)]);
      i += 2;
    }
  }
  return out.join("\n");
}

/** The names of the themes in the table: the compiled files' names, without `.css`. */
export const packedThemes = (): string[] => Object.keys(themes);

/** A theme's stylesheet by its file's name (`quattro`), as compiled. */
export function themeCss(name: string): string {
  const ids = Object.hasOwn(themes, name) ? themes[name] : undefined;
  if (ids === undefined) throw new Error(`No compiled stylesheet for the theme "${name}"`);
  return unpack(lines, ids);
}
