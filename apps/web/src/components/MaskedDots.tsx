import { cn } from '@/lib/cn';

export interface MaskedDotsProps {
  /** Total number of slots. */
  length: number;
  /** How many slots are filled. */
  filled: number;
  /** Render in error state (used with the shake animation). */
  error?: boolean;
}

/**
 * MaskedDots — purely visual PIN representation. Renders filled / empty dots.
 * NEVER renders the actual digits (PLan.MD §11 rule 6: "PIN never rendered").
 * Always used inside <PinInput>; do not use a raw input for PINs anywhere.
 */
export function MaskedDots({ length, filled, error = false }: MaskedDotsProps) {
  return (
    <div className="flex items-center justify-center gap-3" aria-hidden>
      {Array.from({ length }).map((_, i) => {
        const isFilled = i < filled;
        return (
          <span
            key={i}
            className={cn(
              'h-4 w-4 rounded-full border-2 transition-colors duration-150',
              error
                ? 'border-danger-500 bg-danger-500'
                : isFilled
                  ? 'border-espresso-800 bg-espresso-800'
                  : 'border-espresso-300 bg-transparent',
            )}
          />
        );
      })}
    </div>
  );
}
