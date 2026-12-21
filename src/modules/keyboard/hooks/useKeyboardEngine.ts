import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { computeIntervalStats, detectDoublePress, isStuckKey } from '../utils/keyboardMetrics';

export interface KeyHistoryItem {
  id: string;
  code: string;
  key: string;
  type: 'down' | 'up';
  timeLabel: string;
  intervalMs: number | null;
  chatter: boolean;
}

export interface UseKeyboardEngineOptions {
  enabled?: boolean;
  preventDefaults?: boolean;
  preventTab?: boolean;
  soundEnabled?: boolean;
  chatterThresholdMs?: number;
  stuckThresholdMs?: number;
}

function playClickSound() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.025);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.03);
    osc.onended = () => {
      void ctx.close();
    };
  } catch {
    // Ignore audio restrictions in headless/restricted browsers
  }
}

export function useKeyboardEngine(options: UseKeyboardEngineOptions = {}) {
  const {
    enabled = true,
    preventDefaults = true,
    preventTab = false,
    soundEnabled = false,
    chatterThresholdMs = 50,
    stuckThresholdMs = 4000,
  } = options;

  const [activeCodes, setActiveCodes] = useState<string[]>([]);
  const [testedCodes, setTestedCodes] = useState<string[]>([]);
  const [stuckCodes, setStuckCodes] = useState<string[]>([]);
  const [chatterWarnings, setChatterWarnings] = useState<Record<string, number>>({});
  const [pressCounts, setPressCounts] = useState<Record<string, number>>({});
  const [totalPresses, setTotalPresses] = useState(0);
  const [peakRollover, setPeakRollover] = useState(0);
  const [intervals, setIntervals] = useState<number[]>([]);
  const [lastKeyInfo, setLastKeyInfo] = useState<{ code: string; key: string; intervalMs: number | null } | null>(null);
  const [history, setHistory] = useState<KeyHistoryItem[]>([]);

  const activeMapRef = useRef<Map<string, number>>(new Map());
  const lastKeyUpPerCodeRef = useRef<Map<string, number>>(new Map());
  const lastAnyKeyDownRef = useRef<number | undefined>(undefined);

  const syncActiveList = useCallback(() => {
    const keys = Array.from(activeMapRef.current.keys());
    setActiveCodes(keys);
    setPeakRollover((prev) => (keys.length > prev ? keys.length : prev));
  }, []);

  const clearHeldKeys = useCallback(() => {
    if (activeMapRef.current.size === 0) return;
    activeMapRef.current.clear();
    setActiveCodes([]);
    setStuckCodes([]);
  }, []);

  const reset = useCallback(() => {
    activeMapRef.current.clear();
    lastKeyUpPerCodeRef.current.clear();
    lastAnyKeyDownRef.current = undefined;
    setActiveCodes([]);
    setTestedCodes([]);
    setStuckCodes([]);
    setChatterWarnings({});
    setPressCounts({});
    setTotalPresses(0);
    setPeakRollover(0);
    setIntervals([]);
    setLastKeyInfo(null);
    setHistory([]);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const shouldIgnoreTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (shouldIgnoreTarget(e.target)) return;

      if (preventDefaults) {
        if (
          /^F\d{1,2}$/.test(e.code) ||
          e.code === 'Space' ||
          e.code.startsWith('Arrow') ||
          e.code === 'AltLeft' ||
          e.code === 'AltRight' ||
          e.code === 'ContextMenu' ||
          e.code === 'Backspace' ||
          (preventTab && e.code === 'Tab')
        ) {
          e.preventDefault();
        }
      }

      const code = e.code || e.key;
      if (!code || e.repeat) return;

      const isImeComposing = e.isComposing || e.key === 'Process' || e.keyCode === 229;

      const now = performance.now();
      activeMapRef.current.set(code, now);
      syncActiveList();

      if (soundEnabled) playClickSound();

      // Measure true switch contact bounce from previous keyup -> current keydown
      const prevUpForCode = lastKeyUpPerCodeRef.current.get(code);
      const chatterCheck = isImeComposing
        ? { isDoublePress: false, intervalMs: null }
        : detectDoublePress(prevUpForCode, now, chatterThresholdMs);

      const interEventMs =
        lastAnyKeyDownRef.current !== undefined ? Number((now - lastAnyKeyDownRef.current).toFixed(1)) : null;
      lastAnyKeyDownRef.current = now;

      if (interEventMs !== null && interEventMs >= 0 && interEventMs < 5000) {
        setIntervals((prev) => [...prev.slice(-99), interEventMs]);
      }

      setTotalPresses((prev) => prev + 1);
      setPressCounts((prev) => ({ ...prev, [code]: (prev[code] ?? 0) + 1 }));
      setLastKeyInfo({ code, key: e.key, intervalMs: interEventMs });

      if (chatterCheck.isDoublePress) {
        setChatterWarnings((prev) => ({ ...prev, [code]: (prev[code] ?? 0) + 1 }));
      }

      setHistory((prev) => [
        {
          id: `${now}-${code}-down-${Math.random().toString(36).slice(2, 6)}`,
          code,
          key: e.key === ' ' ? 'Space' : e.key,
          type: 'down' as const,
          timeLabel: new Date().toLocaleTimeString(),
          intervalMs: chatterCheck.intervalMs ?? interEventMs,
          chatter: chatterCheck.isDoublePress,
        },
        ...prev.slice(0, 29),
      ]);

      // OS Meta key often steals focus before keyup fires
      if (code === 'MetaLeft' || code === 'MetaRight') {
        window.setTimeout(() => {
          if (!document.hasFocus()) clearHeldKeys();
        }, 120);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (shouldIgnoreTarget(e.target)) return;
      const code = e.code || e.key;
      if (!code) return;

      const now = performance.now();
      activeMapRef.current.delete(code);
      lastKeyUpPerCodeRef.current.set(code, now);
      syncActiveList();

      setTestedCodes((prev) => (prev.includes(code) ? prev : [...prev, code]));
      setStuckCodes((prev) => prev.filter((c) => c !== code));

      setHistory((prev) => [
        {
          id: `${now}-${code}-up-${Math.random().toString(36).slice(2, 6)}`,
          code,
          key: e.key === ' ' ? 'Space' : e.key,
          type: 'up' as const,
          timeLabel: new Date().toLocaleTimeString(),
          intervalMs: null,
          chatter: false,
        },
        ...prev.slice(0, 29),
      ]);
    };

    const onVisibility = () => {
      if (document.hidden) clearHeldKeys();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearHeldKeys);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearHeldKeys);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled, preventDefaults, preventTab, soundEnabled, chatterThresholdMs, syncActiveList, clearHeldKeys]);

  // Monitor stuck keys periodically while keys are held down
  useEffect(() => {
    if (!enabled || activeCodes.length === 0) {
      setStuckCodes([]);
      return;
    }
    const id = window.setInterval(() => {
      const now = performance.now();
      const stuck: string[] = [];
      activeMapRef.current.forEach((since, code) => {
        if (isStuckKey(since, now, stuckThresholdMs)) {
          stuck.push(code);
        }
      });
      setStuckCodes(stuck);
    }, 400);
    return () => window.clearInterval(id);
  }, [enabled, activeCodes.length, stuckThresholdMs]);

  const intervalStats = useMemo(() => computeIntervalStats(intervals), [intervals]);
  const totalChatterWarnings = useMemo(
    () => Object.values(chatterWarnings).reduce((acc, v) => acc + v, 0),
    [chatterWarnings]
  );

  return {
    activeCodes,
    testedCodes,
    stuckCodes,
    chatterWarnings,
    totalChatterWarnings,
    pressCounts,
    totalPresses,
    peakRollover,
    intervalStats,
    lastKeyInfo,
    history,
    reset,
  };
}
