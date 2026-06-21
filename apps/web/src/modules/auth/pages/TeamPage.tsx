import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { UserPlus } from 'lucide-react';
import { Button3D, Card3D, Table, type Column } from '@/components';
import { teamService } from '../services/teamService';
import { CreateStaffModal } from '../components/CreateStaffModal';
import type { Profile } from '../types';

const columns: Array<Column<Profile>> = [
  { key: 'name', header: 'Name', render: (p) => p.full_name },
  { key: 'phone', header: 'Phone', render: (p) => p.phone_number ?? '—' },
  {
    key: 'role',
    header: 'Role',
    render: (p) => <span className="capitalize">{p.role}</span>,
  },
  {
    key: 'status',
    header: 'Status',
    render: (p) => (
      <span className={p.status === 'active' ? 'text-success-600' : 'text-espresso-400'}>
        {p.status}
      </span>
    ),
  },
];

/** Owner-only staff management (PLan.MD §10.11). Waiters tab arrives in Phase 8. */
export function TeamPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['staff'],
    queryFn: teamService.listStaff,
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-semibold text-espresso-900">Team</h1>
        <Button3D size="sm" onClick={() => setModalOpen(true)}>
          <UserPlus className="h-4 w-4" />
          Add staff
        </Button3D>
      </div>

      <Card3D padding="none">
        <Table
          columns={columns}
          rows={data ?? []}
          rowKey={(p) => p.id}
          loading={isLoading}
          emptyState={
            <span className="text-sm">No staff yet — add your first manager or cashier.</span>
          }
        />
      </Card3D>

      <CreateStaffModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => void refetch()}
      />
    </div>
  );
}
