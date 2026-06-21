import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Coffee, LogOut, Users, UserCircle, LayoutDashboard } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button3D } from '@/components';
import { useAuth } from '../hooks/useAuth';
import { useIdleLock } from '../hooks/useIdleLock';
import { useLockStore } from '../store/lockStore';
import { LockScreen } from './LockScreen';

const navItems = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    end: true,
    roles: ['owner', 'manager', 'cashier'],
  },
  { to: '/team', label: 'Team', icon: Users, end: false, roles: ['owner'] },
  {
    to: '/account',
    label: 'Account',
    icon: UserCircle,
    end: false,
    roles: ['owner', 'manager', 'cashier'],
  },
] as const;

/** Authenticated app shell: header, role-aware nav, idle lock + lock screen. */
export function AppLayout() {
  const { profile, signOut } = useAuth();
  const locked = useLockStore((s) => s.locked);
  const navigate = useNavigate();
  useIdleLock(true);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-cream-100">
      <header className="border-b border-espresso-100 bg-cream-50">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-espresso-900 text-gold-400">
              <Coffee className="h-5 w-5" />
            </div>
            <span className="font-display font-bold text-espresso-900">Asanti</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-espresso-500 sm:inline">
              {profile?.full_name} · <span className="capitalize">{profile?.role}</span>
            </span>
            <Button3D variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" />
              Sign out
            </Button3D>
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 px-2">
          {navItems
            .filter((item) => profile && (item.roles as readonly string[]).includes(profile.role))
            .map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'border-gold-500 text-espresso-900'
                      : 'border-transparent text-espresso-500 hover:text-espresso-800',
                  )
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>

      {locked && <LockScreen />}
    </div>
  );
}
