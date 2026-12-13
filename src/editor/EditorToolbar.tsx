import { useEditorState, type Editor } from '@tiptap/react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Toolbar, ToolbarGroup, ToolbarSeparator, ToggleButton } from '../components/Toolbar';
import { IconButton } from '../components/IconButton';
import { BoldIcon, CodeIcon, ImageIcon, ItalicIcon, ListIcon, QuoteIcon } from '../components/Icon';

export interface EditorToolbarProps {
  /** The Tiptap editor to drive. The toolbar renders nothing until it exists. */
  editor: Editor | null;
  /**
   * Uploads a picked image and resolves to its URL, which is inserted at the cursor.
   * Without it, the Image button is hidden.
   */
  onImageUpload?: (file: File) => Promise<string>;
  /** Called when an upload fails, with the error. Show it near the editor. */
  onImageUploadError?: (error: unknown) => void;
  /** Disables every button (for example while the editor is read-only). */
  disabled?: boolean;
  /** Names the toolbar for screen readers. Default "Formatting". */
  'aria-label'?: string;
}

// ⌘ on Apple devices, Ctrl elsewhere. Decided after mount so server and client agree.
function useModifierKey() {
  const [mod, setMod] = useState('Ctrl+');
  useEffect(() => {
    if (/Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)) setMod('⌘');
  }, []);
  return mod;
}

/**
 * The formatting toolbar for a Tiptap editor: bold, italic, two heading levels, a bullet
 * list, a code block, a quote, and an image. Each toggle shows whether it's on where the
 * cursor is, and names its keyboard shortcut. Arrow keys move between buttons.
 *
 * RichTextEditor renders it for you; use it directly only around your own Tiptap setup.
 *
 * @example
 * <EditorToolbar editor={editor} onImageUpload={uploadToR2} />
 */
export function EditorToolbar({ editor, onImageUpload, onImageUploadError, disabled, 'aria-label': ariaLabel = 'Formatting' }: EditorToolbarProps) {
  const mod = useModifierKey();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  // Re-render only when one of these answers changes, not on every keystroke
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive('bold'),
            italic: e.isActive('italic'),
            h2: e.isActive('heading', { level: 2 }),
            h3: e.isActive('heading', { level: 3 }),
            bulletList: e.isActive('bulletList'),
            codeBlock: e.isActive('codeBlock'),
            blockquote: e.isActive('blockquote'),
            editable: e.isEditable,
          }
        : null,
  });

  if (!editor || !active) return null;
  const off = disabled || !active.editable;
  const run = (command: (chain: ReturnType<Editor['chain']>) => ReturnType<Editor['chain']>) => () => {
    command(editor.chain().focus()).run();
  };

  const pickImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !onImageUpload) return;
    setUploading(true);
    try {
      const src = await onImageUpload(file);
      editor.chain().focus().setImage({ src }).run();
    } catch (error) {
      onImageUploadError?.(error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
    <Toolbar aria-label={ariaLabel} className="jr-editor-toolbar">
      <ToolbarGroup>
        <ToggleButton size="small" label={`Bold (${mod}B)`} pressed={active.bold} disabled={off} onPressedChange={run((c) => c.toggleBold())}>
          <BoldIcon />
        </ToggleButton>
        <ToggleButton size="small" label={`Italic (${mod}I)`} pressed={active.italic} disabled={off} onPressedChange={run((c) => c.toggleItalic())}>
          <ItalicIcon />
        </ToggleButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup>
        <ToggleButton
          size="small"
          label={`Heading 2 (${mod}${mod === '⌘' ? '⌥' : 'Alt+'}2)`}
          pressed={active.h2}
          disabled={off}
          onPressedChange={run((c) => c.toggleHeading({ level: 2 }))}
        >
          H2
        </ToggleButton>
        <ToggleButton
          size="small"
          label={`Heading 3 (${mod}${mod === '⌘' ? '⌥' : 'Alt+'}3)`}
          pressed={active.h3}
          disabled={off}
          onPressedChange={run((c) => c.toggleHeading({ level: 3 }))}
        >
          H3
        </ToggleButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarGroup>
        <ToggleButton
          size="small"
          label={`Bullet list (${mod}${mod === '⌘' ? '⇧' : 'Shift+'}8)`}
          pressed={active.bulletList}
          disabled={off}
          onPressedChange={run((c) => c.toggleBulletList())}
        >
          <ListIcon />
        </ToggleButton>
        <ToggleButton
          size="small"
          label={`Code block (${mod}${mod === '⌘' ? '⌥' : 'Alt+'}C)`}
          pressed={active.codeBlock}
          disabled={off}
          onPressedChange={run((c) => c.toggleCodeBlock())}
        >
          <CodeIcon />
        </ToggleButton>
        <ToggleButton
          size="small"
          label={`Quote (${mod}${mod === '⌘' ? '⇧' : 'Shift+'}B)`}
          pressed={active.blockquote}
          disabled={off}
          onPressedChange={run((c) => c.toggleBlockquote())}
        >
          <QuoteIcon />
        </ToggleButton>
      </ToolbarGroup>
      {onImageUpload && (
        <>
          <ToolbarSeparator />
          <ToolbarGroup>
            <IconButton
              size="small"
              className="jr-editor-image"
              label={uploading ? 'Uploading image…' : 'Insert image'}
              disabled={off || uploading}
              aria-busy={uploading || undefined}
              onClick={() => fileInput.current?.click()}
            >
              <ImageIcon />
            </IconButton>
          </ToolbarGroup>
        </>
      )}
    </Toolbar>
    {/* Outside the toolbar, so arrow keys never land on it */}
    {onImageUpload && <input ref={fileInput} type="file" accept="image/*" hidden tabIndex={-1} onChange={pickImage} />}
    </>
  );
}
