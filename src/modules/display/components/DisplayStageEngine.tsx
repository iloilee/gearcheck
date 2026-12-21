import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, Maximize2, Minimize2, Pause, Play, X } from 'lucide-react';
import { useLanguage } from '../../../app/providers/AppProviders';
import { useFullscreen } from '../../../components/fullscreen/useFullscreen';
import type { DisplayPattern } from './DisplayCanvasPatterns';

interface DisplayStageEngineProps {
  patterns: DisplayPattern[];
  isOpen: boolean;
  initialIndex?: number;
  onClose: () => void;
}

export function DisplayStageEngine({ patterns, isOpen, initialIndex = 0, onClose }: DisplayStageEngineProps) {
  const { t } = useLanguage();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { isFullscreen, isSupported, toggleFullscreen, exitFullscreen } = useFullscreen(stageRef);

  const [index, setIndex] = useState(initialIndex);
  const [hudVisible, setHudVisible] = useState(true);
  const [autoCycle, setAutoCycle] = useState(false);
  const [intervalSec, setIntervalSec] = useState(3);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIndex(initialIndex);
      setHudVisible(true);
      window.setTimeout(() => {
        stageRef.current?.focus();
      }, 0);
    }
  }, [isOpen, initialIndex]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const scheduleHudHide = useCallback(() => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    setHudVisible(true);
    hideTimerRef.current = window.setTimeout(() => {
      setHudVisible(false);
    }, 2500);
  }, []);

  const goNext = useCallback(() => {
    if (patterns.length === 0) return;
    setIndex((prev) => (prev + 1) % patterns.length);
  }, [patterns.length]);

  const goPrev = useCallback(() => {
    if (patterns.length === 0) return;
    setIndex((prev) => (prev - 1 + patterns.length) % patterns.length);
  }, [patterns.length]);

  const handleClose = useCallback(async () => {
    setAutoCycle(false);
    if (isFullscreen) {
      await exitFullscreen();
    }
    onClose();
  }, [isFullscreen, exitFullscreen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    scheduleHudHide();
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [isOpen, scheduleHudHide]);

  useEffect(() => {
    if (!isOpen || !autoCycle || patterns.length <= 1) return;
    const id = window.setInterval(goNext, intervalSec * 1000);
    return () => window.clearInterval(id);
  }, [isOpen, autoCycle, intervalSec, goNext, patterns.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        void toggleFullscreen();
      } else if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setAutoCycle((prev) => !prev);
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setHudVisible((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (!isFullscreen) {
          void handleClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, goNext, goPrev, toggleFullscreen, handleClose, isFullscreen]);

  if (!isOpen || patterns.length === 0) return null;

  const current = patterns[index] ?? patterns[0];

  return (
    <div
      ref={stageRef}
      role="dialog"
      aria-modal="true"
      aria-label={current.label}
      tabIndex={-1}
      data-testid="display-stage"
      onMouseMove={scheduleHudHide}
      onClick={() => {
        if (!hudVisible) {
          scheduleHudHide();
          return;
        }
        if (patterns.length > 1) goNext();
      }}
      className="fixed inset-0 z-50 select-none overflow-hidden bg-black outline-none"
    >
      <div className="sr-only" aria-live="polite">
        {current.label}
      </div>
      {current.render()}

      <div
        onClick={(e) => e.stopPropagation()}
        className={`fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center gap-2 rounded-2xl border border-[#25334d] bg-[#090d16]/90 px-3.5 py-2 text-xs text-[#f1f5f9] shadow-2xl backdrop-blur transition-opacity duration-200 ${
          hudVisible ? 'opacity-100' : 'pointer-events-none invisible opacity-0'
        }`}
      >
        {patterns.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous pattern"
            className="rounded-lg border border-[#25334d] p-1.5 hover:border-[#60a5fa] hover:text-[#60a5fa]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        <div className="px-2 font-mono" data-testid="display-stage-label">
          <span className="font-semibold text-[#60a5fa]">{current.label}</span>
          {patterns.length > 1 && (
            <span className="ml-2 text-[#94a3b8]">
              {index + 1}/{patterns.length}
            </span>
          )}
        </div>

        {patterns.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next pattern"
            className="rounded-lg border border-[#25334d] p-1.5 hover:border-[#60a5fa] hover:text-[#60a5fa]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        {patterns.length > 1 && (
          <div className="flex items-center gap-1.5 border-l border-[#25334d] pl-2">
            <button
              type="button"
              onClick={() => setAutoCycle((prev) => !prev)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-medium ${
                autoCycle
                  ? 'border-[#3b82f6] bg-[#3b82f6]/20 text-[#60a5fa]'
                  : 'border-[#25334d] text-[#f1f5f9] hover:border-[#3b82f6]'
              }`}
            >
              {autoCycle ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{t.display.autoCycle}</span>
            </button>
            <select
              aria-label="Auto-cycle interval"
              value={intervalSec}
              onChange={(e) => setIntervalSec(Number(e.target.value))}
              className="rounded-lg border border-[#25334d] bg-[#111827] px-1.5 py-1 font-mono text-xs text-[#f1f5f9]"
            >
              {[1, 2, 3, 5, 8, 10].map((s) => (
                <option key={s} value={s}>
                  {s}s
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex items-center gap-1.5 border-l border-[#25334d] pl-2">
          {isSupported && (
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              className="inline-flex items-center gap-1 rounded-lg border border-[#25334d] px-2.5 py-1 hover:border-[#60a5fa] hover:text-[#60a5fa]"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span>{isFullscreen ? t.common.exitFullscreen : t.common.fullscreen}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setHudVisible(false)}
            aria-label={t.display.hideHud}
            title={t.display.hideHud}
            className="rounded-lg border border-[#25334d] p-1.5 hover:border-[#60a5fa] hover:text-[#60a5fa]"
          >
            <EyeOff className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => void handleClose()}
            data-testid="exit-display-stage"
            className="inline-flex items-center gap-1 rounded-lg bg-rose-600/90 px-2.5 py-1 font-semibold text-white hover:bg-rose-500"
          >
            <X className="h-3.5 w-3.5" />
            <span>Esc</span>
          </button>
        </div>
      </div>

      {!hudVisible && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setHudVisible(true);
          }}
          aria-label={t.display.showHud}
          className="fixed bottom-3 right-3 z-50 rounded-full border border-[#25334d] bg-[#090d16]/85 p-2.5 text-[#f1f5f9] opacity-75 transition hover:opacity-100"
        >
          <Eye className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
