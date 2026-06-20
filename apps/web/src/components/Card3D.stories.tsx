import type { Meta, StoryObj } from '@storybook/react';
import { Card3D } from './Card3D';
import { formatETB } from '@/lib/money';

const meta = {
  title: 'Primitives/Card3D',
  component: Card3D,
  tags: ['autodocs'],
  argTypes: {
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    interactive: { control: 'boolean' },
  },
} satisfies Meta<typeof Card3D>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <div>
        <p className="text-xs text-espresso-500">Net profit · Today</p>
        <p className="mt-1 font-mono text-lg font-semibold text-espresso-900">
          {formatETB(40780.25)}
        </p>
      </div>
    ),
  },
};

export const Interactive: Story = {
  args: { ...Default.args, interactive: true },
};
