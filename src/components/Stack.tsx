import { forwardRef, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { tokens } from '../tokens';
import { cx } from '../utils';

/** A space token's name (a named job, like `nav-gap`), or any CSS length. */
export type Space = keyof typeof tokens.space | (string & {}) | number;

function space(value: Space | undefined): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value === 'number') return `${value}px`;
  return value in tokens.space ? tokens.space[value as keyof typeof tokens.space] : value;
}

export interface StackProps extends HTMLAttributes<HTMLElement> {
  /** `column` (default) or `row`. */
  direction?: 'column' | 'row';
  /**
   * The gap between children: a space token by its job (`'nav-gap'`, `'panel-y'`, `'field-gap'`)
   * or a length (`16`, `'2rem'`). There's no spacing scale; pick the job that matches.
   */
  gap?: Space;
  /** align-items. */
  align?: CSSProperties['alignItems'];
  /** justify-content. */
  justify?: CSSProperties['justifyContent'];
  /** Let a row wrap onto more lines. */
  wrap?: boolean;
  /** Element to render. Default `div`. */
  as?: ElementType;
  children?: ReactNode;
}

/**
 * Children in a line, column or row, with one gap between them. Spacing between siblings
 * belongs to the parent's gap, never to the children's margins.
 *
 * @example
 * <Stack direction="row" gap="nav-gap" wrap>…</Stack>
 */
export const Stack = forwardRef<HTMLElement, StackProps>(function Stack(
  { direction = 'column', gap, align, justify, wrap, as: Component = 'div', className, style, ...rest },
  ref,
) {
  return (
    <Component
      {...rest}
      ref={ref}
      className={cx('jr-stack', className)}
      style={{
        flexDirection: direction,
        gap: space(gap),
        alignItems: align,
        justifyContent: justify,
        flexWrap: wrap ? 'wrap' : undefined,
        ...style,
      }}
    />
  );
});

export interface GridProps extends HTMLAttributes<HTMLElement> {
  /**
   * A fixed number of equal columns. Use `minItem` instead for a grid that fits as many
   * columns as there's room for.
   */
  columns?: number;
  /** Each item's minimum width; the grid fits as many columns as fit (auto-fit). E.g. `'280px'`. */
  minItem?: string;
  /** The gap between cells: a space token by its job, or a length. */
  gap?: Space;
  /** align-items. */
  align?: CSSProperties['alignItems'];
  /** Element to render. Default `div`. */
  as?: ElementType;
  children?: ReactNode;
}

/**
 * Children in a grid of equal columns, either a fixed count or as many as fit. Items keep the
 * same edges and padding, so rows line up.
 *
 * @example
 * <Grid minItem="280px" gap="panel-x">…</Grid>
 */
export const Grid = forwardRef<HTMLElement, GridProps>(function Grid(
  { columns, minItem, gap, align, as: Component = 'div', className, style, ...rest },
  ref,
) {
  const template = minItem
    ? `repeat(auto-fit, minmax(min(${minItem}, 100%), 1fr))`
    : columns
      ? `repeat(${columns}, minmax(0, 1fr))`
      : undefined;
  return (
    <Component
      {...rest}
      ref={ref}
      className={cx('jr-grid', className)}
      style={{ gridTemplateColumns: template, gap: space(gap), alignItems: align, ...style }}
    />
  );
});

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  /** Element to render. Default `div`; use `main`, `section`, `header` or `footer` as fits. */
  as?: ElementType;
  children?: ReactNode;
}

/**
 * The one content column: `content-max` (1360px) wide, centred, with the gutter at its sides.
 * Everything readable lives in it. Backgrounds, the dot grid and full-bleed media run edge to
 * edge outside it, so put those on a parent and this inside.
 *
 * @example
 * <section style={{ background: 'var(--jr-color-surface)' }}><Container>…</Container></section>
 */
export const Container = forwardRef<HTMLElement, ContainerProps>(function Container(
  { as: Component = 'div', className, ...rest },
  ref,
) {
  return <Component {...rest} ref={ref} className={cx('jr-container', className)} />;
});
