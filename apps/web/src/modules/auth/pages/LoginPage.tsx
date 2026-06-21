import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { AuthShell } from '../components/AuthShell';
import { OwnerAuthForm } from '../components/OwnerAuthForm';
import { StaffPinForm } from '../components/StaffPinForm';

type Tab = 'owner' | 'staff';

/** Combined login: owner (email+password) or staff (phone+PIN). */
export function LoginPage() {
  const [tab, setTab] = useState<Tab>('owner');
  const navigate = useNavigate();

  const onAuthed = () => navigate('/', { replace: true });

  return (
    <AuthShell title="Asanti Café & Restaurant" subtitle="Sign in to continue">
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-espresso-50 p-1">
        {(['owner', 'staff'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              'rounded-md py-2 text-sm font-semibold capitalize transition-colors',
              tab === t ? 'bg-cream-50 text-espresso-900 shadow-card3d' : 'text-espresso-500',
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'owner' ? (
        <OwnerAuthForm onAuthed={onAuthed} />
      ) : (
        <StaffPinForm onAuthed={onAuthed} />
      )}
    </AuthShell>
  );
}
