# Roam Studio

Roam Studio gives Roam Research beautiful, consistent themes in light and dark mode, and lets you customize them without writing CSS.

## Important notice

This version is a complete rebuild of Roam Studio. Your previous Roam Studio settings are not carried over: every setting starts at its theme default once.

## Installation

- Disable all other themes, including Blueprint.
- Enable Roam Studio.
- A dark mode toggle button appears in the top bar. Click it to cycle between Auto, Dark and Light.

## Usage

The theme follows your system's light or dark preference by default. Use the top-bar toggle button to switch between:
- **Auto** (follows the system preference)
- **Dark** (always dark)
- **Light** (always light)

## Themes

Choose a theme in the extension's settings in Roam Depot:

- **Theme:** one of
  - **Quattro** (the default): after iA Writer. iA Writer's page and text colors, its line height, marker gray and quick-search look, iA Writer Quattro S and Mono S, and a light blue accent; buttons and menus in the manner of macOS, as iA Writer's are.
  - **Craft**: after the Craft app (Craft 3.7.3 by Luki Labs; Roam Studio is not affiliated with it). The system font, soft grays, Craft's blue accent and link color, blue-tinted tag and date pills, and white rounded menus.
  - **Things**: after the Things app, checked against Things 3.25: its near-black text and white page, blue section headings (level 3) with a thin rule, blue links, green tag pills, small gray date labels, 12px checkboxes that fill blue when done, and its menus, dialogs and blue primary buttons. 14px text in 28px rows on a page column of at most 1000px, as in the app; **Base font size**, **Line spacing** and **Line width** change them. In Dark it is the app's neutral gray Dark.
  - **Blueprint**: Roam's own BlueprintJS look, consistent in every mode.
  - **Gruvbox**: the Gruvbox color scheme. Its **style** is either Gruvbox (the default), the palette on Roam's own layout, or **Obsidian**, after the community theme "Obsidian gruvbox" for Obsidian: a hard-contrast page next to tinted sidebars, red, yellow and green headings, orange links, aqua tag pills, yellow bold and italic text and a yellow highlighter. Where one of its colors is too faint to read at 4.5:1 in Roam (yellow and green text in Light, red headings in Dark, for example), the style uses a slightly darker or lighter shade of it.
  - **Catppuccin**: the Catppuccin color scheme, Latte in Light and Mocha in Dark.
  - **Everforest**: the Everforest color scheme, its Light and Dark variants.
  - **Solarized**: the Solarized color scheme, Solarized Light and Dark. Body text uses Solarized's emphasized tone and muted text its body tone, one step stronger than in editors, so Roam's text stays readable.
  - **Minimal**: after kepano's Minimal theme for Obsidian. The system font, a centered reading column of 40rem, gray sidebars, outlined tag pills, round checkboxes, flat buttons and fields, and a muted blue-gray accent. Like Minimal it offers color schemes (Default, macOS, Flexoki, Notion, Atom and Ayu), chosen separately for Light and Dark, background contrast (Low contrast, All white or High contrast in Light; Low contrast or True black in Dark) and colorful headings. Where a scheme's text, link, button or heading color is too faint to read in Roam (body and muted text at 4.5:1, faint text at least as well as in the Default scheme), the theme uses a slightly darker or lighter shade of it. High contrast follows what Minimal shows in current Obsidian, where it darkens only the title bar: in Roam it changes little more than the top bar's border.

  - **Bear**: after the Bear note app's default themes, Red Graphite in Light and Dark Graphite in Dark. Red links and bullets and a dark left sidebar in Light, blue in Dark, gray tag pills, Bear's green highlight, 15px text at line height 1.5 in a column of Bear's width. Buttons, fields, menus and the search follow Bear's own controls: flat and round, a capsule for the search field, yellow search matches. Its colors come from Bear 3.0.6's own theme files. Text and headings use Nunito Sans, since Bear's own typeface ships only inside Bear, and code Roboto Mono, as in Bear. Where Bear's red link color or its secondary gray is too faint to read at 4.5:1 in Roam, the theme uses a slightly darker shade.

  - **Octarine**: after the Octarine notes app, with all 36 of its color themes. Karla for text, headings and the interface, Roboto Mono for code, 16px text at a 28px line height in an 808px column, bold headings with tight letter spacing, violet tags and page links with a dotted underline, blue underlined external links, Octarine's violet highlight and quotes on a gray panel. Lucide icons, as in Octarine, unless you choose another icon theme. Like Octarine it lets you pick one of its 13 light themes (Light, Bright, Rose, Gruvbox Light, Ayu, Olive, Rosepine Dawn, Solarized, Synthwave Light, Vesper Light, Xcode Light, Catppuccin Latte, Forest Light) and one of its 23 dark themes (Dark, Dim, True Dark, Vesper, Vesper Dusk, Rosepine, Rosepine Moon, Gruvbox Dark, Ayu Dark, Monokai Pro and its Spectrum and Machine variants, Forest Dark, Xcode Dark, Midnight, Sunset and Dusk, Cyberpunk, Dracula, Synthwave, Catppuccin Mocha, Macchiato and Frappé). Its colors come from Octarine 0.60.1's own stylesheet. Where a theme's text, link, accent or button color is too faint to read at 4.5:1 in Roam, the theme uses a slightly darker or lighter shade of it. Buttons, inputs, popovers, menus, dialogs, tabs, switches, checkboxes, tags, callouts, the date picker and the search results take Octarine's shapes: 6px corners and thin lines instead of shadows, primary buttons in accent text on Octarine's accent tint, and a calendar in the code font that marks today with the tint and days with a note with a dot.
  - **Kronberg**: inspired by Dieter Rams' work for Braun, "less, but better". A warm off-white page with light gray sidebars in Light, warm charcoal in Dark, and color only where something happens: page links in body text with a thin signal-orange underline, an orange box for done tasks and for the focused bullet, a pale yellow highlighter, quiet gray tag and date chips. Hanken Grotesk for text, headings and the interface, Roboto Mono for code, 15px text on a 24px rhythm, and small tracked uppercase captions. Its controls recall Braun's: what you press is a flat round key (buttons, switches, the days of the date picker), what you read or write in is rectangular with a fine line (fields, menus, dialogs). The primary button is the one yellow key with a dark legend; a key that is on, and the selected day, is the dark key; orange means checked, on or focused. Phosphor icons, unless you choose another icon theme.
  - **Claudette**: inspired by Claude. Claude's warm palette, as on claude.com: an ivory page and a sand left sidebar in Light, `#262624` and `#1f1e1d` in Dark, near-black ink, white menus, dialogs and fields (in Dark `#30302e`). Text and the interface in Anthropic Sans, page titles and headings in Anthropic Serif, as Claude sets its replies; both are Anthropic's own fonts and show only where your device has them, otherwise Inter and the embedded Source Serif 4. 16px text on a 24px line, a 28px serif title and serif headings in Claude's weight. Links in Claude's accent blue with a soft underline; clay, Claude's terracotta, for tags, the focused bullet and done tasks; Claude's yellow highlighter. Buttons, fields and menu rows have Claude's 8px corners, menus, popovers and dialogs its 14px corners and soft shadow; the primary button is Claude's clay send button with white text, and switches, checked boxes and focus rings take Claude's blue. For serif page text, set **Font family** to Anthropic Serif, Source Serif 4.

  Quattro, Craft and Things reproduce the previous Roam Studio's themes; Things also follows the Things app wherever the app has a counterpart (Things is a trademark of Cultured Code, and the theme is not affiliated with it). The fonts they bring (iA Writer, Roboto Mono, Inconsolata) are embedded, so they work offline. Every theme's fonts can be chosen with any other theme, see [Fonts](#fonts).

| | Light | Dark |
|---|---|---|
| Quattro | ![Quattro on Roam's help graph, light](screenshots/theme-quattro-light.png) | ![Quattro on Roam's help graph, dark](screenshots/theme-quattro-dark.png) |
| Craft | ![Craft on Roam's help graph, light](screenshots/theme-craft-light.png) | ![Craft on Roam's help graph, dark](screenshots/theme-craft-dark.png) |
| Things | ![Things on Roam's help graph, light](screenshots/theme-things-light.png) | ![Things on Roam's help graph, dark](screenshots/theme-things-dark.png) |
| Minimal | ![Minimal on Roam's help graph, light](screenshots/theme-minimal-light.png) | ![Minimal on Roam's help graph, dark](screenshots/theme-minimal-dark.png) |
| Minimal, macOS | ![Minimal's macOS scheme, light](screenshots/theme-minimal-macos-light.png) | ![Minimal's macOS scheme, dark](screenshots/theme-minimal-macos-dark.png) |
| Minimal, Flexoki | ![Minimal's Flexoki scheme, light](screenshots/theme-minimal-flexoki-light.png) | ![Minimal's Flexoki scheme, dark](screenshots/theme-minimal-flexoki-dark.png) |
| Minimal, Notion | ![Minimal's Notion scheme, light](screenshots/theme-minimal-notion-light.png) | ![Minimal's Notion scheme, dark](screenshots/theme-minimal-notion-dark.png) |
| Minimal, Atom | ![Minimal's Atom scheme, light](screenshots/theme-minimal-atom-light.png) | ![Minimal's Atom scheme, dark](screenshots/theme-minimal-atom-dark.png) |
| Minimal, Ayu | ![Minimal's Ayu scheme, light](screenshots/theme-minimal-ayu-light.png) | ![Minimal's Ayu scheme, dark](screenshots/theme-minimal-ayu-dark.png) |
| Gruvbox, Obsidian style | ![Gruvbox's Obsidian style, light](screenshots/theme-gruvbox-obsidian-light.png) | ![Gruvbox's Obsidian style, dark](screenshots/theme-gruvbox-obsidian-dark.png) |
| Bear | ![Bear on Roam's help graph, light](screenshots/theme-bear-light.png) | ![Bear on Roam's help graph, dark](screenshots/theme-bear-dark.png) |
| Octarine | ![Octarine on Roam's help graph, light](screenshots/theme-octarine-light.png) | ![Octarine on Roam's help graph, dark](screenshots/theme-octarine-dark.png) |
| Octarine, Rosepine Dawn and Dracula | ![Octarine's Rosepine Dawn theme, light](screenshots/theme-octarine-rosepine-dawn-light.png) | ![Octarine's Dracula theme, dark](screenshots/theme-octarine-dracula-dark.png) |
| Kronberg | ![Kronberg on Roam's help graph, light](screenshots/theme-kronberg-light.png) | ![Kronberg on Roam's help graph, dark](screenshots/theme-kronberg-dark.png) |
| Claudette | ![Claudette on Roam's help graph, light](screenshots/theme-claudette-light.png) | ![Claudette on Roam's help graph, dark](screenshots/theme-claudette-dark.png) |

Some themes have settings of their own, in Theme & Appearance:

- **Gruvbox style:** Gruvbox (the default) or Obsidian, shown while Gruvbox is the theme.
- **Gruvbox contrast:** hard, medium (the default) or soft. It sets the main background and only applies to Gruvbox in the Gruvbox style; the Obsidian style has its own backgrounds, and a stored contrast applies again when you switch back.
- **Everforest contrast:** hard, medium (the default) or soft. It sets Everforest's background tones and only applies to Everforest.
- **Minimal light scheme, Minimal dark scheme, Minimal light contrast, Minimal dark contrast** (and **Colorful headings** under Headings): Minimal's options, shown while Minimal is the theme. A heading color you set yourself wins over the colorful one.
- **Octarine light theme, Octarine dark theme:** Octarine's color themes for Light and Dark, shown while Octarine is the theme.

These settings take effect at once, and the Auto, Dark and Light modes work the same for every theme.

Gruvbox is based on the [Gruvbox color scheme](https://github.com/morhetz/gruvbox) by Pavel Pertsev, MIT licensed. Its Obsidian style follows the Obsidian theme ["Obsidian gruvbox"](https://github.com/insanum/obsidian_gruvbox) by insanum (0.2.1, MIT licensed); its colors were captured from Obsidian 1.15.1 with the theme active, and Roam Studio is not affiliated with its author. Catppuccin is based on the [Catppuccin palette](https://github.com/catppuccin/palette) (v1.8.0), MIT licensed; where an official color is too faint to read as text in Roam, the theme uses a slightly darker or lighter shade of it. Everforest is based on the [Everforest color scheme](https://github.com/sainnhe/everforest) by sainnhe, MIT licensed, with the same treatment of faint colors. Solarized is based on [Solarized](https://ethanschoonover.com/solarized/) by Ethan Schoonover, MIT licensed, likewise.

Minimal is based on the [Minimal theme for Obsidian](https://github.com/kepano/obsidian-minimal) by Stephan Ango (kepano), MIT licensed (Copyright © 2020-2026 Stephan Ango); its colors and sizes were captured from Minimal 9.1.4 in Obsidian 1.16.0. If you like it, consider [buying kepano a coffee](https://www.buymeacoffee.com/kepano).

Octarine is inspired by [Octarine](https://octarine.app); Roam Studio's Octarine is not affiliated with or endorsed by Octarine's makers. The names of its color themes are Octarine's labels for its own themes. Its fonts, Karla and Roboto Mono, are under the SIL Open Font License, see `fonts/LICENSES/`.

Bear is inspired by [Bear](https://bear.app) by Shiny Frog; Roam Studio's Bear is not affiliated with or endorsed by Shiny Frog, and "Bear" is their trademark. Its fonts, Nunito Sans and Roboto Mono, are under the SIL Open Font License, see `fonts/LICENSES/`.

Kronberg is inspired by Dieter Rams' product design for Braun (the SK 4, T3 and ET 66) and Vitsœ (the 606 shelving system), and named after Kronberg im Taunus, Braun's home. Its colors were chosen for the theme, not sampled from the products. Roam Studio's Kronberg is not affiliated with or endorsed by Braun, Vitsœ or Dieter Rams. It uses the embedded Hanken Grotesk and Roboto Mono (SIL Open Font License, see `fonts/LICENSES/`).

Claudette is inspired by [Claude](https://claude.ai) by Anthropic; Roam Studio's Claudette is not affiliated with or endorsed by Anthropic, and "Claude" and "Anthropic" are Anthropic's trademarks. Its colors are Claude's warm palette, read from the Claude app's stylesheet (Claude 7.37095.0), which claude.com's design tokens repeat; its shapes follow the Claude app's design system. It contains no Anthropic logo, icon or font: Anthropic Sans and Anthropic Serif are used only if they are installed on your device. It embeds Source Serif 4 (SIL Open Font License, see `fonts/LICENSES/`).

The Lucide icon theme uses icons by [Lucide](https://lucide.dev) (ISC license; icons derived from Feather, MIT license), see `icons/LICENSE-lucide.txt`. The Phosphor icon theme uses icons by [Phosphor Icons](https://phosphoricons.com) (MIT license), see `icons/LICENSE-phosphor.txt`.

## Settings

Roam Studio's settings are in its tab of Roam Depot's settings, in groups you open and close: Theme & Appearance, Typography, Headings, Code, Links, Tags, Dates, Sidebars & Top Bar, Blocks & Content, Mobile and Performance. A group's header shows how many of its settings you changed, and **Reset** sets them back to the theme's defaults. Every change applies at once.

![The Roam Studio settings panel](screenshots/settings-panel.png)

Every customization starts at **Theme default**: the active theme decides, and switching themes keeps only what you changed.

**Line width** (Typography) limits the page and the daily notes to a centered column: narrow (34rem), medium (40rem), wide (50rem) or full. By default, Minimal uses medium, Bear and Octarine use a column of their app's width (533px and 808px), and every other theme uses the full width.

### Links on hover

A link shows at most one line under it, also while you hover it: a link, tag or date with an underline of its own (from the theme or from its **Underline** setting) keeps that line, and so do links inside a block reference, under which the block reference's line runs. **Hover underline** (Links, section Hover) sets what hovering draws under a link without a line of its own: an underline, as Roam does, or nothing, as Craft, Quattro and Things do by default. **Hover underline color** colors a hovered link's line, its own or the hover underline; Theme default keeps each link's underline color.

### Fonts

**Font family** (Typography) and **Heading font** (Headings) offer the text fonts, **Code font** (Code) the monospaced ones. Every font a theme uses is on these lists, so you can choose it with any other theme: Octarine's Karla in Kronberg, say, or Quattro's iA Writer Mono S in Bear. Each menu shows a font's name in that font.

| Text font | Theme that uses it | Where it comes from |
|---|---|---|
| Anthropic Sans, Inter | Claudette | Anthropic Sans from your device (it is Anthropic's own font and ships with no system); where it is missing, Inter, which comes with Roam |
| Anthropic Serif, Source Serif 4 | headings in Claudette | Anthropic Serif from your device (Anthropic's own font); where it is missing, the embedded Source Serif 4 |
| Avenir Next, Nunito Sans | | Avenir Next from your device (Apple devices have it); where it is missing, the embedded Nunito Sans |
| Hanken Grotesk | Kronberg | embedded |
| iA Writer Quattro S | Quattro | embedded |
| Ibarra Real Nova | | embedded; a serif |
| Inter | Blueprint, Gruvbox, Catppuccin, Everforest, Solarized | comes with Roam |
| Karla | Octarine | embedded |
| Lato | | embedded |
| Nunito Sans | Bear | embedded |
| Source Serif 4 | | embedded; a serif |
| System font stack | Minimal; Craft and Things on Apple devices (elsewhere they show Inter) | your device's interface font: San Francisco on Apple devices, Segoe UI on Windows, Roboto on Android |

| Code font | Theme that uses it | Where it comes from |
|---|---|---|
| Fira Code | code blocks in Blueprint, Gruvbox, Catppuccin, Everforest and Solarized | comes with Roam |
| iA Writer Mono S | Quattro | embedded |
| Inconsolata | | embedded |
| Roboto Mono | Craft, Bear, Octarine, Kronberg | embedded |
| SF Mono, Monaco, Inconsolata | Things, Claudette | SF Mono or Monaco from your device (every Mac has Monaco); where both are missing, the embedded Inconsolata |
| System monospace stack | Minimal; inline code in Blueprint, Gruvbox, Catppuccin, Everforest and Solarized | your device's monospaced font: Menlo on Apple devices, Consolas on Windows |

Embedded fonts are part of the extension and load only while a theme or a setting uses them; an open font menu also loads one face of each font it shows, until it closes. Together with Inter and Fira Code, which Roam brings itself, they work offline and look the same on every device. The six choices that start with a font of your device (Anthropic Sans, Anthropic Serif, Avenir Next, SF Mono and Monaco, and the two system stacks) can look different from one device to the next; the settings' descriptions name them. Craft, Things and Minimal reach the system fonts through stacks of their own, so on some systems (Linux, and for Minimal's code font also Windows 11 and Safari) they pick another font than the two system stacks.

The embedded fonts are under the SIL Open Font License 1.1; the license texts are in `fonts/LICENSES/`:

- **iA Writer Quattro S** and **iA Writer Mono S**: © 2018 Information Architects Inc., based on IBM Plex, © 2017 IBM Corp.
- **Nunito Sans**: © 2016 The Nunito Sans Project Authors.
- **Ibarra Real Nova**: © 2007 The Ibarra Real Nova Project Authors.
- **Lato**: © 2010–2014 tyPoland Łukasz Dziedzic.
- **Karla**: © 2019 The Karla Project Authors.
- **Hanken Grotesk**: © 2021 The Hanken Grotesk Project Authors.
- **Source Serif 4**: © 2014–2023 Adobe, with Reserved Font Name "Source".
- **Inconsolata**: © 2006 The Inconsolata Project Authors.
- **Roboto Mono**: © 2015 The Roboto Mono Project Authors.

### Export and import

**Export** at the top of the settings saves your customization: as a `.json` file (**Download file**) or as text (**Copy to clipboard**). An export holds only the settings you changed, not which groups are open.

**Import** takes such a file or pasted text. Before anything changes, it shows how many settings get a new value and how many go back to their default, and lists entries it skips (an unknown setting or an invalid value). **Apply** replaces your whole customization: settings the export does not name go back to their default, so the result looks exactly like the exported one. Use it to move a look to another graph or device, or to keep a copy before you experiment. Settings of the previous Roam Studio version (`css-…`) cannot be imported.

### Colors

Colors for headings, links, underlines, tags and dates come from a picker: **Theme default**, **Theme accent**, or one of 18 color families (rose to gray) in seven shades. A color you pick for Light gets its counterpart for Dark (shade 1000 − N of the same family), and every swatch shows both halves. Hovering a swatch previews it on the group's samples, which show the elements in Light and Dark side by side; Escape or moving away restores them. A text color with less than 4.5:1 contrast against the page background gets a warning, but you can still use it.

## Modules

Optional tweaks you switch on in the settings, grouped like the settings panel:

- **Sidebars & Top Bar:** hide logo, hide shortcuts heading, hide sidebar icons, masonry sidebar, remove sidebar borders, remove top bar borders, centered search, enhanced search.
- **Blocks & Content:** bullet effects, subtle controls, more room (hide the bullets of empty blocks), strike done todos, dynamic image sizes, dynamic PDF sizes, remove log page minimum height.
- **Mobile:** mobile caret, mobile sidebar.
- **Performance:** disable animations.
- **Headings, Code, Dates:** advanced heading spacing, hide line numbers, no line break within dates.

The **icon theme** can be Roam's BlueprintJS icons, [Lucide](https://lucide.dev) or [Phosphor](https://phosphoricons.com). Its Theme default is Lucide in Octarine, whose app draws its icons with Lucide, Phosphor in Kronberg, whose flat round keys it suits, and Roam's BlueprintJS icons in every other theme; an icon theme you choose stays under every theme. Phosphor's weight follows the theme: light in Quattro and Things, regular in the others. Lucide replaces Feather, which is no longer maintained; a Feather choice from an earlier version shows Lucide. **Date icons** add a calendar icon before links to daily notes, in the style of the chosen icon theme. **Collapsed bullets** sets how a collapsed block's bullet stands out in every theme: with a ring around it (as in Quattro, Craft and Things) or by intensity, with open bullets fainter (as in Blueprint and Gruvbox).

Every module is off until you switch it on, and a module that is off costs nothing. Every font Roam Studio offers works offline: it is embedded, comes with Roam (Inter, Fira Code) or is a font of your device, see [Fonts](#fonts).

## Requirements

Roam Studio uses the CSS `light-dark()` function for its colors. It needs a current browser engine: Chromium 123+ (the Roam desktop app, Chrome, Edge), Safari 17.5+ (including iOS/iPadOS 17.5+), or Firefox 120+. On older engines, parts of the theme stay uncolored.

## Feature Requests, Bugs, and Feedback

If you have an idea for a new feature or find a bug (e.g., un-themed components in Roam, unusable plugins), file it under [Issues](https://github.com/rcvd/RoamStudio/issues) with a short description and a screenshot.

If you have any additional comments or suggestions, please feel free to send them to [alex@goedel.io](mailto:alex@goedel.io).

## If you want to support my work

- [Become a GitHub Sponsor](https://github.com/sponsors/rcvd)
- [Buy Me a Coffee](https://www.buymeacoffee.com/rcvdio)
- [Become a supporter on gödel.io](https://www.goedel.io/subscribe?utm_medium=web&utm_source=subscribe-widget&utm_content=47299057)
- [Flattr](https://flattr.com/@rcvd)
- [Paypal](https://paypal.me/rcvd)
