import { useEffect, useRef, useState } from 'react';
import { Maximize, Pause, Play, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../../app/providers/AppProviders';
import { useFullscreen } from '../../../components/fullscreen/useFullscreen';
import { estimateRefreshRate, getScreenInfo } from '../utils/displayMetrics';

export function ResolutionInfoPanel() {
  const { locale } = useLanguage();
  const [info, setInfo] = useState(() => getScreenInfo());

  useEffect(() => {
    const update = () => setInfo(getScreenInfo());
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const cards = [
    {
      label: locale === 'vi' ? 'Độ phân giải Logic (screen)' : 'Screen Resolution (CSS px)',
      value: `${info.screenWidth} × ${info.screenHeight}`,
    },
    {
      label: locale === 'vi' ? 'Ước tính điểm ảnh vật lý (× DPR)' : 'Est. Physical Pixels (× DPR)',
      value: `${info.physicalApproxWidth} × ${info.physicalApproxHeight}`,
    },
    {
      label: locale === 'vi' ? 'Kích thước Viewport hiện tại' : 'Current Viewport Size',
      value: `${info.viewportWidth} × ${info.viewportHeight}`,
    },
    {
      label: 'Device Pixel Ratio (DPR)',
      value: `${info.devicePixelRatio}x`,
    },
    {
      label: locale === 'vi' ? 'Tỷ lệ khung hình' : 'Aspect Ratio',
      value: info.aspectRatio,
    },
    {
      label: locale === 'vi' ? 'Độ sâu màu (Color Depth)' : 'Color Depth',
      value: `${info.colorDepth}-bit`,
    },
    {
      label: locale === 'vi' ? 'Vùng khả dụng (avail)' : 'Available Screen Area',
      value: `${info.availWidth} × ${info.availHeight}`,
    },
    {
      label: locale === 'vi' ? 'Hướng màn hình' : 'Orientation',
      value: info.orientation,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="resolution-metrics">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-4"
        >
          <p className="text-xs text-[var(--gc-muted)]">{c.label}</p>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-[var(--gc-accent-text)]">
            {c.value}
          </p>
        </div>
      ))}
    </div>
  );
}

export function RefreshRateEstimatorPanel() {
  const { locale } = useLanguage();
  const [running, setRunning] = useState(true);
  const [estimate, setEstimate] = useState(() => estimateRefreshRate([]));
  const timestampsRef = useRef<number[]>([]);

  useEffect(() => {
    if (!running) return;
    let rafId = 0;
    let frameCount = 0;

    const loop = (now: number) => {
      timestampsRef.current.push(now);
      if (timestampsRef.current.length > 180) {
        timestampsRef.current.shift();
      }
      frameCount += 1;
      if (frameCount % 12 === 0 && timestampsRef.current.length >= 10) {
        setEstimate(estimateRefreshRate(timestampsRef.current));
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [running]);

  const reset = () => {
    timestampsRef.current = [];
    setEstimate(estimateRefreshRate([]));
  };

  return (
    <div className="rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[var(--gc-muted)]">
            requestAnimationFrame (Browser Estimator)
          </p>
          <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-[var(--gc-accent-text)]" data-testid="refresh-hz-value">
            {estimate.hz > 0 ? `${estimate.hz} Hz` : '-- Hz'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface-2)] px-3 py-2 text-xs font-semibold text-[var(--gc-text)] transition hover:border-[var(--gc-accent)]"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{running ? (locale === 'vi' ? 'Tạm dừng' : 'Pause') : (locale === 'vi' ? 'Tiếp tục' : 'Resume')}</span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface-2)] px-3 py-2 text-xs font-semibold text-[var(--gc-text)] transition hover:border-[var(--gc-accent)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{locale === 'vi' ? 'Đo lại' : 'Reset'}</span>
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-3">
          <p className="text-xs text-[var(--gc-muted)]">{locale === 'vi' ? 'Chu kỳ trung bình' : 'Avg Frame Time'}</p>
          <p className="mt-1 font-mono text-base font-semibold tabular-nums">{estimate.avgFrameMs} ms</p>
        </div>
        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-3">
          <p className="text-xs text-[var(--gc-muted)]">Min / Max</p>
          <p className="mt-1 font-mono text-base font-semibold tabular-nums">
            {estimate.minFrameMs} / {estimate.maxFrameMs} ms
          </p>
        </div>
        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-3">
          <p className="text-xs text-[var(--gc-muted)]">{locale === 'vi' ? 'Độ ổn định' : 'Frame Stability'}</p>
          <p className="mt-1 font-mono text-base font-semibold tabular-nums">{estimate.stabilityPct}%</p>
        </div>
        <div className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-bg)] p-3">
          <p className="text-xs text-[var(--gc-muted)]">{locale === 'vi' ? 'Số mẫu' : 'Samples'}</p>
          <p className="mt-1 font-mono text-base font-semibold tabular-nums">{estimate.sampleCount}</p>
        </div>
      </div>
    </div>
  );
}

export function MotionPursuitPanel() {
  const { locale, t } = useLanguage();
  const boxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isFullscreen, toggleFullscreen } = useFullscreen(boxRef);
  const [paused, setPaused] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rafId = 0;
    lastFrameRef.current = performance.now();

    const lanes = [
      { speed: 240, color: '#22d3ee', label: '240 px/s' },
      { speed: 480, color: '#34d399', label: '480 px/s' },
      { speed: 960, color: '#fbbf24', label: '960 px/s' },
    ];

    const render = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (!paused && lastFrameRef.current !== null) {
        elapsedRef.current += (now - lastFrameRef.current) / 1000;
      }
      lastFrameRef.current = now;

      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, w, h);

      const elapsedSec = elapsedRef.current;
      const laneH = h / lanes.length;

      lanes.forEach((lane, i) => {
        const y0 = i * laneH;
        ctx.strokeStyle = '#25334d';
        ctx.beginPath();
        ctx.moveTo(0, y0);
        ctx.lineTo(w, y0);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '12px monospace';
        ctx.fillText(lane.label, 14, y0 + 22);

        const blockW = 54;
        const blockH = Math.min(44, laneH - 28);
        const x = ((elapsedSec * lane.speed) % (w + blockW)) - blockW;
        const y = y0 + (laneH - blockH) / 2;

        // Main pursuit block with high-contrast center bar
        ctx.fillStyle = lane.color;
        ctx.fillRect(x, y, blockW, blockH);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x + 12, y + 6, 8, blockH - 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 30, y + 6, 8, blockH - 12);
      });

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [paused]);

  return (
    <div ref={boxRef} className="overflow-hidden rounded-2xl border border-[#25334d] bg-[#090d16]">
      <div className="flex items-center justify-between border-b border-[#25334d] px-4 py-2.5 text-xs text-[#f1f5f9]">
        <span className="font-mono">Pursuit Motion Lanes (240 / 480 / 960 px/s)</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#25334d] bg-[#111827] px-2.5 py-1 transition hover:border-[#3b82f6]"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{paused ? (locale === 'vi' ? 'Chạy' : 'Run') : (locale === 'vi' ? 'Dừng' : 'Pause')}</span>
          </button>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="inline-flex items-center gap-1 rounded-lg border border-[#25334d] bg-[#111827] px-2.5 py-1 transition hover:border-[#3b82f6]"
          >
            <Maximize className="h-3.5 w-3.5" />
            <span>{isFullscreen ? t.common.exitFullscreen : t.common.fullscreen}</span>
          </button>
        </div>
      </div>
      <canvas ref={canvasRef} className={`block w-full ${isFullscreen ? 'h-[calc(100vh-44px)]' : 'h-80'}`} />
    </div>
  );
}
