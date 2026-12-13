import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { ToastProvider, useToast } from './Toast';

function Demo() {
  const { toast } = useToast();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <Button variant="primary" onClick={() => toast({ title: 'message received :)', status: 'success' })}>
        Say hi
      </Button>
      <Button
        onClick={() =>
          toast({ title: 'Added to cart', description: 'Print, 8×10', action: { label: 'View cart', onClick: () => {} } })
        }
      >
        Add to cart
      </Button>
      <Button onClick={() => toast({ title: 'Only 2 left in M', status: 'warning' })}>Warning</Button>
      <Button
        onClick={() =>
          toast({
            title: "i got an error, it looks like someone broke it :(",
            description: 'maybe try again tomorrow',
            status: 'danger',
          })
        }
      >
        Error
      </Button>
      <Button onClick={() => toast({ title: 'Shipping resumes Monday', status: 'info' })}>Note</Button>
    </div>
  );
}

const meta: Meta<typeof ToastProvider> = {
  title: 'Components/Toast',
  component: ToastProvider,
  parameters: {
    docs: {
      description: {
        component:
          'A brief message about something that just happened. Wrap the app in `ToastProvider` once, then call `useToast().toast({ title, description, status, action })`. Status is a word before the title (Done, Warning, Error, Note), so it reads in grayscale and to a screen reader. Toasts close after 5 seconds, pause while hovered or focused, swipe away to the right, and sit above dialogs. Errors are announced at once; other toasts wait politely.',
      },
    },
  },
  render: () => (
    <ToastProvider>
      <Demo />
    </ToastProvider>
  ),
};

export default meta;
type Story = StoryObj<typeof ToastProvider>;

/** Press a button to show a toast. The copy is the Say hi page's own. */
export const Statuses: Story = {};
