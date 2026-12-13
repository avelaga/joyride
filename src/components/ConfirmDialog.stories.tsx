import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from './Button';
import { ConfirmDialog, DialogsProvider, PromptDialog, useConfirm, usePrompt } from './ConfirmDialog';
import { TrashIcon } from './Icon';

const meta = {
  title: 'Components/ConfirmDialog',
  component: ConfirmDialog,
  args: {
    title: 'Delete this account?',
    description: 'Its 214 transactions go too. This can’t be undone.',
    confirmLabel: 'Delete account',
    destructive: true,
    onConfirm: () => {},
  },
  parameters: {
    docs: {
      description: {
        component:
          'Replaces the browser’s `confirm()` and `prompt()`. Name the action on the button ("Delete account", never "OK"), say what is lost in the description, and for a destructive action focus starts on Cancel so a reflexive Enter is safe. `useConfirm()` and `usePrompt()` give the same dialogs as a Promise, for event handlers.',
      },
    },
  },
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A destructive confirm. Focus starts on Cancel. */
export const Destructive: Story = {
  args: { trigger: <Button tone="danger" icon={<TrashIcon />}>Delete account</Button> },
};

/** The action takes time: the button waits, pending, and a failure keeps the dialog open with the reason. */
export const SlowAction: Story = {
  args: {
    trigger: <Button>Unpublish</Button>,
    title: 'Unpublish this post?',
    description: 'It comes off the site at the next build. The draft stays.',
    confirmLabel: 'Unpublish',
    destructive: false,
    onConfirm: () => new Promise<void>((resolve) => setTimeout(resolve, 1500)),
  },
};

export const Prompt: Story = {
  render: () => (
    <PromptDialog
      trigger={<Button>Rename</Button>}
      title="Rename merchant"
      description="Every transaction from this merchant takes the new name."
      label="Name"
      defaultValue="AMZN MKTP US*2K4"
      confirmLabel="Rename"
      validate={(v) => (v.trim() ? null : 'Give it a name.')}
      onSubmit={() => {}}
    />
  ),
};

function HookDemo() {
  const confirm = useConfirm();
  const prompt = usePrompt();
  const [log, setLog] = useState<string>('Nothing yet.');
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button
          tone="danger"
          onClick={async () => {
            const ok = await confirm({ title: 'Delete this tag?', description: 'Transactions keep their categories.', confirmLabel: 'Delete tag', destructive: true });
            setLog(ok ? 'Deleted.' : 'Kept.');
          }}
        >
          Delete tag
        </Button>
        <Button
          onClick={async () => {
            const amount = await prompt({
              title: 'Reimbursed amount',
              label: 'Amount',
              defaultValue: '42.00',
              confirmLabel: 'Save',
              validate: (v) => (/^\d+(\.\d{1,2})?$/.test(v.trim()) ? null : 'Enter an amount like 42.00.'),
            });
            setLog(amount == null ? 'Cancelled.' : `Saved $${amount}.`);
          }}
        >
          Mark reimbursed
        </Button>
      </div>
      <p style={{ margin: 0 }}>{log}</p>
    </div>
  );
}

/** `await confirm({…})` and `await prompt({…})`, inside a DialogsProvider. */
export const Hooks: Story = {
  render: () => (
    <DialogsProvider>
      <HookDemo />
    </DialogsProvider>
  ),
};
