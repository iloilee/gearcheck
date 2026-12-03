import { describe, expect, it } from 'vitest';
import {
  computeIntervalStats,
  detectDoublePress,
  isStuckKey,
} from '../../src/modules/keyboard/utils/keyboardMetrics';

describe('keyboardMetrics', () => {
  it('flags double press when inter-press interval is within threshold', () => {
    expect(detectDoublePress(1000, 1045, 80)).toEqual({ isDoublePress: true, intervalMs: 45 });
    expect(detectDoublePress(1000, 1180, 80)).toEqual({ isDoublePress: false, intervalMs: 180 });
    expect(detectDoublePress(undefined, 1000, 80)).toEqual({ isDoublePress: false, intervalMs: null });
    expect(detectDoublePress(1000, 1000, 80)).toEqual({ isDoublePress: false, intervalMs: 0 });
  });

  it('computes response interval statistics cleanly', () => {
    expect(computeIntervalStats([20, 40, 60])).toEqual({ avgMs: 40, minMs: 20, maxMs: 60, count: 3 });
    expect(computeIntervalStats([])).toEqual({ avgMs: 0, minMs: 0, maxMs: 0, count: 0 });
  });

  it('identifies long-held stuck keys past threshold', () => {
    expect(isStuckKey(1000, 5200, 4000)).toBe(true);
    expect(isStuckKey(1000, 3500, 4000)).toBe(false);
    expect(isStuckKey(undefined, 5000, 4000)).toBe(false);
  });
});
