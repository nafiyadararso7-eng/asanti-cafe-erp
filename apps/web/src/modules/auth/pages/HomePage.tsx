import { CheckCircle2 } from 'lucide-react';
import { Card3D } from '@/components';
import { useAuth } from '../hooks/useAuth';

/**
 * Authenticated landing for Phase 1. The real dashboard (KPIs, charts, realtime)
 * arrives in Phase 7. For now it confirms auth works end-to-end.
 */
export function HomePage() {
  const { profile } = useAuth();
  return (
    <div className="flex flex-col gap-5">
      <Card3D padding="lg">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-success-500" />
          <div>
            <h1 className="font-display text-lg font-semibold text-espresso-900">
              Signed in as {profile?.full_name}
            </h1>
            <p className="mt-1 text-sm text-espresso-600">
              Role: <span className="capitalize">{profile?.role}</span>. Phase 1 (schema, RLS &
              auth) is live. The dashboard, inventory, recipes and POS land in later phases.
            </p>
          </div>
        </div>
      </Card3D>
    </div>
  );
}
