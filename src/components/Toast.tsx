import * as RadixToast from '@radix-ui/react-toast';
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { CloseIcon } from './Icon';
import { IconButton } from './IconButton';

export type ToastStatus = 'success' | 'warning' | 'danger' | 'info';

export interface ToastOptions {
  /** What happened, in a few words: "Added to cart", "message received :)". */
  title: ReactNode;
  /** One more line, if it helps. */
  description?: ReactNode;
  /**
   * Shown as a word before the title (Done, Warning, Error, Note) and set in the matching
   * `status` colour. The word carries the meaning: in Halftone the colours are all gray.
   * Leave it out for plain news.
   */
  status?: ToastStatus;
  /** One follow-up, like "Undo" or "View cart". It must also be reachable some other way: toasts disappear. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds before it closes. Default 5000. Hovering or focusing it pauses the timer. */
  duration?: number;
}

/** The word each status shows. */
export const TOAST_STATUS_WORDS: Record<ToastStatus, string> = {
  success: 'Done',
  warning: 'Warning',
  danger: 'Error',
  info: 'Note',
};

type ToastEntry = ToastOptions & { id: string; open: boolean };

const ToastContext = createContext<((options: ToastOptions) => string) | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
  /** Default milliseconds before each toast closes. 5000. */
  duration?: number;
  /** Names the toast region for screen readers, which announce it with a shortcut (F8). Default "Notifications". */
  label?: string;
}

/**
 * Holds the toasts for an app and the region they appear in: bottom right on desktop,
 * across the bottom on phones, above dialogs so a result is never hidden behind the thing
 * that caused it. Wrap the app once, then call `useToast()` anywhere inside.
 *
 * @example
 * <ToastProvider><App /></ToastProvider>
 */
export function ToastProvider({ children, duration = 5000, label = 'Notifications' }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const counter = useRef(0);

  const toast = useCallback((options: ToastOptions) => {
    const id = `jr-toast-${++counter.current}`;
    setToasts((current) => [...current, { ...options, id, open: true }]);
    return id;
  }, []);

  const close = useCallback((id: string) => {
    // Close first so the exit fade plays, then remove
    setToasts((current) => current.map((t) => (t.id === id ? { ...t, open: false } : t)));
    setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), 400);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      <RadixToast.Provider duration={duration} label={label} swipeDirection="right">
        {children}
        {toasts.map((t) => (
          <RadixToast.Root
            key={t.id}
            open={t.open}
            onOpenChange={(open) => !open && close(t.id)}
            duration={t.duration}
            type={t.status === 'danger' ? 'foreground' : 'background'}
            className="jr-toast"
          >
            <div className="jr-toast-text">
              <RadixToast.Title className="jr-toast-title">
                {t.status && <span className={`jr-label jr-toast-status jr-toast-status--${t.status}`}>{TOAST_STATUS_WORDS[t.status]} </span>}
                {t.title}
              </RadixToast.Title>
              {t.description && <RadixToast.Description className="jr-toast-description">{t.description}</RadixToast.Description>}
              {t.action && (
                <RadixToast.Action asChild altText={t.action.label}>
                  <Button className="jr-toast-action" onClick={t.action.onClick}>
                    {t.action.label}
                  </Button>
                </RadixToast.Action>
              )}
            </div>
            <RadixToast.Close asChild>
              <IconButton label="Close" tooltip={false}>
                <CloseIcon />
              </IconButton>
            </RadixToast.Close>
          </RadixToast.Root>
        ))}
        <RadixToast.Viewport className="jr-toast-viewport" />
      </RadixToast.Provider>
    </ToastContext.Provider>
  );
}

/**
 * Shows a toast: `const { toast } = useToast(); toast({ title: 'Added to cart', status: 'success' })`.
 * Returns the toast's id. Must be called inside a ToastProvider.
 */
export function useToast() {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error('useToast must be used inside a ToastProvider.');
  return useMemo(() => ({ toast }), [toast]);
}
