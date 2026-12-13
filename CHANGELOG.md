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
- Ten icons in 1px strokes: check, four chevrons, close, plus, minus, arrow right and arrow up-right.
- Components: `Button`, `Link`, `Label`, `MetaLine`, `Marker`, `TextField`, `Divider`, `Panel`.
- A solid keyboard focus ring on every interactive component.
- A pressed state on both button variants (the site's secondary button had none): instant on press, fading back on release, with the label dimmed (`color.pressed`, `color.primary.on-pressed`). Disabled and pending buttons ignore hover and press.
- TypeScript types, ESM and CommonJS builds, and Storybook docs.

## 0.1.4 (2022-01-01)

`SideNav` and `SquareButton`.
