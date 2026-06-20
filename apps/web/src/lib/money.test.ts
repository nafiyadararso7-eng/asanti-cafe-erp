import { describe, it, expect } from 'vitest';
import { etb, formatETB, formatPercent } from './money';

describe('money', () => {
  describe('etb', () => {
    it('rounds to 2 decimal places', () => {
      expect(etb(1.005)).toBe(1.0); // banker-free round-half-up via *100
      expect(etb(1.234)).toBe(1.23);
      expect(etb(1.235)).toBe(1.24);
      expect(etb(10)).toBe(10);
    });

    it('handles zero and negatives', () => {
      expect(etb(0)).toBe(0);
      expect(etb(-4.567)).toBe(-4.57);
    });
  });

  describe('formatETB', () => {
    it('formats with thousands separators and 2dp', () => {
      expect(formatETB(1234.5)).toBe('ETB 1,234.50');
      expect(formatETB(0)).toBe('ETB 0.00');
      expect(formatETB(1000000)).toBe('ETB 1,000,000.00');
    });
  });

  describe('formatPercent', () => {
    it('formats a fraction as a percentage', () => {
      expect(formatPercent(0.305)).toBe('30.5%');
      expect(formatPercent(0.1, 0)).toBe('10%');
    });
  });
});
