import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Modal } from './Modal';
import { Button3D } from './Button3D';

const meta = {
  title: 'Primitives/Modal',
  component: Modal,
  tags: ['autodocs'],
  args: { open: false, onClose: () => {}, children: null },
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

const Demo = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button3D onClick={() => setOpen(true)}>Open modal</Button3D>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Confirm void"
        footer={
          <>
            <Button3D variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button3D>
            <Button3D variant="danger" onClick={() => setOpen(false)}>
              Void order
            </Button3D>
          </>
        }
      >
        <p className="text-sm text-espresso-600">
          This will reverse stock if the order was already sent to the kitchen and log the action to
          the audit trail.
        </p>
      </Modal>
    </>
  );
};

export const Default: Story = {
  args: { open: false, onClose: () => {}, children: null },
  render: () => <Demo />,
};
