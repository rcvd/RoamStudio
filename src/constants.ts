import octarineSchemes from "./themes/octarine-schemes.json";
export const SETTING_APPEARANCE = "rs-appearance";

export const STYLE_ELEMENT_ID = "roamstudio-theme";
/** The user's customizations: token declarations on `:root:root`. */
export const SETTINGS_STYLE_ID = "roamstudio-settings";
/** The @font-face rules of the embedded fonts in use. */
export const FONTS_STYLE_ID = "roamstudio-fonts";

export const TOGGLE_ID_PREFIX = "roamstudioToggleDarkMode";
export const CSS_CLASS_TOGGLE = "roamstudio-dm-toggle";
export const CSS_CLASS_ICON = "roamstudio-toggle-icon";
export const CSS_CLASS_DARK = "bp3-dark";
export const CSS_CLASS_LIGHT = "bp3-light";

export const APPEARANCE_AUTO = "Auto";
export const APPEARANCE_DARK = "Dark";
export const APPEARANCE_LIGHT = "Light";
export const APPEARANCES = [APPEARANCE_AUTO, APPEARANCE_DARK, APPEARANCE_LIGHT] as const;

export const ICON_CLEAN = "clean";
export const ICON_MOON = "moon";
export const ICON_FLASH = "flash";
export const SETTING_THEME = "rs-theme";
export const SETTING_GRUVBOX_CONTRAST = "rs-gruvbox-contrast";
/** Gruvbox's style (openspec gruvbox-obsidian-style): its palette-mapped look, or the Obsidian community theme "Obsidian gruvbox". */
export const SETTING_GRUVBOX_STYLE = "rs-gruvbox-style";
export const GRUVBOX_STYLES = ["gruvbox", "obsidian"] as const;
export const SETTING_EVERFOREST_CONTRAST = "rs-everforest-contrast";
export const SETTING_ICON_THEME = "rs-icon-theme";
export const SETTING_COLLAPSED_BULLET = "rs-collapsed-bullet";
/** Which groups of the settings panel are open (a JSON list of group ids). */
export const SETTING_OPEN_GROUPS = "rs-panel-open-groups";

export const THEME_BLUEPRINT = "Blueprint";
export const THEME_GRUVBOX = "Gruvbox";
export const THEME_QUATTRO = "Quattro";
export const THEME_CRAFT = "Craft";
export const THEME_THINGS = "Things";
export const THEME_CATPPUCCIN = "Catppuccin";
export const THEME_EVERFOREST = "Everforest";
export const THEME_SOLARIZED = "Solarized";
export const THEME_MINIMAL = "Minimal";
export const THEME_BEAR = "Bear";
export const THEME_OCTARINE = "Octarine";
export const THEME_KRONBERG = "Kronberg";
export const THEME_CLAUDETTE = "Claudette";
export const THEMES = [THEME_QUATTRO, THEME_CRAFT, THEME_THINGS, THEME_BLUEPRINT, THEME_GRUVBOX, THEME_CATPPUCCIN, THEME_EVERFOREST, THEME_SOLARIZED, THEME_MINIMAL, THEME_BEAR, THEME_OCTARINE, THEME_KRONBERG, THEME_CLAUDETTE] as const;
/** The theme of a fresh install. */
export const THEME_DEFAULT = THEME_QUATTRO;

export const CONTRAST_MEDIUM = "medium";
export const CONTRAST_HARD = "hard";
export const CONTRAST_SOFT = "soft";
export const CONTRASTS = [CONTRAST_MEDIUM, CONTRAST_HARD, CONTRAST_SOFT] as const;

/** Classes on `<html>` that switch a theme's contrast level (`roamstudio-<theme>-hard`, `-soft`); medium needs none. */
export const CSS_CLASS_GRUVBOX_HARD = "roamstudio-gruvbox-hard";
export const CSS_CLASS_GRUVBOX_SOFT = "roamstudio-gruvbox-soft";
export const CSS_CLASS_EVERFOREST_HARD = "roamstudio-everforest-hard";
export const CSS_CLASS_EVERFOREST_SOFT = "roamstudio-everforest-soft";

/** The themes with contrast levels, each with its own setting, so a stored contrast keeps its meaning. */
export const CONTRAST_SETTINGS: Readonly<Record<string, string>> = {
  [THEME_GRUVBOX]: SETTING_GRUVBOX_CONTRAST,
  [THEME_EVERFOREST]: SETTING_EVERFOREST_CONTRAST,
};

