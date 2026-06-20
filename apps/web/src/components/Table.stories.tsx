import type { Meta, StoryObj } from '@storybook/react';
import { Table, type Column } from './Table';
import { formatETB } from '@/lib/money';

interface DemoRow {
  id: string;
  name: string;
  qty: number;
  cost: number;
}

const columns: Array<Column<DemoRow>> = [
  { key: 'name', header: 'Raw material', render: (r) => r.name },
  { key: 'qty', header: 'On hand', align: 'right', render: (r) => r.qty.toFixed(4) },
  { key: 'cost', header: 'WAC', align: 'right', render: (r) => formatETB(r.cost) },
];

const rows: DemoRow[] = [
  { id: '1', name: 'Arabica beans', qty: 12.5, cost: 480 },
  { id: '2', name: 'Whole milk', qty: 30, cost: 65 },
  { id: '3', name: 'Sugar', qty: 8.25, cost: 52.5 },
];

const rowKey = (r: DemoRow) => r.id;

const meta = {
  title: 'Primitives/Table',
  component: Table<DemoRow>,
  tags: ['autodocs'],
  args: { columns, rows, rowKey },
} satisfies Meta<typeof Table<DemoRow>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithData: Story = {
  args: { columns, rows, rowKey },
};

export const Loading: Story = {
  args: { columns, rows: [], rowKey, loading: true },
};

export const Empty: Story = {
  args: {
    columns,
    rows: [],
    rowKey,
    emptyState: <span className="text-sm">No raw materials yet — add your first one.</span>,
  },
};
