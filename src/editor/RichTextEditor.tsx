import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import ImageExtension from '@tiptap/extension-image';
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { RadioGroup } from '../components/RadioGroup';
import { cx } from '../utils';
import { EditorToolbar } from './EditorToolbar';

export type EditorMode = 'rich' | 'html';

export interface RichTextEditorProps {
  /** Above the editor, as a Label. Also names the editing area for screen readers. */
  label: ReactNode;
  /** The content as HTML, controlled. Pair with `onChange`. */
  value?: string;
  /** The starting content as HTML, uncontrolled. */
  defaultValue?: string;
  /** Called with the HTML on every change, in either mode. An empty document is `''`. */
  onChange?: (html: string) => void;
  /** Shown in the empty editor. Not a substitute for the label. */
  placeholder?: string;
  /** One line under the editor. */
  hint?: ReactNode;
  /**
   * Uploads a picked image and resolves to its URL, which is inserted at the cursor.
   * Without it, the toolbar has no Image button.
   */
  onImageUpload?: (file: File) => Promise<string>;
  /** Called when an image upload fails. */
  onImageUploadError?: (error: unknown) => void;
  /** `rich` (default) edits formatted text; `html` edits the raw HTML in a monospace field. Controlled. */
  mode?: EditorMode;
  /** The starting mode, uncontrolled. */
  defaultMode?: EditorMode;
  /** Called when the mode switch changes. */
  onModeChange?: (mode: EditorMode) => void;
  /**
   * Shows the Rich text / HTML switch. Default true. `false` hides it and stays in the
   * current mode.
   */
  showModeSwitch?: boolean;
  /** Keeps the switch visible but locked, for content that must stay in one mode. */
  lockMode?: boolean;
  /** Read-only. */
  disabled?: boolean;
  /** Minimum height of the editing area. Default 360px. */
  minHeight?: number | string;
  className?: string;
}

const EMPTY = '<p></p>';

/**
 * A rich-text field for long-form writing, built on Tiptap: bold, italic, two heading
 * levels, lists, code blocks, quotes and images, with a switch to edit the raw HTML.
 * The text inside is styled by Prose, so what you write looks like what you publish.
 *
 * Lives in `joyride/editor`, so only projects that use it need Tiptap installed.
 *
 * @example
 * import { RichTextEditor } from 'joyride/editor';
 * <RichTextEditor label="Body" value={html} onChange={setHtml} onImageUpload={upload} />
 */
export function RichTextEditor({
  label,
  value,
  defaultValue,
  onChange,
  placeholder,
  hint,
  onImageUpload,
  onImageUploadError,
  mode: modeProp,
  defaultMode = 'rich',
  onModeChange,
  showModeSwitch = true,
  lockMode,
  disabled,
  minHeight = 360,
  className,
}: RichTextEditorProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;

  const [modeState, setModeState] = useState<EditorMode>(defaultMode);
  const mode = modeProp ?? modeState;
  const [html, setHtml] = useState(value ?? defaultValue ?? '');
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const editor = useEditor({
    extensions: [StarterKit, ImageExtension],
    content: value ?? defaultValue ?? '',
    editable: !disabled,
    // Render on the client only, so server and client markup agree (Next.js)
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'jr-prose jr-editor-surface',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': labelId,
        ...(hint ? { 'aria-describedby': hintId } : {}),
      },
    },
    onUpdate: ({ editor: e }) => {
      const next = e.isEmpty ? '' : e.getHTML();
      setHtml(next);
      onChangeRef.current?.(next);
    },
  });

  const isEmpty = useEditorState({ editor, selector: ({ editor: e }) => e?.isEmpty ?? true });

  // A controlled value that changed from outside replaces the document, without echoing onChange
  useEffect(() => {
    if (value === undefined) return;
    setHtml(value);
    if (editor && value !== (editor.isEmpty ? '' : editor.getHTML())) {
      editor.commands.setContent(value || EMPTY, { emitUpdate: false });
    }
  }, [value, editor]);

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [editor, disabled]);

  const changeMode = (next: EditorMode) => {
    if (next === mode) return;
    if (next === 'html' && editor) {
      setHtml(editor.isEmpty ? '' : editor.getHTML());
    }
    if (next === 'rich' && editor) {
      editor.commands.setContent(html || EMPTY, { emitUpdate: false });
    }
    if (modeProp === undefined) setModeState(next);
    onModeChange?.(next);
  };

  const style = { '--jr-editor-min-height': typeof minHeight === 'number' ? `${minHeight}px` : minHeight } as CSSProperties;

  return (
    <div className={cx('jr-field', 'jr-editor', disabled && 'jr-editor--disabled', className)} style={style}>
      <div className="jr-editor-head">
        <span id={labelId} className="jr-label">
          {label}
        </span>
        {showModeSwitch && (
          <RadioGroup
            className="jr-editor-mode"
            label="Edit as"
            variant="segmented"
            value={mode}
            disabled={lockMode || disabled}
            onValueChange={(v) => changeMode(v as EditorMode)}
            options={[
              { value: 'rich', label: 'Rich text' },
              { value: 'html', label: 'HTML' },
            ]}
          />
        )}
      </div>
      <div className="jr-editor-box" data-mode={mode}>
        {mode === 'rich' ? (
          <>
            <EditorToolbar
              editor={editor}
              onImageUpload={onImageUpload}
              onImageUploadError={onImageUploadError}
              disabled={disabled}
            />
            <div className="jr-editor-content">
              {placeholder && isEmpty && (
                <span className="jr-editor-placeholder" aria-hidden="true">
                  {placeholder}
                </span>
              )}
              <EditorContent editor={editor} />
            </div>
          </>
        ) : (
          <textarea
            className="jr-editor-html"
            aria-labelledby={labelId}
            aria-describedby={hint ? hintId : undefined}
            value={html}
            disabled={disabled}
            spellCheck={false}
            placeholder={placeholder ? '<p>…</p>' : undefined}
            onChange={(e) => {
              setHtml(e.target.value);
              onChange?.(e.target.value);
            }}
          />
        )}
      </div>
      {hint && (
        <span id={hintId} className="jr-field-hint">
          {hint}
        </span>
      )}
    </div>
  );
}
