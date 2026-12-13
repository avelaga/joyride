import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { RichTextEditor, type EditorMode } from './RichTextEditor';

const placeholderImage = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700"><rect width="1200" height="700" fill="#444"/><rect x="100" y="100" width="500" height="500" fill="#666"/></svg>',
)}`;

// Stands in for a real upload (to R2, S3…): waits a moment, then returns a URL
const fakeUpload = () => new Promise<string>((resolve) => setTimeout(() => resolve(placeholderImage), 800));

const starter =
  '<h2>Start with the values</h2><p>Before any component, collect the colours, type sizes and timings the site <strong>actually</strong> uses.</p><ul><li>Colours become roles.</li><li>Sizes become named jobs.</li></ul><blockquote><p>Tokens are where decisions get made.</p></blockquote>';

const meta = {
  title: 'Editor/RichTextEditor',
  component: RichTextEditor,
  args: { label: 'Body', placeholder: 'Start writing…', onImageUpload: fakeUpload },
  parameters: {
    docs: {
      description: {
        component:
          'A rich-text field on Tiptap, in the optional `joyride/editor` entry: only projects that import it need Tiptap installed. The text inside is styled by Prose. Its toolbar is built from Toolbar and ToggleButton, so arrow keys move between buttons and each names its shortcut.',
      },
    },
  },
} satisfies Meta<typeof RichTextEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const WithContent: Story = { args: { defaultValue: starter, hint: 'Images upload as you insert them.' } };

/** Controlled, with the HTML shown live below. Switch to HTML to edit the markup directly. */
export const Controlled: Story = {
  render: (args) => {
    const [html, setHtml] = useState(starter);
    const [mode, setMode] = useState<EditorMode>('rich');
    return (
      <div style={{ display: 'grid', gap: 24 }}>
        <RichTextEditor {...args} value={html} onChange={setHtml} mode={mode} onModeChange={setMode} minHeight={240} />
        <pre className="jr-type-code" style={{ margin: 0, whiteSpace: 'pre-wrap', color: 'var(--jr-color-text-muted)' }}>
          {html}
        </pre>
      </div>
    );
  },
};

/** A post that already exists in HTML stays in HTML: the switch is shown but locked. */
export const LockedToHtml: Story = {
  args: { defaultValue: '<p>Imported from the old site.</p>', defaultMode: 'html', lockMode: true, hint: 'Imported posts stay in HTML.' },
};

export const Disabled: Story = { args: { defaultValue: starter, disabled: true } };
