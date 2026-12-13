import * as RadixDialog from '@radix-ui/react-dialog';
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../utils';
import { Button } from './Button';
import { CloseIcon } from './Icon';
import { IconButton } from './IconButton';
import { TextField } from './TextField';

interface ShellProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement;
  title: ReactNode;
  description?: ReactNode;
  onOpenAutoFocus?: (event: Event) => void;
  children: ReactNode;
  className?: string;
}

// The same panel as Dialog, with control over where focus lands when it opens.
function Shell({ open, defaultOpen, onOpenChange, trigger, title, description, onOpenAutoFocus, children, className }: ShellProps) {
  return (
    <RadixDialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="jr-overlay" />
        <RadixDialog.Content
          className={cx('jr-dialog', 'jr-confirm', className)}
          onOpenAutoFocus={onOpenAutoFocus}
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          <div className="jr-dialog-header">
            <RadixDialog.Title className="jr-type-title jr-dialog-title">{title}</RadixDialog.Title>
            <RadixDialog.Close asChild>
              <IconButton label="Close" tooltip={false}>
                <CloseIcon />
              </IconButton>
            </RadixDialog.Close>
          </div>
          {description && <RadixDialog.Description className="jr-type-body-long jr-dialog-description">{description}</RadixDialog.Description>}
          {children}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

function useOpenState(open: boolean | undefined, defaultOpen: boolean | undefined, onOpenChange?: (open: boolean) => void) {
  const [inner, setInner] = useState(defaultOpen ?? false);
  const isOpen = open ?? inner;
  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  return [isOpen, setOpen] as const;
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export interface ConfirmDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The element that opens it, usually a Button. Focus returns here on close. */
  trigger?: ReactElement;
  /** A question: "Delete this account?" */
  title: ReactNode;
  /** What happens, in plain words: "Its 214 transactions go too. This can't be undone." */
  description?: ReactNode;
  /** Names the action, never "OK": "Delete account". Default "Confirm". */
  confirmLabel?: string;
  /** Default "Cancel". */
  cancelLabel?: string;
  /**
   * For an action that destroys something. Focus starts on Cancel, so a reflexive Enter
   * doesn't delete, and the confirm button takes the danger tone. Say what's lost in the
   * words too: colour is never the only warning.
   */
  destructive?: boolean;
  /**
   * Runs on confirm. Return a Promise to keep the dialog open, with the button pending, until
   * it settles. If it rejects, the dialog stays open and shows the error's message.
   */
  onConfirm: () => void | Promise<void>;
  /** Runs on Cancel, Escape, the close button or a click outside. */
  onCancel?: () => void;
  className?: string;
}

/**
 * Asks before an action that's hard to undo. Replaces the browser's `confirm()`, which can't
 * be styled, can't say what's at stake clearly, and blocks the page.
 *
 * For a one-off call inside an event handler, `useConfirm()` is shorter.
 *
 * @example
 * <ConfirmDialog trigger={<Button>Delete account</Button>} destructive
 *   title="Delete this account?" description="Its 214 transactions go too. This can't be undone."
 *   confirmLabel="Delete account" onConfirm={() => api.deleteAccount(id)} />
 */
export function ConfirmDialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive,
  onConfirm,
  onCancel,
  className,
}: ConfirmDialogProps) {
  const [isOpen, setOpen] = useOpenState(open, defaultOpen, onOpenChange);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  const change = (next: boolean) => {
    if (pending) return;
    if (!next) onCancel?.();
    setError(null);
    setOpen(next);
  };

  const confirm = async () => {
    setError(null);
    try {
      const result = onConfirm();
      if (result && typeof (result as Promise<void>).then === 'function') {
        setPending(true);
        await result;
      }
      setPending(false);
      setOpen(false);
    } catch (e) {
      setPending(false);
      setError(message(e));
    }
  };

  return (
    <Shell
      open={isOpen}
      onOpenChange={change}
      trigger={trigger}
      title={title}
      description={description}
      className={className}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        (destructive ? cancelRef : confirmRef).current?.focus();
      }}
    >
      {error && (
        <p role="alert" className="jr-confirm-error">
          {error}
        </p>
      )}
      <div className="jr-dialog-actions">
        <Button ref={cancelRef} onClick={() => change(false)} disabled={pending}>
          {cancelLabel}
        </Button>
        <Button ref={confirmRef} variant="primary" tone={destructive ? 'danger' : 'default'} pending={pending} onClick={confirm}>
          {confirmLabel}
        </Button>
      </div>
    </Shell>
  );
}

export interface PromptDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement;
  /** What's being asked: "Rename merchant". */
  title: ReactNode;
  description?: ReactNode;
  /** The field's label: "Name". */
  label: ReactNode;
  defaultValue?: string;
  placeholder?: string;
  /** Names the action: "Rename". Default "Save". */
  confirmLabel?: string;
  cancelLabel?: string;
  /** Returns an error message for a value that won't do, or nothing when it's fine. */
  validate?: (value: string) => string | null | undefined;
  /** Runs with the value. Return a Promise to keep the dialog open, pending, until it settles. */
  onSubmit: (value: string) => void | Promise<void>;
  onCancel?: () => void;
  className?: string;
}

