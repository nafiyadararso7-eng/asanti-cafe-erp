import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Coffee } from 'lucide-react';
import { Card3D } from '@/components';

/** Centered, branded wrapper for all unauthenticated screens. */
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-cream-100 to-cream-200 px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
        className="w-full max-w-md"
      >
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-espresso-900 text-gold-400 shadow-card3d">
            <Coffee className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-espresso-900">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-espresso-500">{subtitle}</p>}
          </div>
        </div>
        <Card3D padding="lg">{children}</Card3D>
      </motion.div>
    </div>
  );
}
