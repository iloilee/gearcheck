import { describe, expect, it } from 'vitest';
import {
  calculatePollingRate,
  detectDoubleClick,
  detectScrollJump,
  estimateDpi,
} from '../../src/modules/mouse/utils/mouseMetrics';

describe('mouseMetrics', () => {
  it('detects double-click chatter within threshold', () => {
    expect(detectDoubleClick(500, 540, 80)).toEqual({ isDoubleClick: true, intervalMs: 40 });
    expect(detectDoubleClick(500, 720, 80)).toEqual({ isDoubleClick: false, intervalMs: 220 });
    expect(detectDoubleClick(undefined, 500, 80)).toEqual({ isDoubleClick: false, intervalMs: null });
  });

  it('detects sudden opposite-direction scroll jumps inside windowMs', () => {
    expect(
      detectScrollJump(
        [
          { dir: -1, ts: 100 },
          { dir: -1, ts: 130 },
          { dir: 1, ts: 170 }, // sudden reverse within 40ms
          { dir: -1, ts: 210 }, // jumps back within 40ms
        ],
        150
      )
    ).toBe(2);

    expect(
      detectScrollJump(
        [
          { dir: -1, ts: 100 },
          { dir: 1, ts: 400 }, // intentional reversal after 300ms > 150ms
        ],
        150
      )
    ).toBe(0);
  });

  it('calculates polling rate from pointer timestamps', () => {
    const timestamps = Array.from({ length: 101 }, (_, i) => i * 1); // 1ms interval => 1000Hz
    const stats = calculatePollingRate(timestamps);
    expect(stats.hz).toBe(1000);
    expect(stats.avgIntervalMs).toBe(1);
    expect(stats.stabilityPct).toBe(100);
    expect(calculatePollingRate([])).toEqual({ hz: 0, avgIntervalMs: 0, sampleCount: 0, stabilityPct: 0 });
  });

  it('estimates DPI from pixel delta and physical ruler distance', () => {
    expect(estimateDpi(1600, 2, 'inch')).toEqual({ dpi: 800, pixelsPerCm: 315 });
    expect(estimateDpi(1600, 5.08, 'cm')).toEqual({ dpi: 800, pixelsPerCm: 315 });
    expect(estimateDpi(0, 5, 'cm')).toEqual({ dpi: 0, pixelsPerCm: 0 });
  });
});
