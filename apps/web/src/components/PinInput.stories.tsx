import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { PinInput } from './PinInput';

const noop = () => {};

const meta = {
  title: 'Primitives/PinInput',
  component: PinInput,
  tags: ['autodocs'],
  args: { onComplete: noop },
} satisfies Meta<typeof PinInput>;

export default meta;
type Story = StoryObj<typeof meta>;

const Demo = () => {
  const [last, setLast] = useState('');
  return (
    <div className="flex flex-col items-center gap-4">
      <PinInput onComplete={setLast} />
      <p className="text-xs text-espresso-400">
        onComplete fired {last ? `(${last.length} digits)` : 'not yet'}
      </p>
    </div>
  );
};

export const Default: Story = {
  args: { onComplete: noop },
  render: () => <Demo />,
};

export const ErrorState: Story = {
  args: { onComplete: noop, error: true },
};

export const SixDigit: Story = {
  args: { onComplete: noop, length: 6 },
};

export const Disabled: Story = {
  args: { onComplete: noop, disabled: true },
};
