import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  calculatePollingRate,
  detectDoubleClick,
  detectScrollJump,
  type ScrollTick,
} from '../utils/mouseMetrics';

export interface MouseHistoryItem {
  id: string;
  label: string;
  detail: string;
  warning: boolean;
  timeLabel: string;
}

export function useMouseEngine(doubleClickThresholdMs = 80) {
  const [activeButtons, setActiveButtons] = useState<number[]>([]);
  const [buttonCounts, setButtonCounts] = useState<Record<number, number>>({});
  const [detectedExtraButtons, setDetectedExtraButtons] = useState<number[]>([]);
  const [doubleClickWarnings, setDoubleClickWarnings] = useState<Record<number, number>>({});
  const [lastClickIntervalMs, setLastClickIntervalMs] = useState<number | null>(null);
  const [cps, setCps] = useState(0);

  const [scrollUpCount, setScrollUpCount] = useState(0);
  const [scrollDownCount, setScrollDownCount] = useState(0);
  const [lastScrollDir, setLastScrollDir] = useState<'up' | 'down' | null>(null);
  const [scrollJumps, setScrollJumps] = useState(0);

  const [pointerCoords, setPointerCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [totalMovePixels, setTotalMovePixels] = useState(0);
  const [dpiAccumulatedPx, setDpiAccumulatedPx] = useState(0);
  const [trail, setTrail] = useState<{ x: number; y: number }[]>([]);
  const [pollingTimestamps, setPollingTimestamps] = useState<number[]>([]);
  const [history, setHistory] = useState<MouseHistoryItem[]>([]);

  const lastButtonDownRef = useRef<Map<number, number>>(new Map());
  const clickWindowRef = useRef<number[]>([]);
  const scrollTicksRef = useRef<ScrollTick[]>([]);
  const lastMovePosRef = useRef<{ x: number; y: number } | null>(null);

  const totalClicks = useMemo(
    () => Object.values(buttonCounts).reduce((sum, n) => sum + n, 0),
    [buttonCounts]
  );

  const totalDoubleClickWarnings = useMemo(
    () => Object.values(doubleClickWarnings).reduce((sum, n) => sum + n, 0),
    [doubleClickWarnings]
  );

  const pollingStats = useMemo(() => calculatePollingRate(pollingTimestamps), [pollingTimestamps]);

  const pushHistory = useCallback((label: string, detail: string, warning = false) => {
    setHistory((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        detail,
        warning,
        timeLabel: new Date().toLocaleTimeString(),
      },
      ...prev.slice(0, 29),
    ]);
  }, []);

  const handleMouseDown = useCallback(
    (button: number) => {
      const now = performance.now();
      setActiveButtons((prev) => (prev.includes(button) ? prev : [...prev, button]));
      setButtonCounts((prev) => ({ ...prev, [button]: (prev[button] ?? 0) + 1 }));

      if (button >= 3) {
        setDetectedExtraButtons((prev) => (prev.includes(button) ? prev : [...prev, button]));
      }

      const prevTime = lastButtonDownRef.current.get(button);
      const dbl = detectDoubleClick(prevTime, now, doubleClickThresholdMs);
      lastButtonDownRef.current.set(button, now);

      if (dbl.intervalMs !== null) {
        setLastClickIntervalMs(dbl.intervalMs);
      }

      if (dbl.isDoubleClick) {
        setDoubleClickWarnings((prev) => ({ ...prev, [button]: (prev[button] ?? 0) + 1 }));
        pushHistory(`Btn ${button}`, `Double-Click Alert (${dbl.intervalMs} ms)`, true);
      } else {
        pushHistory(`Btn ${button}`, dbl.intervalMs !== null ? `${dbl.intervalMs} ms` : 'Pressed', false);
      }

      clickWindowRef.current = [...clickWindowRef.current.filter((t) => now - t <= 1000), now];
      setCps(clickWindowRef.current.length);
    },
    [doubleClickThresholdMs, pushHistory]
  );

  const handleMouseUp = useCallback((button: number) => {
    setActiveButtons((prev) => prev.filter((b) => b !== button));
  }, []);

  const handleWheel = useCallback(
    (deltaY: number) => {
      if (deltaY === 0) return;
      const now = performance.now();
      const dir: 1 | -1 = deltaY < 0 ? 1 : -1;

      if (dir === 1) {
        setScrollUpCount((c) => c + 1);
        setLastScrollDir('up');
      } else {
        setScrollDownCount((c) => c + 1);
        setLastScrollDir('down');
      }

      const nextTicks = [...scrollTicksRef.current.slice(-40), { dir, ts: now }];
      const prevJumps = detectScrollJump(scrollTicksRef.current, 150);
      const nextJumps = detectScrollJump(nextTicks, 150);
      scrollTicksRef.current = nextTicks;

      if (nextJumps > prevJumps) {
        setScrollJumps((j) => j + (nextJumps - prevJumps));
        pushHistory('Scroll', 'Scroll Jump detected (<150ms reversal)', true);
      }
    },
    [pushHistory]
  );

  const handlePointerMove = useCallback((clientX: number, clientY: number, movementX: number, movementY: number, coalescedTimestamps?: number[]) => {
    setPointerCoords({ x: Math.round(clientX), y: Math.round(clientY) });

    let dx = movementX;
    let dy = movementY;
    if (dx === 0 && dy === 0 && lastMovePosRef.current) {
      dx = clientX - lastMovePosRef.current.x;
      dy = clientY - lastMovePosRef.current.y;
    }
    lastMovePosRef.current = { x: clientX, y: clientY };

    const dist = Math.hypot(dx, dy);
    if (dist > 0 && dist < 800) {
      setTotalMovePixels((p) => p + dist);
      setDpiAccumulatedPx((p) => p + dist);
    }

    setTrail((prev) => [...prev.slice(-45), { x: clientX, y: clientY }]);

    const samples = coalescedTimestamps && coalescedTimestamps.length > 0 ? coalescedTimestamps : [performance.now()];
    setPollingTimestamps((prev) => [...prev, ...samples].slice(-180));
  }, []);

  const resetDpiDistance = useCallback(() => {
    setDpiAccumulatedPx(0);
    lastMovePosRef.current = null;
  }, []);

  const reset = useCallback(() => {
    lastButtonDownRef.current.clear();
    clickWindowRef.current = [];
    scrollTicksRef.current = [];
    lastMovePosRef.current = null;
    setActiveButtons([]);
    setButtonCounts({});
    setDetectedExtraButtons([]);
    setDoubleClickWarnings({});
    setLastClickIntervalMs(null);
    setCps(0);
    setScrollUpCount(0);
    setScrollDownCount(0);
    setLastScrollDir(null);
    setScrollJumps(0);
    setTotalMovePixels(0);
    setDpiAccumulatedPx(0);
    setTrail([]);
    setPollingTimestamps([]);
    setHistory([]);
  }, []);

  // Decay CPS back to 0 when user stops clicking
  useEffect(() => {
    if (cps === 0) return;
    const id = window.setInterval(() => {
      const now = performance.now();
      clickWindowRef.current = clickWindowRef.current.filter((t) => now - t <= 1000);
      setCps(clickWindowRef.current.length);
    }, 250);
    return () => window.clearInterval(id);
  }, [cps]);

  // Ensure buttons don't remain active if window loses focus
  useEffect(() => {
    const clearButtons = () => setActiveButtons([]);
    window.addEventListener('blur', clearButtons);
    window.addEventListener('mouseup', clearButtons);
    return () => {
      window.removeEventListener('blur', clearButtons);
      window.removeEventListener('mouseup', clearButtons);
    };
  }, []);

  return {
    activeButtons,
    buttonCounts,
    detectedExtraButtons,
    doubleClickWarnings,
    totalDoubleClickWarnings,
    totalClicks,
    lastClickIntervalMs,
    cps,
    scrollUpCount,
    scrollDownCount,
    lastScrollDir,
    scrollJumps,
    pointerCoords,
    totalMovePixels,
    dpiAccumulatedPx,
    trail,
    pollingStats,
    history,
    handleMouseDown,
    handleMouseUp,
    handleWheel,
    handlePointerMove,
    resetDpiDistance,
    reset,
  };
}
