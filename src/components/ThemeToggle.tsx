import { forwardRef } from 'react';
import { useMode, type ModeSetting } from '../hooks/useMode';
import { MoonIcon, SunIcon } from './Icon';
import { IconButton } from './IconButton';

export interface ThemeToggleProps {
  /** Include `auto` (follow the system) in the cycle: dark → light → auto. Default false. */
  withAuto?: boolean;
  /** The mode before the person has chosen one. Default `dark`. */
  defaultMode?: ModeSetting;
  /** Same sizes as IconButton. */
  size?: 'small' | 'default' | 'large';
  className?: string;
}

const NEXT: Record<ModeSetting, ModeSetting> = { dark: 'light', light: 'dark', auto: 'dark' };
const NEXT_WITH_AUTO: Record<ModeSetting, ModeSetting> = { dark: 'light', light: 'auto', auto: 'dark' };
const LABEL: Record<ModeSetting, string> = {
  dark: 'Switch to dark mode',
  light: 'Switch to light mode',
  auto: 'Match the system',
};

/**
 * One button that switches between dark and light mode, remembering the choice. The icon
 * shows where a click takes you: a sun to go light, a moon to go dark. Add `modeScript` to
 * `<head>` so the remembered mode applies before the first paint.
 *
 * @example
 * <ThemeToggle withAuto />
 */
export const ThemeToggle = forwardRef<HTMLButtonElement, ThemeToggleProps>(function ThemeToggle(
  { withAuto = false, defaultMode = 'dark', size = 'default', className },
  ref,
) {
  const { mode, setMode } = useMode(defaultMode);
  const next = (withAuto ? NEXT_WITH_AUTO : NEXT)[mode];
  // The icon shows where a click lands; for auto, that's whatever the system is set to
  const systemLight = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  const showSun = next === 'light' || (next === 'auto' && systemLight);
  return (
    <IconButton ref={ref} label={LABEL[next]} size={size} className={className} onClick={() => setMode(next)}>
      {showSun ? <SunIcon /> : <MoonIcon />}
    </IconButton>
  );
});
