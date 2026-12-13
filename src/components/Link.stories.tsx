import type { Meta, StoryObj } from '@storybook/react';
import { Link } from './Link';

const meta = {
  title: 'Components/Link',
  component: Link,
  args: { href: '#', children: 'one file' },
  argTypes: { variant: { control: 'inline-radio', options: ['inline', 'strong', 'nav', 'footer'] } },
  parameters: {
    docs: {
      description: {
        component:
          'A text link in one of four voices. Links are told apart by underline, case and face, never by colour. Name the destination ("Resume", "Storybook"), not the action ("click here"). Pass `as={NextLink}` to render through Next.js.',
      },
    },
  },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Inside running text: a faint underline that brightens on hover. */
export const Inline: Story = {
  render: (args) => (
    <p className="jr-type-body-long" style={{ maxWidth: 620, color: 'var(--jr-color-text-body)', margin: 0 }}>
      Every component is documented for agents too, in the{' '}
      <Link href="#" external>
        Storybook
      </Link>
      , and the tokens live in <Link {...args} />.
    </p>
  ),
};

/** A card's own link. */
export const Strong: Story = { args: { variant: 'strong', external: true, children: 'Visit the site' } };

/** The current page is white and underlined, with aria-current="page". */
export const Nav: Story = {
  render: () => (
    <nav style={{ display: 'flex', gap: 'var(--jr-space-nav-gap)' }}>
      <Link variant="nav" href="#">
        About
      </Link>
      <Link variant="nav" href="#" current>
        Merch
      </Link>
      <Link variant="nav" href="#">
        Say hi
      </Link>
    </nav>
  ),
};

export const Footer: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 32px' }}>
      {['YouTube', 'Instagram', 'Spotify', 'Resume', 'This site'].map((l) => (
        <Link key={l} variant="footer" href="#">
          {l}
        </Link>
      ))}
    </div>
  ),
};
