import {
  forwardRef,
  useId,
  useRef,
  useState,
  type DragEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from '../utils';
import { Button } from './Button';
import { CloseIcon, UploadIcon } from './Icon';
import { IconButton } from './IconButton';
import { Spinner } from './Spinner';

export interface FileDropProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onDrop'> {
  /** Called with the files that pass `accept` and `maxSize`. */
  onFiles: (files: File[]) => void;
  /** Called with the files that were turned away, and why, so the page can say so. */
  onReject?: (rejected: { file: File; reason: 'type' | 'size' }[]) => void;
  /** File types, as for an input: `.pdf`, `image/*`, `application/pdf`. */
  accept?: string;
  /** Allow more than one file. Default `true`. */
  multiple?: boolean;
  /** Largest file in bytes. Bigger ones go to `onReject`. */
  maxSize?: number;
  disabled?: boolean;
  /** The main line. Default "Drop files here or browse". Say what goes in: "Drop PDF statements here or browse". */
  children?: ReactNode;
  /** One line under it: "Chase, Citi and Bank of America. Up to 20 MB each." */
  hint?: ReactNode;
}

function matches(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(',')
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean)
    .some((a) => (a.startsWith('.') ? name.endsWith(a) : a.endsWith('/*') ? type.startsWith(a.slice(0, -1)) : type === a));
}

/**
 * A place to drop files, or click (or press Enter) to browse. Dragging files over it turns
 * the dotted line solid. Filters by `accept` and `maxSize` itself, because a drop skips the
 * file picker's own filter.
 *
 * @example
 * <FileDrop accept=".pdf" hint="Chase, Citi and Bank of America." onFiles={upload}>
 *   Drop PDF statements here or browse
 * </FileDrop>
 */
export const FileDrop = forwardRef<HTMLDivElement, FileDropProps>(function FileDrop(
  { onFiles, onReject, accept, multiple = true, maxSize, disabled, children, hint, className, ...rest },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const [over, setOver] = useState(false);
  const depth = useRef(0);

  const take = (list: FileList | null) => {
    if (!list || disabled) return;
    const all = Array.from(list).slice(0, multiple ? undefined : 1);
    const ok: File[] = [];
    const rejected: { file: File; reason: 'type' | 'size' }[] = [];
    for (const file of all) {
      if (!matches(file, accept)) rejected.push({ file, reason: 'type' });
      else if (maxSize != null && file.size > maxSize) rejected.push({ file, reason: 'size' });
      else ok.push(file);
    }
    if (ok.length) onFiles(ok);
    if (rejected.length) onReject?.(rejected);
  };

  const browse = () => {
    if (!disabled) inputRef.current?.click();
  };

  const drag = (event: DragEvent, delta: number) => {
    event.preventDefault();
    if (disabled) return;
    depth.current = Math.max(0, depth.current + delta);
    setOver(depth.current > 0);
  };

  return (
    <div
      {...rest}
      ref={ref}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      aria-describedby={hint ? hintId : undefined}
      className={cx('jr-file-drop', over && 'jr-file-drop--over', disabled && 'jr-file-drop--disabled', className)}
      onClick={browse}
      onKeyDown={(event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          browse();
        }
      }}
      onDragEnter={(e) => drag(e, 1)}
      onDragLeave={(e) => drag(e, -1)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        depth.current = 0;
        setOver(false);
        take(event.dataTransfer.files);
      }}
    >
      <UploadIcon size="lg" className="jr-file-drop-icon" />
      <span className="jr-file-drop-text">{children ?? 'Drop files here or browse'}</span>
      {hint && (
        <span id={hintId} className="jr-field-hint">
          {hint}
        </span>
      )}
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        onChange={(event) => {
          take(event.target.files);
          event.target.value = '';
        }}
      />
    </div>
  );
});

export type FileStatus = 'uploading' | 'done' | 'duplicate' | 'error';

export interface FileItem {
  /** Stable key. */
  id: string;
  name: string;
  /** Bytes. Shown as KB or MB. */
  size?: number;
  status: FileStatus;
  /** Overrides the status word: "Imported", "Already imported", "Not a statement". */
  statusText?: ReactNode;
  /** A short reason or result under the name: "214 transactions, Mar–May". */
  detail?: ReactNode;
  /** Inline actions for this file: "Import anyway". */
  action?: ReactNode;
}

