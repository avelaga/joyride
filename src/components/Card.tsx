import { forwardRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { useInvertSweep } from '../hooks/useInvertSweep';
import { cx } from '../utils';
import { Link } from './Link';

export interface CardLink {
  /** The link's words, e.g. "Visit the site", "Read the write-up". */
  label: string;
  href: string;
  /** Opens in a new tab and adds ↗︎. */
  external?: boolean;
}

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The card's name, in the display face, in capitals. */
  title: string;
  /** Right end of the title bar: usually a MetaLine ("Photo · 2018–19") or a Marker. */
  meta?: ReactNode;
  /** Makes the title a link. The title, not the whole card, is the link, so it has a clear name. */
  href?: string;
  /** The title link opens in a new tab and shows ↗︎. */
  external?: boolean;
  /** The link component for `href`, e.g. Next.js `Link`. Default `a`. */
  linkAs?: ElementType;
  /** A photo, video or graphic. It fills a frame of `ratio`. */
  media?: ReactNode;
  /** The media frame's shape. Default `"3 / 2"`, the home cards' shape. */
  ratio?: string | number;
  /** The card's own link under the description, as a strong Link. */
  link?: CardLink;
  /** Heading level for the title. Default `h3`. */
  headingLevel?: 'h2' | 'h3' | 'h4';
  /** The description: one or two plain sentences. Set in `text-muted`. */
  children?: ReactNode;
}

/**
 * The abhi.work home card: a dotted outline on a solid page-colour fill, a title bar with
 * the invert sweep on hover (and on keyboard focus of the title), then the media and a
 * short description. Media and text sit side by side when the card is wide (720px+, by
 * container query) and stack when it's narrow.
 *
 * @example
 * <Card title="Miami Vice Fever Dream" href="/miamivice" meta={<MetaLine>Photo{'2018–19'}</MetaLine>}
 *   media={<Image src="/images/miami-01.jpg" alt="A Testarossa at night" />}
 *   link={{ label: 'See the photos', href: '/miamivice' }}>
 *   A year of photos made to look like the show.
 * </Card>
 */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { title, meta, href, external, linkAs, media, ratio = '3 / 2', link, headingLevel: Heading = 'h3', className, children, ...rest },
  ref,
) {
  const sweep = useInvertSweep();
  const hasBody = media != null || children != null || link != null;

  return (
    <article {...rest} ref={ref} className={cx('jr-card', className)}>
      <div className="jr-card-bar" {...sweep.handlers}>
        <span {...sweep.barProps} />
        <Heading className="jr-card-title jr-type-title">
          {href ? (
            <Link
              as={linkAs}
              href={href}
              external={external}
              variant="inline"
              className="jr-card-title-link"
              onFocus={() => sweep.show(true)}
              onBlur={sweep.hide}
            >
              {title}
            </Link>
          ) : (
            title
          )}
        </Heading>
        {meta != null && <div className="jr-card-meta">{meta}</div>}
      </div>
      {hasBody && (
        <div className={cx('jr-card-body', media == null && 'jr-card-body--text')}>
          {media != null && (
            <div className="jr-card-media" style={{ aspectRatio: String(ratio) }}>
              {media}
            </div>
          )}
          {(children != null || link != null) && (
            <div className="jr-card-text">
              {children != null && <div className="jr-card-description">{children}</div>}
              {link && (
                <Link variant="strong" href={link.href} external={link.external} aria-label={`${link.label}: ${title}`}>
                  {link.label}
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
});
