import type { Meta, StoryObj } from '@storybook/react';
import { Prose } from './Prose';

const post = `
<h1>Building a design system from a website</h1>
<p>A design system usually starts as a set of decisions someone already made, scattered across a codebase. The first job is to find them, name them, and write them down once.</p>
<h2>Start with the values</h2>
<p>Before any component, collect the colours, type sizes and timings the site actually uses. A colour written out by hand nineteen times is a decision waiting for a name. Read more in the <a href="#">token guide</a>.</p>
<ul>
  <li>Colours become <strong>roles</strong>, not swatches: text, muted, line.</li>
  <li>Sizes become named jobs when there's no real scale.</li>
  <li>Timings become motion tokens, with a reduced-motion fallback.</li>
</ul>
<blockquote><p>Components are where decisions get used. Tokens are where they get made.</p></blockquote>
<h3>A token, compiled</h3>
<p>Each token compiles to a custom property, like <code>--jr-color-text-muted</code>:</p>
<pre><code>:root {
  --jr-color-text-muted: rgba(242, 242, 242, 0.62);
  --jr-duration-fade: 0.7s;
}</code></pre>
<figure>
  <img src="data:image/svg+xml;utf8,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600"><rect width="1200" height="600" fill="#3a3a3a"/><rect x="80" y="80" width="420" height="440" fill="#5a5a5a"/><rect x="560" y="80" width="560" height="200" fill="#4a4a4a"/></svg>',
  )}" alt="A grayscale placeholder" />
  <figcaption>Fig. 1 · Placeholder layout</figcaption>
</figure>
<h3>What changed</h3>
<table>
  <thead><tr><th>Item</th><th>Before</th><th>After</th></tr></thead>
  <tbody>
    <tr><td>Hard-coded colours</td><td>19</td><td>0</td></tr>
    <tr><td>Line styles</td><td>3</td><td>1</td></tr>
  </tbody>
</table>
<hr />
<p><em>Written with the editor this page is styled by.</em></p>
`;

const meta = {
  title: 'Components/Prose',
  component: Prose,
  parameters: {
    docs: {
      description: {
        component:
          'Styles long-form content you don\'t control the markup of: CMS posts, rendered Markdown, the inside of RichTextEditor. Wrap the content, not the page: Prose sets the measure (about 68 characters) and the rhythm between blocks.',
      },
    },
  },
} satisfies Meta<typeof Prose>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A whole post from a CMS, passed as HTML. */
export const Post: Story = {
  args: { as: 'article', dangerouslySetInnerHTML: { __html: post } },
};

/** As React children. */
export const Children: Story = {
  render: () => (
    <Prose>
      <h2>Shipping</h2>
      <p>
        Orders ship within a week of a drop. You'll get a tracking link by email as soon as it leaves.
      </p>
      <ol>
        <li>Prints are packed flat between boards.</li>
        <li>Shirts ship folded in a paper sleeve.</li>
      </ol>
    </Prose>
  ),
};