export interface FileResultsProps extends HTMLAttributes<HTMLUListElement> {
  files: FileItem[];
  /** Shows a remove button on each file. */
  onRemove?: (id: string) => void;
}

const STATUS_WORDS: Record<FileStatus, string> = {
  uploading: 'Uploading',
  done: 'Done',
  duplicate: 'Duplicate',
  error: 'Error',
};

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * The files from a FileDrop and what became of each: a status word for every file, never
 * colour alone. Announces changes as they happen.
 *
 * @example
 * <FileResults files={[{ id: '1', name: 'chase-2026-04.pdf', size: 182000, status: 'done', statusText: 'Imported' }]} />
 */
export const FileResults = forwardRef<HTMLUListElement, FileResultsProps>(function FileResults({ files, onRemove, className, ...rest }, ref) {
  return (
    <ul {...rest} ref={ref} className={cx('jr-file-list', className)} aria-live="polite">
      {files.map((file) => (
        <li key={file.id} className={cx('jr-file-item', `jr-file-item--${file.status}`)}>
          <div className="jr-file-main">
            <span className="jr-file-name jr-mono">{file.name}</span>
            {file.size != null && <span className="jr-file-size jr-tabular">{formatBytes(file.size)}</span>}
            {file.detail && <span className="jr-file-detail">{file.detail}</span>}
          </div>
          <div className="jr-file-side">
            {file.status === 'uploading' ? (
              <Spinner label={typeof file.statusText === 'string' ? file.statusText : 'Uploading'} showLabel />
            ) : (
              <span className="jr-file-status">{file.statusText ?? STATUS_WORDS[file.status]}</span>
            )}
            {file.action}
            {onRemove && (
              <IconButton label={`Remove ${file.name}`} onClick={() => onRemove(file.id)}>
                <CloseIcon />
              </IconButton>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
});

export interface ImagePickerProps {
  /** The field's label: "Header image". */
  label: ReactNode;
  /** The current image's URL. Empty shows the choose button. */
  value?: string | null;
  /** Describes the current image for screen readers. */
  alt?: string;
  /** Called with the chosen file. Upload it, then set `value`. */
  onSelect: (file: File) => void;
  /** Called by Remove. Leave it out to hide the Remove button. */
  onRemove?: () => void;
  /** While the file uploads: the buttons wait and say so. */
  uploading?: boolean;
  /** Default `image/*`. */
  accept?: string;
  hint?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/**
 * One image for a field, like a post's header image: a thumbnail when there is one, with
 * Replace and Remove; a choose button when there isn't.
 *
 * @example
 * <ImagePicker label="Header image" value={post.image} onSelect={upload} onRemove={() => setImage(null)} />
 */
export function ImagePicker({
  label,
  value,
  alt = '',
  onSelect,
  onRemove,
  uploading,
  accept = 'image/*',
  hint,
  error,
  disabled,
  className,
}: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const labelId = useId();
  const messageId = useId();
  const message = error ?? hint;
  const browse = () => inputRef.current?.click();

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-describedby={message ? messageId : undefined}
      className={cx('jr-field', 'jr-image-picker', error != null && 'jr-field--error', className)}
    >
      <span id={labelId} className="jr-label">
        {label}
      </span>
      {value && (
        <div className="jr-image-picker-preview">
          <img src={value} alt={alt} />
        </div>
      )}
      <div className="jr-image-picker-actions">
        <Button onClick={browse} disabled={disabled || uploading}>
          {uploading ? 'Uploading…' : value ? 'Replace image' : 'Choose image'}
        </Button>
        {value && onRemove && (
          <Button onClick={onRemove} disabled={disabled || uploading}>
            Remove
          </Button>
        )}
        {uploading && <Spinner label="Uploading image" />}
      </div>
      {message != null && (
        <span id={messageId} className="jr-field-hint" role={error ? 'alert' : undefined}>
          {message}
        </span>
      )}
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={accept}
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onSelect(file);
          event.target.value = '';
        }}
      />
    </div>
  );
}