/**
 * Asks for one value: a new name, an amount. Replaces the browser's `prompt()`. Enter
 * submits; the field is focused when it opens.
 *
 * @example
 * <PromptDialog trigger={<Button>Rename</Button>} title="Rename merchant" label="Name"
 *   defaultValue="AMZN MKTP US*2K4" confirmLabel="Rename"
 *   validate={(v) => (v.trim() ? null : 'Give it a name.')} onSubmit={(name) => rename(id, name)} />
 */
export function PromptDialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  label,
  defaultValue = '',
  placeholder,
  confirmLabel = 'Save',
  cancelLabel = 'Cancel',
  validate,
  onSubmit,
  onCancel,
  className,
}: PromptDialogProps) {
  const [isOpen, setOpen] = useOpenState(open, defaultOpen, onOpenChange);
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  const change = (next: boolean) => {
    if (pending) return;
    if (next) setValue(defaultValue);
    else onCancel?.();
    setError(null);
    setOpen(next);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = validate?.(value);
    if (problem) {
      setError(problem);
      inputRef.current?.focus();
      return;
    }
    setError(null);
    try {
      const result = onSubmit(value);
      if (result && typeof (result as Promise<void>).then === 'function') {
        setPending(true);
        await result;
      }
      setPending(false);
      setOpen(false);
    } catch (e) {
      setPending(false);
      setError(message(e));
    }
  };

  return (
    <Shell
      open={isOpen}
      onOpenChange={change}
      trigger={trigger}
      title={title}
      description={description}
      className={className}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }}
    >
      <form className="jr-prompt-form" onSubmit={submit} noValidate>
        <TextField
          ref={inputRef}
          label={label}
          value={value}
          placeholder={placeholder}
          error={error ?? undefined}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
        />
        <div className="jr-dialog-actions">
          <Button onClick={() => change(false)} disabled={pending}>
            {cancelLabel}
          </Button>
          <Button type="submit" variant="primary" pending={pending}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Shell>
  );
}

// --- Promise-based hooks: const ok = await confirm({ … })

export type ConfirmOptions = Omit<ConfirmDialogProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'trigger' | 'onConfirm' | 'onCancel' | 'className'> & {
  /** Optional work to run before closing, with the button pending. */
  onConfirm?: () => void | Promise<void>;
};
export type PromptOptions = Omit<PromptDialogProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'trigger' | 'onSubmit' | 'onCancel' | 'className'> & {
  onSubmit?: (value: string) => void | Promise<void>;
};

type Request =
  | { kind: 'confirm'; id: number; options: ConfirmOptions; resolve: (ok: boolean) => void }
  | { kind: 'prompt'; id: number; options: PromptOptions; resolve: (value: string | null) => void };

interface DialogsContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  prompt: (options: PromptOptions) => Promise<string | null>;
}

const DialogsContext = createContext<DialogsContextValue | null>(null);

export interface DialogsProviderProps {
  children: ReactNode;
}

/**
 * Makes `useConfirm()` and `usePrompt()` work below it. Put it once near the root of the app.
 *
 * @example
 * <DialogsProvider><App /></DialogsProvider>
 */
export function DialogsProvider({ children }: DialogsProviderProps) {
  const [request, setRequest] = useState<Request | null>(null);
  const counter = useRef(0);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => setRequest({ kind: 'confirm', id: ++counter.current, options, resolve })),
    [],
  );
  const prompt = useCallback(
    (options: PromptOptions) =>
      new Promise<string | null>((resolve) => setRequest({ kind: 'prompt', id: ++counter.current, options, resolve })),
    [],
  );

  return (
    <DialogsContext.Provider value={{ confirm, prompt }}>
      {children}
      {request?.kind === 'confirm' && (
        <ConfirmDialog
          key={request.id}
          open
          {...request.options}
          onConfirm={async () => {
            await request.options.onConfirm?.();
            request.resolve(true);
          }}
          onCancel={() => request.resolve(false)}
          onOpenChange={(next) => {
            if (!next) setRequest(null);
          }}
        />
      )}
      {request?.kind === 'prompt' && (
        <PromptDialog
          key={request.id}
          open
          {...request.options}
          onSubmit={async (value) => {
            await request.options.onSubmit?.(value);
            request.resolve(value);
          }}
          onCancel={() => request.resolve(null)}
          onOpenChange={(next) => {
            if (!next) setRequest(null);
          }}
        />
      )}
    </DialogsContext.Provider>
  );
}

function useDialogs(hook: string) {
  const context = useContext(DialogsContext);
  if (!context) throw new Error(`${hook}() needs a <DialogsProvider> above it. Wrap your app in <DialogsProvider>.`);
  return context;
}

/**
 * Returns `confirm(options)`, which opens a ConfirmDialog and resolves `true` on confirm,
 * `false` on cancel. Needs a `DialogsProvider` above it.
 *
 * @example
 * const confirm = useConfirm();
 * if (await confirm({ title: 'Delete this tag?', confirmLabel: 'Delete tag', destructive: true })) deleteTag(id);
 */
export function useConfirm() {
  return useDialogs('useConfirm').confirm;
}

/**
 * Returns `prompt(options)`, which opens a PromptDialog and resolves the value, or `null` on
 * cancel. Needs a `DialogsProvider` above it.
 *
 * @example
 * const prompt = usePrompt();
 * const name = await prompt({ title: 'Rename merchant', label: 'Name', defaultValue: merchant.name });
 */
export function usePrompt() {
  return useDialogs('usePrompt').prompt;
}