/** Minimal's options (openspec minimal-schemes): schemes and contrast per mode, colorful headings. */
export const SETTING_MINIMAL_LIGHT_SCHEME = "rs-minimal-light-scheme";
export const SETTING_MINIMAL_DARK_SCHEME = "rs-minimal-dark-scheme";
export const SETTING_MINIMAL_LIGHT_CONTRAST = "rs-minimal-light-contrast";
export const SETTING_MINIMAL_DARK_CONTRAST = "rs-minimal-dark-contrast";
export const SETTING_MINIMAL_COLORFUL_HEADINGS = "rs-minimal-colorful-headings";
export const MINIMAL_SCHEMES = ["default", "macos", "flexoki", "notion", "atom", "ayu"] as const;
export const MINIMAL_LIGHT_CONTRASTS = ["default", "tonal", "white", "contrast"] as const;
export const MINIMAL_DARK_CONTRASTS = ["default", "tonal", "black"] as const;

/** Octarine's light and dark theme (openspec octarine-theme): Octarine's own theme ids, from the generated list. */
export const SETTING_OCTARINE_LIGHT_SCHEME = "rs-octarine-light-scheme";
export const SETTING_OCTARINE_DARK_SCHEME = "rs-octarine-dark-scheme";
export const OCTARINE_SCHEMES: { defaults: { light: string; dark: string }; light: { value: string; label: string }[]; dark: { value: string; label: string }[] } = octarineSchemes;

/** A setting that sets a class on `<html>` while its theme is active. */
export interface ThemeOption {
  key: string;
  /** Every value it can hold (a switch: "true" and "false"). */
  values: readonly string[];
  /** The class a value sets; none for the default. */
  className: (value: string) => string | undefined;
}

const octarineClass = (mode: "light" | "dark") => (value: string) => (value === OCTARINE_SCHEMES.defaults[mode] ? undefined : `roamstudio-octarine-${mode}-${value}`);
const minimalClass = (mode: "light" | "dark") => (value: string) => (value === "default" ? undefined : `roamstudio-minimal-${mode}-${value}`);

/** The `<html>` class options per theme (Minimal, Gruvbox's style); contrast levels use CONTRAST_SETTINGS. */
export const THEME_OPTIONS: Readonly<Record<string, readonly ThemeOption[]>> = {
  [THEME_GRUVBOX]: [
    { key: SETTING_GRUVBOX_STYLE, values: GRUVBOX_STYLES, className: (value) => (value === "obsidian" ? "roamstudio-gruvbox-obsidian" : undefined) },
  ],
  [THEME_OCTARINE]: [
    { key: SETTING_OCTARINE_LIGHT_SCHEME, values: OCTARINE_SCHEMES.light.map((s) => s.value), className: octarineClass("light") },
    { key: SETTING_OCTARINE_DARK_SCHEME, values: OCTARINE_SCHEMES.dark.map((s) => s.value), className: octarineClass("dark") },
  ],
  [THEME_MINIMAL]: [
    { key: SETTING_MINIMAL_LIGHT_SCHEME, values: MINIMAL_SCHEMES, className: minimalClass("light") },
    { key: SETTING_MINIMAL_DARK_SCHEME, values: MINIMAL_SCHEMES, className: minimalClass("dark") },
    { key: SETTING_MINIMAL_LIGHT_CONTRAST, values: MINIMAL_LIGHT_CONTRASTS, className: minimalClass("light") },
    { key: SETTING_MINIMAL_DARK_CONTRAST, values: MINIMAL_DARK_CONTRASTS, className: minimalClass("dark") },
    { key: SETTING_MINIMAL_COLORFUL_HEADINGS, values: ["true", "false"], className: (value) => (value === "true" ? "roamstudio-minimal-colorful-headings" : undefined) },
  ],
};

/**
 * A theme option under which the theme's contrast setting applies (Gruvbox contrast only in the
 * Gruvbox style: the Obsidian style has one background per mode); any other value leaves the
 * stored contrast stored and sets no contrast class.
 */
export const CONTRAST_ONLY_WITH: Readonly<Record<string, { key: string; value: string }>> = {
  [THEME_GRUVBOX]: { key: SETTING_GRUVBOX_STYLE, value: "gruvbox" },
};

/** Every key of THEME_OPTIONS. */
export const THEME_OPTION_KEYS: readonly string[] = Object.values(THEME_OPTIONS).flatMap((options) => options.map((o) => o.key));
