import type { Meta, StoryObj } from '@storybook/react';
import { StatusIndicator } from './StatusIndicator';

const meta = {
  title: 'Components/StatusIndicator',
  component: StatusIndicator,
  args: { children: 'Building', pulse: true },
  argTypes: { tone: { control: 'inline-radio', options: ['neutral', 'info', 'success', 'warning', 'danger'] } },
} satisfies Meta<typeof StatusIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A build in progress: the dot breathes while work is under way. */
export const Building: Story = {};

/** Pebble's site build, through its states. */
export const BuildStates: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      <StatusIndicator pulse>Queued</StatusIndicator>
      <StatusIndicator pulse tone="info">
        Building
      </StatusIndicator>
      <StatusIndicator tone="success">Live</StatusIndicator>
      <StatusIndicator tone="danger">Failed</StatusIndicator>
      <StatusIndicator tone="warning">Changes not deployed</StatusIndicator>
    </div>
  ),
};

/** Dime categorizing merchants in the background, with a count in tabular figures. */
export const WithProgress: Story = { args: { children: 'Categorizing', progress: '3/40', live: true } };

/** Spool's owner mode. */
export const Mode: Story = { args: { children: 'Private view', pulse: false, tone: 'warning' } };
