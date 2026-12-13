# joyride

The design system behind [abhi.work](https://abhi.work): design tokens and React components for a flat, dark, grayscale interface. The work (photos, video, music) supplies the colour and drama, so the interface stays calm. Anything that stands out does so by contrast, never by colour.

```bash
npm install joyride
```

```jsx
import 'joyride/styles.css';
import { Button, Link, Label, MetaLine, Marker, TextField, Divider, Panel } from 'joyride';

<Button variant="primary">Shop merch</Button>
<Button href="https://github.com/avelaga/pebble" external>View on GitHub</Button>
```

React 18 or later. The bundle is marked `'use client'`, so it imports cleanly into Next.js server components. `Button` and `Link` take `as={NextLink}` for client-side navigation.

## What's in it

**Tokens.** Colour, type, space, line, motion and opacity, in the [W3C Design Tokens](https://tr.designtokens.org/format/) format under `tokens/`. They compile to `--jr-*` CSS custom properties and to `tokens` (var references) and `values` (raw values) in JS.

```js
import { tokens, values } from 'joyride';
tokens.color.text.muted; // 'var(--jr-color-text-muted)'
values.color.bg;         // '#0e0e0e', for a canvas or anything CSS can't reach
```

Type styles are classes: `.jr-type-title`, `.jr-type-label`, `.jr-type-body-long` and so on.

**Components.** Interactive ones are built on [Radix Primitives](https://www.radix-ui.com/primitives), so focus, keyboard and screen reader behaviour come tested.

| Group | Components |
|---|---|
| Actions and text | `Button`, `IconButton`, `Link`, `Label`, `MetaLine`, `Marker`, `Badge`, `Chip`, `ToggleChip`, `ChipGroup`, `Kbd` |
| Forms | `TextField`, `Checkbox`, `Switch`, `RadioGroup`, `Select`, `Combobox`, `TagInput`, `DateField`, `MonthField`, `DateRangeField`, `PeriodStepper`, `FileDrop`, `FileResults`, `ImagePicker` |
| Overlays | `Dialog`, `Sheet`, `Popover`, `Tooltip`, `Menu`, `Toast`, `ConfirmDialog`, `PromptDialog`, `useConfirm`, `usePrompt`, `Lightbox` |
| Feedback | `Banner`, `StatusIndicator`, `Spinner`, `Progress`, `Skeleton`, `EmptyState`, `RelativeTime` |
| Navigation | `AppHeader`, `PageHeader`, `SectionHeader`, `Tabs`, `Accordion`, `Breadcrumb`, `Pagination`, `Pager`, `Toolbar`, `ToggleButton`, `BulkActionBar`, `FloatingAction`, `ThemeToggle` |
| Data | `Table` (sort, select, expand, row actions, phone stacking), `Stat`, `Delta`, `Meter`, `DescriptionList`, `Legend` |
| Media and text | `Card`, `Image`, `JustifiedGallery`, `Prose` |
| Layout | `Container`, `Stack`, `Grid`, `Divider`, `Panel` |
| Hooks | `useMode`, `useHotkeys`, `useLocalPreference`, `useSwipe`, `useDragSelect`, `useMeasure`, `useInvertSweep` |
| Utilities | `formatMoney`, `formatPercent`, `formatCompact`, `formatDelta`, `formatMonth`, `formatDuration`, `formatRelative` |
| Icons | 49, in 1px strokes: arrows, chevrons, status, files, editor, view density |

Overlays render in a portal on `<body>`, so they take the theme and mode set on `<html>`.

**Optional add-ons**, with their own entry points so a project that doesn't use them never installs their libraries:

| Import | What | Needs |
|---|---|---|
| `joyride/charts` | `BarChart`, `StackedBarChart`, `LineChart`, `ChartTooltip`, `ChartPatterns`, `useChartTheme` | `recharts` 2.x |
| `joyride/editor` | `RichTextEditor`, `EditorToolbar` | `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-image`, `@tiptap/pm` 3.x |

**Themes, modes and density.** Joyride is one set of components and token names; a theme gives them a project's look. Each theme has a dark and a light mode, and any element can be compact.

| Theme | For | Look |
|---|---|---|
| **Halftone** (default) | abhi.work | Grayscale, one dotted line, square corners. Dark is V3; light takes its cues from V2's white site. |
| **Spool** | the film archive | Warm paper and ink, solid hairlines, pill chips, a safelight accent. |
| **Pebble** | the CMS | Nimbus Sans, the dotted line, 4–6px corners, meaning colours. |
| **Dime** | the spending analyser | Quiet neutrals, rounded cards, a blue accent, a seven-colour chart palette. |

```html
<html data-jr-theme="spool" data-jr-mode="auto" data-jr-density="compact">
```

All three attributes work on any element. Put the `modeScript` export in a `<script>` in `<head>` so the stored mode applies before first paint. A theme is a folder in `tokens/themes/<name>/` (`dark.json`, `light.json`, `theme.json`); see **Foundations / Themes** in Storybook.

| Import | What |
|---|---|
| `joyride` | Components, icons, `tokens`, `values`, `breakpoints`, `themes`, `EXTERNAL_ARROW` |
| `joyride/styles.css` | Tokens, type classes and component styles |
| `joyride/tokens.css` | Tokens and type classes only |
| `joyride/tokens/base.json`, `joyride/tokens/themes/halftone/dark.json`, `.../light.json` | The source tokens |

## Fonts

The package ships no font files. Nimbus Sans and Akzidenz-Grotesk are licensed to abhi.work, not to this package, so declare `@font-face` for these family names yourself. Without them, the fallbacks (Helvetica Neue, Arial, Georgia) show.

| Family name | Face | Used for |
|---|---|---|
| `Nimbus-Sans-BolIta` | Nimbus Sans L Bold Italic | Headlines, titles, footer links |
| `Nimbus-Sans-Bol` | Nimbus Sans L Bold | A card's own link |
| `Berthold-Akzidenz-Grotesk-Light-Extended` | Akzidenz-Grotesk Light Extended | Body and interface |
| `Basteleur-Moonlight` | Basteleur Moonlight (SIL OFL) | The name |

Declare each at `font-weight: normal`. Joyride sets the body at 700 on purpose: only the Light face exists, and the browser's faux bold is the look.

## Principles

- **The work is loud; the interface is calm.**
- **No accent colour.** The primary action is a solid light fill among dotted outlines.
- **One line**, 1px dotted. Square everything. No shadows, gradients or rounded cards. Focus is the one solid line.
- **Alignment is sacred.** Text keeps one left edge; effects bleed into the margin instead.
- **Slow, purposeful motion.** 0.7s fades. Nothing moves to decorate, and nothing moves under `prefers-reduced-motion`.
- **Labels say what things are**, not where they sit.

## Development

```bash
npm install
npm run fonts       # copies abhi.work's fonts for Storybook (from ../portfolio/public/fonts, gitignored)
npm run storybook   # docs and every component, on localhost:6006
npm test
npm run build       # tokens, then dist/ via tsup
```

Edit tokens in `tokens/*.json`, never in `src/styles/tokens.css` or `src/tokens.ts`: `npm run tokens` regenerates both.

## History

- **0.1 (2021)** packaged two components from the site's first version, `SideNav` and `SquareButton`.
- **V2** was never packaged. Its fonts, dotted line, 0.7s fades and sending pink carried into V3.
- **1.0 (2026)** rebuilds Joyride from V3. See [CHANGELOG.md](CHANGELOG.md).

## License

MIT, for the code. The fonts named above keep their own licenses.
