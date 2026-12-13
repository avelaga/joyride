import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { Dialog, DialogClose } from './Dialog';
import { TextField } from './TextField';
import { placeholderImage } from '../stories/placeholderImage';

const meta: Meta<typeof Dialog> = {
  title: 'Components/Dialog',
  component: Dialog,
  args: {
    title: 'Remove from cart?',
    description: 'The print goes back on the shelf. You can add it again any time before it sells out.',
    trigger: <Button>Remove</Button>,
    actions: (
      <>
        <DialogClose asChild>
          <Button>Keep it</Button>
        </DialogClose>
        <DialogClose asChild>
          <Button variant="primary">Remove from cart</Button>
        </DialogClose>
      </>
    ),
  },
  argTypes: { size: { control: 'inline-radio', options: ['default', 'wide'] } },
  parameters: {
    docs: {
      description: {
        component:
          'A panel that holds focus until dismissed. It stands apart from the page by its solid fill, dotted outline and the veil behind it, never a shadow. Escape, the close button and a click on the veil close it, and focus returns to the trigger. Actions go bottom right, primary last.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Dialog>;

/** Click the trigger. */
export const Confirm: Story = {};

/** Open on load, to see it without clicking. */
export const Open: Story = { args: { defaultOpen: true } };

/** A short form inside. */
export const WithForm: Story = {
  args: {
    title: 'Notify me',
    description: 'One email when the next drop ships. No newsletter.',
    trigger: <Button variant="primary">Notify me</Button>,
    children: <TextField label="Email" type="email" placeholder="you@example.com" />,
    actions: (
      <>
        <DialogClose asChild>
          <Button>Cancel</Button>
        </DialogClose>
        <Button variant="primary">Notify me</Button>
      </>
    ),
  },
};

/** For more content, like a size chart. */
export const Wide: Story = {
  args: {
    size: 'wide',
    title: 'Size guide',
    description: 'Measured flat, chest from armpit to armpit.',
    trigger: <Button>Size guide</Button>,
    actions: undefined,
    children: (
      <div className="jr-type-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, auto)', gap: '8px 24px', justifyContent: 'start' }}>
        <span className="jr-label">Size</span>
        <span className="jr-label">S</span>
        <span className="jr-label">M</span>
        <span className="jr-label">L</span>
        <span>Chest</span>
        <span>50cm</span>
        <span>53cm</span>
        <span>56cm</span>
        <span>Length</span>
        <span>69cm</span>
        <span>72cm</span>
        <span>74cm</span>
      </div>
    ),
  },
};

/** No panel: a photo on its own over an opaque veil, for a lightbox. Click the veil, press Escape or use the close button. */
export const Bare: Story = {
  render: () => (
    <Dialog variant="bare" trigger={<Button>Open photo</Button>} title="Roll 12, frame 4">
      <img src={placeholderImage(7, 1500, 1000)} alt="" style={{ display: 'block', maxWidth: '90vw', maxHeight: '85vh' }} />
    </Dialog>
  ),
};
