import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { AuthShell } from '../components/AuthShell';
import { OwnerAuthForm } from '../components/OwnerAuthForm';
import { StaffPinForm } from '../components/StaffPinForm';
import { authService } from '../services/authService';

type Tab = 'owner' | 'staff';

const TAB_LABELS: Record<Tab, string> = {
  owner: 'Owner Login',
  staff: 'Staff Login',
};

/** Combined login: owner (email+password) or staff (phone+PIN). */
export function LoginPage() {
  const [tab, setTab] = useState<Tab>('owner');
  // null while we ask the DB. Drives whether the Owner tab offers sign-up:
  // sign-up appears only once we know no owner profile exists yet.
  const [ownerExists, setOwnerExists] = useState<boolean | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    authService
      .ownerExists()
      .then((exists) => {
        if (active) setOwnerExists(exists);
      })
      .catch(() => {
        // On error, assume an owner exists (hide sign-up). The DB unique index
        // is the real guard; this only decides which control is shown.
        if (active) setOwnerExists(true);
      });
    return () => {
      active = false;
    };
  }, []);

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
              'rounded-md py-2 text-sm font-semibold transition-colors',
              tab === t ? 'bg-cream-50 text-espresso-900 shadow-card3d' : 'text-espresso-500',
            )}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {tab === 'owner' ? (
        <OwnerAuthForm onAuthed={onAuthed} canSignUp={ownerExists === false} />
      ) : (
        <StaffPinForm onAuthed={onAuthed} />
      )}
    </AuthShell>
  );
}
