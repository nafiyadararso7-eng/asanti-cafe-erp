/**
 * Money — ETB (Ethiopian Birr) only (PLan.MD §8.4).
 *
 * Per §11 rule 3, authoritative money math happens in the database. JS uses
 * this module only to (a) round display values to 2dp and (b) format. Never add
 * raw numerics for money elsewhere — route through here.
 */
export type ETB = number & { readonly __brand: 'ETB' };

/** Coerce a number into a 2-decimal ETB value. */
export const etb = (n: number): ETB => (Math.round(n * 100) / 100) as ETB;

/** Format as `ETB 1,234.56`. */
export const formatETB = (n: number): string =>
  `ETB ${n.toLocaleString('en-ET', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

/** Format a fraction (0–1) as a percentage string, e.g. 0.305 -> "30.5%". */
export const formatPercent = (fraction: number, digits = 1): string =>
  `${(fraction * 100).toFixed(digits)}%`;
