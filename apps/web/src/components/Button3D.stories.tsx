import type { Meta, StoryObj } from '@storybook/react';
import { Button3D } from './Button3D';

const meta = {
  title: 'Primitives/Button3D',
  component: Button3D,
  tags: ['autodocs'],
  args: { children: 'Confirm payment' },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Button3D>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: 'primary' } };
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Danger: Story = { args: { variant: 'danger', children: 'Void order' } };
export const Ghost: Story = { args: { variant: 'ghost' } };
export const Loading: Story = { args: { loading: true } };
export const Disabled: Story = { args: { disabled: true } };

export const AllSizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button3D {...args} size="sm">
        Small
      </Button3D>
      <Button3D {...args} size="md">
        Medium
      </Button3D>
      <Button3D {...args} size="lg">
        Large
      </Button3D>
    </div>
  ),
};
