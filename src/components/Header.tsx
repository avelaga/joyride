import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';
import { ArrowLeftIcon } from './Icon';

export interface AppHeaderProps extends HTMLAttributes<HTMLElement> {
  /** The product's name or wordmark, usually a link home. */
  brand: ReactNode;
  /** The main navigation: Links or Tabs. Moves to its own row on phones. */
  nav?: ReactNode;
  /** A background state beside the brand: a StatusIndicator ("Building", "Private view"). */
  status?: ReactNode;
  /** Controls at the far end: a ThemeToggle, a Log out button. */
  actions?: ReactNode;
  /** Stays at the top while the page scrolls, on a solid fill. */
  sticky?: boolean;
}

/**
 * The bar across the top of an app: brand, navigation, status and actions. Not abhi.work's
 * floating, inverting header: a plain bar for tools, with a dotted rule beneath it.
 *
 * @example
 * <AppHeader brand={<Link href="/">Dime</Link>} nav={<TabList…/>} actions={<ThemeToggle />} sticky />
 */
export const AppHeader = forwardRef<HTMLElement, AppHeaderProps>(function AppHeader(
  { brand, nav, status, actions, sticky, className, ...rest },
  ref,
) {
  return (
    <header {...rest} ref={ref} className={cx('jr-app-header', sticky && 'jr-app-header--sticky', className)}>
      <div className="jr-app-header-start">
        <div className="jr-app-header-brand">{brand}</div>
        {status && <div className="jr-app-header-status">{status}</div>}
      </div>
      {nav && <div className="jr-app-header-nav">{nav}</div>}
      {actions && <div className="jr-app-header-actions">{actions}</div>}
    </header>
  );
});

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The page's title, in the display face. */
  title: ReactNode;
  /** A link up a level: `{ label: 'Posts', href: '/' }` shows "← Posts". */
  back?: { label: ReactNode; href: string };
  /** The link component for `back`, e.g. Next.js `Link`. Default `a`. */
  linkAs?: ElementType;
  /** Beside the title: Badges for its state ("Draft", "Private"), or a MetaLine. */
  meta?: ReactNode;
  /** One sentence under the title. */
  description?: ReactNode;
  /** The page's own actions, at the far end: Publish, Save draft. */
  actions?: ReactNode;
  /** The title's heading level. Default `h1`. */
  headingLevel?: 'h1' | 'h2';
}

/**
 * The top of a page inside an app: a way back, the title, its state, and its actions.
 *
 * @example
 * <PageHeader back={{ label: 'Posts', href: '/' }} title="Editing: Night drives"
 *   meta={<Badge>Draft</Badge>} actions={<Button variant="primary">Publish</Button>} />
 */
export const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(function PageHeader(
  { title, back, linkAs: LinkComponent = 'a', meta, description, actions, headingLevel: Heading = 'h1', className, ...rest },
  ref,
) {
  return (
    <header {...rest} ref={ref} className={cx('jr-page-header', className)}>
      {back && (
        <LinkComponent href={back.href} className="jr-page-header-back">
          <ArrowLeftIcon />
          {back.label}
        </LinkComponent>
      )}
      <div className="jr-page-header-row">
        <div className="jr-page-header-heading">
          <Heading className="jr-type-display-lg jr-page-header-title">{title}</Heading>
          {meta && <div className="jr-page-header-meta">{meta}</div>}
        </div>
        {actions && <div className="jr-page-header-actions">{actions}</div>}
      </div>
      {description && <p className="jr-type-lede jr-page-header-description">{description}</p>}
    </header>
  );
});

export interface SectionHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The section's name, in the display face's capitals. */
  title: ReactNode;
  /** On the right: a MetaLine, a count. */
  meta?: ReactNode;
  /** One control at the far end: "Select roll", "Show all". */
  action?: ReactNode;
  /** Sticks to the top while its section scrolls past, on a solid fill. */
  sticky?: boolean;
  /** Offset from the top when sticky, e.g. the app header's height. */
  stickyTop?: string | number;
  /** The title's heading level. Default `h2`. */
  headingLevel?: 'h2' | 'h3' | 'h4';
}

/**
 * The site's title bar, made general: a dotted rule on top, the title on the left, meta and
 * an action on the right. Heads a group in a long list: a roll of photos, a month of spending.
 *
 * @example
 * <SectionHeader title="Roll 42" meta={<MetaLine>Portra 400{'36 frames'}</MetaLine>} sticky />
 */
export const SectionHeader = forwardRef<HTMLElement, SectionHeaderProps>(function SectionHeader(
  { title, meta, action, sticky, stickyTop, headingLevel: Heading = 'h2', className, style, ...rest },
  ref,
) {
  return (
    <header
      {...rest}
      ref={ref}
      className={cx('jr-section-header', sticky && 'jr-section-header--sticky', className)}
      style={sticky && stickyTop != null ? { top: stickyTop, ...style } : style}
    >
      <Heading className="jr-type-title jr-section-header-title">{title}</Heading>
      {(meta || action) && (
        <div className="jr-section-header-side">
          {meta}
          {action}
        </div>
      )}
    </header>
  );
});
