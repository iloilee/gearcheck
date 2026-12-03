import { describe, expect, it } from 'vitest';
import { computeAspectRatio, estimateRefreshRate } from '../../src/modules/display/utils/displayMetrics';

describe('displayMetrics', () => {
  it('estimates 60Hz refresh rate from 16.67ms frame deltas', () => {
    const timestamps = Array.from({ length: 61 }, (_, i) => i * (1000 / 60));
    const res = estimateRefreshRate(timestamps);
    expect(res.hz).toBeCloseTo(60, 0);
    expect(res.stabilityPct).toBe(100);
    expect(res.sampleCount).toBe(60);
  });

  it('estimates 144Hz refresh rate from ~6.94ms frame deltas', () => {
    const timestamps = Array.from({ length: 120 }, (_, i) => i * (1000 / 144));
    const res = estimateRefreshRate(timestamps);
    expect(res.hz).toBeCloseTo(144, 0);
    expect(res.avgFrameMs).toBeCloseTo(6.94, 1);
  });

  it('returns zeroes when fewer than 2 timestamps are provided', () => {
    expect(estimateRefreshRate([])).toEqual({
      hz: 0,
      avgFrameMs: 0,
      minFrameMs: 0,
      maxFrameMs: 0,
      stabilityPct: 0,
      sampleCount: 0,
    });
    expect(estimateRefreshRate([100]).hz).toBe(0);
  });

  it('computes reduced aspect ratios accurately', () => {
    expect(computeAspectRatio(1920, 1080)).toBe('16:9');
    expect(computeAspectRatio(2560, 1440)).toBe('16:9');
    expect(computeAspectRatio(1920, 1200)).toBe('16:10 (8:5)');
    expect(computeAspectRatio(3440, 1440)).toBe('43:18');
    expect(computeAspectRatio(0, 1080)).toBe('N/A');
  });
});
