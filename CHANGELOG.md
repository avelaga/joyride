# Changelog

## 1.0.0-alpha.0 (unreleased)

A rebuild from abhi.work V3. Nothing from 0.1 carries over.

### Breaking
- Removed `SideNav` and `SquareButton`, the components from the site's first version.
- Requires React 18 or later (0.1 targeted React 17).
- No longer ships font files. Consumers declare `@font-face` for the families listed in the README.

### Added
- Design tokens in the W3C format (`tokens/`), compiled to `--jr-*` CSS custom properties, `.jr-type-*` classes, and typed `tokens` and `values` exports.
- Themes, each with dark and light modes (`data-jr-mode="dark" | "light" | "auto"`). Halftone (V3) is the first theme and dark its default mode; Halftone light takes its cues from V2's white site.
- Colour roles for future themes: `accent` (the text colour in Halftone) and `status.success | warning | danger | info` (grayscale in Halftone, told apart by word and icon).
- Layer (z-index), breakpoint and icon-size tokens, and the `breakpoints` export.
- Form controls on Radix Primitives: `Checkbox` (with indeterminate), `Switch`, `RadioGroup` (list, and segmented like the merch size picker), `Select`, and `IconButton`. Radios keep square boxes and mark the choice with the system's one round shape, the dot.
- Overlays on Radix: `Dialog`, `Sheet`, `Popover`, `Tooltip`, `Menu` (with checkbox, radio, label, separator and submenu items) and `Toast` (`ToastProvider`, `useToast`). Layers separate from the page by a solid fill and the dotted line, never a shadow. Toast status is a word (Done, Warning, Error, Note), never colour alone.
- Navigation: `Tabs`, `Accordion`, `Breadcrumb`, `Pagination`. Current is shown as on the site's nav, by brightness and a line, never colour.
- Display: `Card` (with the site's invert sweep on its title bar), `Image` (fades in once loaded; `priority` skips the fade), `Badge`, `Table`, `Spinner` (three squares stepping, not a spinning circle), `Progress`, `Skeleton` (a static dotted frame, not a shimmer: nothing pops in half-drawn) and `EmptyState`. The `useInvertSweep` hook is exported for other surfaces.
- Layout: `Stack`, `Grid`, `Container`. Gaps take a space token by its job name, or any length.
- Themes for Spool, Pebble and Dime, from each project's own values. Radius, line style, font families and weights by role are now theme settings, so one component set takes each project's look.
- Compact density (`data-jr-density="compact"`), status fill and line shades, delta roles (good and bad, decoupled from up and down), an eight-step chart palette, a monospace font, `label-mono`, `code`, `numeric` and `numeric-display` type styles, and spin and pulse animations.
- Cross-project components: `Chip`, `ToggleChip`, `ChipGroup` (folds overflow into "+N"), `TagInput`, `Toolbar`, `ToggleButton`, `BulkActionBar`, `Kbd`, `ThemeToggle`, `Banner`, `StatusIndicator`, `ConfirmDialog`, `PromptDialog` with promise-based `useConfirm` and `usePrompt`, `FileDrop`, `FileResults`, `ImagePicker`, `Pager`, `DescriptionList`, `AppHeader`, `PageHeader`, `SectionHeader`, `Combobox`, `RelativeTime`. Hooks: `useMode` (with `modeScript`), `useHotkeys`, `useLocalPreference`.
- Data: `Stat`, `StatGroup`, `Delta` (with `invert`, for spending), `Meter`, `DateField`, `MonthField`, `DateRangeField`, `PeriodStepper`, `Legend`, and money, percent, delta, month and duration formatters.
- Media: `Lightbox`, `JustifiedGallery` (virtualised, sectioned, selectable), `FloatingAction`, and `useSwipe`, `useDragSelect`, `useMeasure`.
- `Prose`, for long-form content.
- Optional add-ons with their own entry points: `joyride/charts` (Recharts 2) and `joyride/editor` (Tiptap 3).
- Upgrades: `Table` sorts, selects, expands, takes row actions and stacks on phones; `TextField` takes prefixes and suffixes, counts, auto-grow, search with clear, password reveal and monospace; `Button` and `IconButton` gain `small` and `tone="danger"`; IconButton shows its label as a tooltip; `Select` takes groups; `Badge` counts; `Dialog` has a bare variant; `Pagination` a compact one; `Checkbox` reveals `details` when checked.
- 49 icons in 1px strokes.
- Components: `Button`, `Link`, `Label`, `MetaLine`, `Marker`, `TextField`, `Divider`, `Panel`.
- A solid keyboard focus ring on every interactive component.
- A pressed state on both button variants (the site's secondary button had none): instant on press, fading back on release, with the label dimmed (`color.pressed`, `color.primary.on-pressed`). Disabled and pending buttons ignore hover and press.
- TypeScript types, ESM and CommonJS builds, and Storybook docs.

## 0.1.4 (2022-01-01)

`SideNav` and `SquareButton`.
