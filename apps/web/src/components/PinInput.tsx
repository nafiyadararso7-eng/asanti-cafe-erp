import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { MaskedDots } from './MaskedDots';

export interface PinInputProps {
  /** PIN length. Defaults to 4 (café standard). */
  length?: number;
  /** Called with the full PIN once `length` digits are entered. */
  onComplete: (pin: string) => void;
  /** Set true to trigger the shake + error styling (e.g. wrong PIN). */
  error?: boolean;
  /** Disable input (e.g. while verifying or during lockout). */
  disabled?: boolean;
  /** Accessible label for the hidden input. */
  label?: string;
  /** Bump this value to clear the current entry (e.g. after a failed attempt). */
  resetSignal?: number;
  autoFocus?: boolean;
}

/**
 * PinInput — the ONE canonical PIN entry component (PLan.MD §9 + §7.2 + §11.6).
 *
 * Rules baked in, never re-implemented elsewhere:
 *  - Masked dots only, no show/hide toggle.
 *  - Digits are never logged and never rendered as text.
 *  - Auto-advance: fires `onComplete` automatically at `length`.
 *  - Shake on error.
 *
 * An ESLint rule (added in CI hardening) forbids raw PIN inputs outside this
 * component. Always use <PinInput>.
 */
export function PinInput({
  length = 4,
  onComplete,
  error = false,
  disabled = false,
  label = 'Enter PIN',
  resetSignal = 0,
  autoFocus = true,
}: PinInputProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Clear entry whenever the parent bumps resetSignal (e.g. after a wrong PIN).
  useEffect(() => {
    setValue('');
  }, [resetSignal]);

  useEffect(() => {
    if (autoFocus && !disabled) inputRef.current?.focus();
  }, [autoFocus, disabled]);

  const handleChange = useCallback(
    (raw: string) => {
      // Digits only; clamp to length. No logging of `raw`.
      const digits = raw.replace(/\D/g, '').slice(0, length);
      setValue(digits);
      if (digits.length === length) {
        onComplete(digits);
      }
    },
    [length, onComplete],
  );

  return (
    <div className={cn('flex flex-col items-center gap-4', error && 'animate-shake')}>
      <button
        type="button"
        className="cursor-text"
        onClick={() => inputRef.current?.focus()}
        tabIndex={-1}
        aria-hidden
      >
        <MaskedDots length={length} filled={value.length} error={error} />
      </button>

      {/*
        The real input is visually hidden (not display:none, so it stays
        focusable for hardware keyboards and numeric soft keyboards on tablets).
        type="password" + autoComplete="off" keep the OS from surfacing it.
      */}
      <input
        ref={inputRef}
        type="password"
        inputMode="numeric"
        autoComplete="off"
        aria-label={label}
        disabled={disabled}
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        className="absolute h-px w-px overflow-hidden opacity-0"
        maxLength={length}
      />
    </div>
  );
}
