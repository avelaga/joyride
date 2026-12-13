// Docs-only helpers: render token tables straight from tokens/, so the docs can't drift
// from the values. Not exported from the package.
import base from '../../tokens/base.json';
import dark from '../../tokens/themes/halftone/dark.json';
import light from '../../tokens/themes/halftone/light.json';
import * as Icons from '../components/Icon';

type Node = { $value?: unknown; $description?: string; $type?: string; [key: string]: unknown };
type Row = { path: string[]; type?: string; value: unknown; description?: string };

function flatten(node: Node, path: string[] = [], type?: string): Row[] {
  const t = (node.$type as string | undefined) ?? type;
  if ('$value' in node) return [{ path, type: t, value: node.$value, description: node.$description }];
  return Object.entries(node)
    .filter(([k]) => !k.startsWith('$'))
    .flatMap(([k, child]) => flatten(child as Node, [...path, k], t));
}

const cssVar = (path: string[]) => '--jr-' + path.filter((s) => s !== 'default').join('-');
const show = (v: unknown) => (Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? JSON.stringify(v) : String(v));

const cell: React.CSSProperties = {
  padding: '12px 16px 12px 0',
  borderTop: '1px dotted var(--jr-color-line-soft)',
  verticalAlign: 'top',
  textAlign: 'left',
};
const code: React.CSSProperties = { fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 12, whiteSpace: 'nowrap' };

function Table({ rows, head, lead }: { rows: Row[]; head?: string[]; lead?: (r: Row) => React.ReactNode[] }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, lineHeight: 1.5 }}>
        <thead>
          <tr>
            {head?.map((h) => (
              <th key={h} style={cell}>
                {h}
              </th>
            ))}
            <th style={cell}>Token</th>
            <th style={cell}>Value</th>
            <th style={cell}>Use</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.path.join('.')}>
              {lead?.(r).map((node, i) => (
                <td key={i} style={{ ...cell, width: 56 }}>
                  {node}
                </td>
              ))}
              <td style={cell}>
                <code style={code}>{cssVar(r.path)}</code>
              </td>
              <td style={cell}>
                <code style={code}>{show(r.value)}</code>
              </td>
              <td style={{ ...cell, minWidth: 260 }}>{r.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// A swatch painted with the token's own variable, inside an element set to one mode, so each
// column shows that mode's value whatever the page is in.
function Swatch({ path, mode }: { path: string[]; mode: 'dark' | 'light' }) {
  return (
    <div
      data-jr-mode={mode}
      style={{ width: 40, height: 40, background: 'var(--jr-color-bg)', border: '1px dotted var(--jr-color-line-soft)', display: 'grid', placeItems: 'center' }}
    >
      <div style={{ width: 28, height: 28, background: `var(${cssVar(path)})` }} />
    </div>
  );
}

/** Halftone's colour roles, with a swatch in each mode. Values and notes are dark mode's. */
export function ColourTable({ mode = 'dark' }: { mode?: 'dark' | 'light' }) {
  const source = mode === 'dark' ? dark : light;
  const rows = flatten((source as Node).color as Node, ['color']);
  return <Table rows={rows} head={['Dark', 'Light']} lead={(r) => [<Swatch path={r.path} mode="dark" />, <Swatch path={r.path} mode="light" />]} />;
}

/** Any group of base tokens. */
export function BaseTable({ group }: { group: keyof typeof base }) {
  const node = (base as unknown as Record<string, Node>)[group];
  return <Table rows={flatten(node, [group])} />;
}

/** Every type style, set in its own class with its sample. */
export function TypeSpecimen() {
  const rows = flatten((base as unknown as Record<string, Node>).type, ['type']);
  const samples: Record<string, string> = {
    'display-xl': 'say hi to me in realtime',
    'display-lg': 'Biorce Design System',
    title: 'Miami Vice Fever Dream',
    lede: 'hi, welcome to my site. clicking this button runs an animation on the led strip at my desk',
    body: 'Photos from a year of driving the coast at night.',
    'body-long': 'Before it, each product drifted its own way. I built the system from scratch.',
    nav: 'Portfolio',
    label: 'Featured work',
    meta: 'Photo · 2018–19',
    footer: 'Instagram',
    'link-strong': 'Visit the site',
    logo: 'Abhi Velaga',
    button: 'View on GitHub',
    'button-large': 'HELLO',
  };
  return (
    <div style={{ display: 'grid' }}>
      {rows.map((r) => {
        const name = r.path.slice(1).join('-');
        return (
          <div key={name} style={{ borderTop: '1px dotted var(--jr-color-line-soft)', padding: '20px 0', display: 'grid', gap: 8 }}>
            <code style={{ ...code, color: 'var(--jr-color-text-muted)' }}>
              .jr-type-{name} · {r.description}
            </code>
            <div className={`jr-type-${name}`} style={{ color: 'var(--jr-color-text)' }}>
              {samples[name] ?? name}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Every icon at each size, with its name and job. */
export function IconGallery() {
  const entries = Object.entries(Icons).filter(([name]) => name.endsWith('Icon')) as [string, typeof Icons.CheckIcon][];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 0 }}>
      {entries.map(([name, Icon]) => (
        <div key={name} style={{ borderTop: '1px dotted var(--jr-color-line-soft)', padding: '20px 16px 20px 0', display: 'grid', gap: 12, color: 'var(--jr-color-text)' }}>
          <div style={{ display: 'flex', alignItems: 'end', gap: 16 }}>
            <Icon size="sm" />
            <Icon size="md" />
            <Icon size="lg" />
          </div>
          <code style={code}>{name}</code>
        </div>
      ))}
    </div>
  );
}
