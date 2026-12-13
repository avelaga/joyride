import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { Panel } from './Layout';
import { Container, Grid, Stack } from './Stack';
import { Label } from './Text';

const meta = {
  title: 'Components/Layout',
  component: Stack,
  parameters: {
    docs: {
      description: {
        component:
          'Stack, Grid and Container. Gaps are named by job (`nav-gap`, `panel-y`, `field-gap`), because the system has no spacing scale. Spacing between siblings belongs to the parent\'s gap, never to the children\'s margins.',
      },
    },
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A row of actions, wrapping on narrow screens. */
export const StackRow: Story = {
  render: () => (
    <Stack direction="row" gap={16} wrap>
      <Button variant="primary">Add to cart</Button>
      <Button>Size guide</Button>
    </Stack>
  ),
};

/** A column of fields, gapped by the field job. */
export const StackColumn: Story = {
  render: () => (
    <Stack gap="panel-y">
      <Label>Featured work</Label>
      <Label>Selected credits</Label>
      <Label>Contact</Label>
    </Stack>
  ),
};

/** As many columns as fit, each at least 280px. */
export const GridAutoFit: Story = {
  render: () => (
    <Grid minItem="280px" gap="panel-x">
      {['Role', 'Stack', 'Years'].map((k) => (
        <Panel key={k} outlined>
          <Label>{k}</Label>
        </Panel>
      ))}
    </Grid>
  ),
};

/** The one content column, centred, with the gutter at its sides. */
export const ContainerColumn: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Container>
      <Panel outlined>
        <Label>Content column</Label>
      </Panel>
    </Container>
  ),
};
