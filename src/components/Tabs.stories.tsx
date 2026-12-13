import type { Meta, StoryObj } from '@storybook/react';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  parameters: {
    docs: {
      description: {
        component:
          'Sections of one subject that a reader switches between. Arrow keys move between tabs. The current tab is full text colour with a solid `accent` rule, the way the nav marks the current page. Use tabs only when the reader needs one section at a time; otherwise, put the sections on the page in order.',
      },
    },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

const body = { margin: 0, maxWidth: 720, color: 'var(--jr-color-text-body)' } as const;

/** A project write-up, split the way a reader asks about it. */
export const WriteUp: Story = {
  render: () => (
    <Tabs defaultValue="overview">
      <TabList aria-label="Write-up">
        <Tab value="overview">Overview</Tab>
        <Tab value="decisions">Decisions</Tab>
        <Tab value="credits">Credits</Tab>
      </TabList>
      <TabPanel value="overview">
        <p className="jr-type-body-long" style={body}>
          Before it, each product drifted its own way. I built the system from scratch: 80+ components, used by about 30
          engineers, and the default for new work.
        </p>
      </TabPanel>
      <TabPanel value="decisions">
        <p className="jr-type-body-long" style={body}>
          Colours are roles that hold a light and a dark value, so a theme changes in one place. Every component is
          documented for agents as well as people.
        </p>
      </TabPanel>
      <TabPanel value="credits">
        <p className="jr-type-body-long" style={body}>
          Design and build.
        </p>
      </TabPanel>
    </Tabs>
  ),
};

/** A tab that can't be opened yet. */
export const WithDisabled: Story = {
  render: () => (
    <Tabs defaultValue="photos">
      <TabList aria-label="Miami Vice Fever Dream">
        <Tab value="photos">Photos</Tab>
        <Tab value="video">Video</Tab>
        <Tab value="prints" disabled>
          Prints
        </Tab>
      </TabList>
      <TabPanel value="photos">
        <p className="jr-type-body" style={body}>
          Photo · 2018–19
        </p>
      </TabPanel>
      <TabPanel value="video">
        <p className="jr-type-body" style={body}>
          Video
        </p>
      </TabPanel>
    </Tabs>
  ),
};
