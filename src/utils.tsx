/** Joins class names, skipping falsy ones. */
export function cx(...names: Array<string | false | null | undefined>): string {
  return names.filter(Boolean).join(' ');
}

/**
 * The external-link arrow, ↗ followed by U+FE0E. Without the variation selector,
 * iOS draws it as an emoji. Use this constant; never type the arrow.
 */
export const EXTERNAL_ARROW = '↗︎';

/** The arrow for a link that leaves the site, plus words for screen readers. */
export function ExternalMark() {
  return (
    <>
      <span aria-hidden="true">{EXTERNAL_ARROW}</span>
      <span className="jr-visually-hidden"> (opens in a new tab)</span>
    </>
  );
}

export const externalProps = { target: '_blank', rel: 'noopener noreferrer' } as const;
