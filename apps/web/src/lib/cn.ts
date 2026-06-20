/**
 * Minimal className joiner. Filters falsy values and joins with spaces.
 * Kept dependency-free; if class-merge conflicts become a problem later we can
 * swap in `tailwind-merge`.
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
