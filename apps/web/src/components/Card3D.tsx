import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface Card3DProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds an interactive lift on hover. Use for clickable cards. */
  interactive?: boolean;
  /** Visual padding scale. */
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingMap: Record<NonNullable<Card3DProps['padding']>, string> = {
  none: '',
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-7',
};

/**
 * Card3D — the brand's raised-surface card (PLan.MD §9). The 3D look comes from
 * the layered `shadow-card3d` token, never inline shadows. Build once, reuse
 * everywhere.
 */
export const Card3D = forwardRef<HTMLDivElement, Card3DProps>(function Card3D(
  { interactive = false, padding = 'md', className, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-xl border border-espresso-100 bg-cream-50 shadow-card3d',
        'transition-shadow duration-200',
        interactive && 'cursor-pointer hover:shadow-card3d-hover',
        paddingMap[padding],
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
});
