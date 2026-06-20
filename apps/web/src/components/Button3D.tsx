import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

export interface Button3DProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
}

const variantMap: Record<Variant, string> = {
  primary: 'bg-gold-500 text-espresso-900 hover:bg-gold-400 focus-visible:ring-gold-600',
  secondary: 'bg-espresso-800 text-cream-50 hover:bg-espresso-700 focus-visible:ring-espresso-600',
  ghost:
    'bg-transparent text-espresso-800 shadow-none hover:bg-espresso-50 focus-visible:ring-espresso-300',
  danger: 'bg-danger-500 text-white hover:bg-danger-600 focus-visible:ring-danger-600',
};

const sizeMap: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
};

/**
 * Button3D — the brand's pressable 3D button (PLan.MD §9). The pressed feel
 * comes from the `shadow-button3d` / `shadow-button3d-active` tokens plus a
 * 1px translate on `:active`. Build once, reuse everywhere.
 */
export const Button3D = forwardRef<HTMLButtonElement, Button3DProps>(function Button3D(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    className,
    disabled,
    children,
    ...rest
  },
  ref,
) {
  const isGhost = variant === 'ghost';
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 rounded-lg font-semibold',
        'transition-all duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-60',
        !isGhost && 'shadow-button3d active:translate-y-px active:shadow-button3d-active',
        variantMap[variant],
        sizeMap[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
});
