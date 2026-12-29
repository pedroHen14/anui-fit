import { describe, it, expect } from 'vitest';
import { formatDate, formatCurrency, formatWeight } from './format';

describe('formatDate', () => {
  it('should format date string to locale format', () => {
    const result = formatDate('2026-05-21');
    expect(result).toBe('21/5/2026');
  });

  it('should format Date object to locale format', () => {
    const date = new Date('2026-05-21');
    const result = formatDate(date);
    expect(result).toContain('21');
  });
});

describe('formatCurrency', () => {
  it('should format number as BRL currency', () => {
    const result = formatCurrency(99.9);
    expect(result).toContain('99');
  });

  it('should format zero currency', () => {
    const result = formatCurrency(0);
    expect(result).toContain('0');
  });
});

describe('formatWeight', () => {
  it('should format weight with kg suffix', () => {
    const result = formatWeight(75.5);
    expect(result).toBe('75.5 kg');
  });

  it('should format with one decimal place', () => {
    const result = formatWeight(80);
    expect(result).toBe('80.0 kg');
  });
});
