import * as RadixTabs from '@radix-ui/react-tabs';
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';
import { cx } from '../utils';

export interface TabsProps extends ComponentPropsWithoutRef<typeof RadixTabs.Root> {}

/**
 * Sections of one subject that a reader switches between, like a write-up's Overview,
 * Decisions and Credits. Arrow keys move between tabs. The current tab is shown the way the
 * nav shows the current page: full text colour, with a solid `accent` rule under it.
 *
 * @example
 * <Tabs defaultValue="overview">
 *   <TabList aria-label="Write-up">
 *     <Tab value="overview">Overview</Tab>
 *     <Tab value="decisions">Decisions</Tab>
 *   </TabList>
 *   <TabPanel value="overview">…</TabPanel>
 *   <TabPanel value="decisions">…</TabPanel>
 * </Tabs>
 */
export const Tabs = forwardRef<ElementRef<typeof RadixTabs.Root>, TabsProps>(function Tabs({ className, ...rest }, ref) {
  return <RadixTabs.Root {...rest} ref={ref} className={cx('jr-tabs', className)} />;
});

export interface TabListProps extends ComponentPropsWithoutRef<typeof RadixTabs.List> {
  /** Names the set of tabs for screen readers, e.g. "Write-up". */
  'aria-label'?: string;
}

/** The row of tabs, sitting on the dotted line. */
export const TabList = forwardRef<ElementRef<typeof RadixTabs.List>, TabListProps>(function TabList({ className, ...rest }, ref) {
  return <RadixTabs.List {...rest} ref={ref} className={cx('jr-tab-list', className)} />;
});

export interface TabProps extends ComponentPropsWithoutRef<typeof RadixTabs.Trigger> {
  /** Matches the `value` of its TabPanel. */
  value: string;
}

/** One tab. Its label is written in sentence case; CSS sets the capitals. */
export const Tab = forwardRef<ElementRef<typeof RadixTabs.Trigger>, TabProps>(function Tab({ className, ...rest }, ref) {
  return <RadixTabs.Trigger {...rest} ref={ref} className={cx('jr-tab', className)} />;
});

export interface TabPanelProps extends ComponentPropsWithoutRef<typeof RadixTabs.Content> {
  /** Matches the `value` of its Tab. */
  value: string;
}

/** The content shown while its tab is selected. */
export const TabPanel = forwardRef<ElementRef<typeof RadixTabs.Content>, TabPanelProps>(function TabPanel({ className, ...rest }, ref) {
  return <RadixTabs.Content {...rest} ref={ref} className={cx('jr-tab-panel', className)} />;
});
