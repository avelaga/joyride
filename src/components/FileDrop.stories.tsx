import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from './Button';
import { FileDrop, FileResults, ImagePicker, type FileItem } from './FileDrop';

const meta = {
  title: 'Components/FileDrop',
  component: FileDrop,
  args: {
    accept: '.pdf',
    children: 'Drop PDF statements here or browse',
    hint: 'Chase, Citi and Bank of America. Up to 20 MB each.',
    maxSize: 20 * 1024 * 1024,
    onFiles: () => {},
  },
  decorators: [(Story) => <div style={{ maxWidth: 560 }}>{Story()}</div>],
} satisfies Meta<typeof FileDrop>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = { args: { disabled: true, hint: 'Upload is paused while categorizing.' } };

/** Dime's statement upload: drop files, then each one's result, in words. */
export const WithResults: Story = {
  render: (args) => {
    const [files, setFiles] = useState<FileItem[]>([
      { id: '1', name: 'chase-2026-03.pdf', size: 182_000, status: 'done', statusText: 'Imported', detail: '214 transactions' },
      { id: '2', name: 'citi-2026-03.pdf', size: 96_000, status: 'duplicate', statusText: 'Already imported', action: <Button size="small">Import anyway</Button> },
      { id: '3', name: 'scan-0042.pdf', size: 1_400_000, status: 'error', statusText: 'Not a statement', detail: 'No account number found.' },
      { id: '4', name: 'bofa-2026-04.pdf', size: 240_000, status: 'uploading' },
    ]);
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <FileDrop
          {...args}
          onFiles={(added) =>
            setFiles((f) => [...f, ...added.map((file, i) => ({ id: `${Date.now()}-${i}`, name: file.name, size: file.size, status: 'uploading' as const }))])
          }
        />
        <FileResults files={files} onRemove={(id) => setFiles((f) => f.filter((x) => x.id !== id))} />
      </div>
    );
  },
};

/** Pebble's header image: a thumbnail, Replace and Remove, and an uploading state. */
export const HeaderImage: Story = {
  render: () => {
    const [value, setValue] = useState<string | null>(
      'data:image/svg+xml;utf8,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#444"/><rect x="2" y="5" width="12" height="2" fill="#777"/></svg>',
        ),
    );
    const [uploading, setUploading] = useState(false);
    return (
      <ImagePicker
        label="Header image"
        hint="Shown at the top of the post and in link previews."
        value={value}
        uploading={uploading}
        onSelect={(file) => {
          setUploading(true);
          setTimeout(() => {
            setValue(URL.createObjectURL(file));
            setUploading(false);
          }, 1200);
        }}
        onRemove={() => setValue(null)}
      />
    );
  },
};
