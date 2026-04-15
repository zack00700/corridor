import { durationMinutes, isWithinHours, formatDuration } from './time.utils';

describe('Time Utils', () => {
  describe('durationMinutes', () => {
    it('should calculate minutes between two dates', () => {
      const from = new Date('2026-04-10T10:00:00Z');
      const to = new Date('2026-04-10T12:30:00Z');
      expect(durationMinutes(from, to)).toBe(150);
    });

    it('should return 0 for same date', () => {
      const d = new Date();
      expect(durationMinutes(d, d)).toBe(0);
    });
  });

  describe('isWithinHours', () => {
    it('should return true for recent date', () => {
      const recent = new Date(Date.now() - 30 * 60_000); // 30 min ago
      expect(isWithinHours(recent, 1)).toBe(true);
    });

    it('should return false for old date', () => {
      const old = new Date(Date.now() - 48 * 3600_000); // 48h ago
      expect(isWithinHours(old, 6)).toBe(false);
    });
  });

  describe('formatDuration', () => {
    it('should format minutes < 60', () => {
      expect(formatDuration(45)).toBe('45 min');
    });

    it('should format hours only', () => {
      expect(formatDuration(120)).toBe('2h');
    });

    it('should format hours + minutes', () => {
      expect(formatDuration(150)).toBe('2h30');
    });

    it('should format single digit minutes with padding', () => {
      expect(formatDuration(65)).toBe('1h05');
    });
  });
});
