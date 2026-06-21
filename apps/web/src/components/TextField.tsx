import { forwardRef, type InputHTMLAttributes, useId } from 'react';
import { cn } from '@/lib/cn';

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

/**
 * TextField — the brand's text input (PLan.MD §9). Build once, reuse
 * everywhere. NOTE: never use this for PINs — use <PinInput>.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-espresso-700">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={cn(
          'h-11 rounded-lg border bg-cream-50 px-3 text-sm text-espresso-900 shadow-pin',
          'placeholder:text-espresso-300 focus:outline-none focus:ring-2',
          error
            ? 'border-danger-500 focus:ring-danger-500'
            : 'border-espresso-200 focus:border-gold-500 focus:ring-gold-400',
          className,
        )}
        {...rest}
      />
      {error ? (
        <p className="text-xs text-danger-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-espresso-400">{hint}</p>
      ) : null}
    </div>
  );
});
