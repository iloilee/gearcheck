import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Locale } from '../../../types';
import { computeAspectRatio, type DisplayTestSlug } from '../utils/displayMetrics';

export interface DisplayPattern {
  id: string;
  label: string;
  render: () => ReactNode;
}

function PixelGridCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = ctx.createImageData(w, h);
      const data = img.data;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const v = (x + y) % 2 === 0 ? 235 : 20;
          data[i] = v;
          data[i + 1] = v;
          data[i + 2] = v;
          data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, []);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}

function StuckPixelFlashView({ locale }: { locale: Locale }) {
  const [running, setRunning] = useState(false);
  const [colorIdx, setColorIdx] = useState(0);
  const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffffff', '#000000'];

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setColorIdx((prev) => (prev + 1) % colors.length);
    }, 65);
    return () => window.clearInterval(id);
  }, [running, colors.length]);

  return (
    <div
      className="flex h-full w-full items-center justify-center p-6 text-center"
      style={{ backgroundColor: running ? colors[colorIdx] : '#09090b' }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-md rounded-2xl border border-zinc-700/80 bg-zinc-950/90 p-6 text-zinc-100 shadow-xl backdrop-blur"
      >
        <p className="font-mono text-xs uppercase tracking-wider text-amber-400">
          {locale === 'vi' ? 'Cảnh báo nhạy cảm ánh sáng' : 'Photosensitivity Warning'}
        </p>
        <p className="mt-2 text-sm text-zinc-300">
          {locale === 'vi'
            ? 'Nhấp nháy nhanh các màu RGB/Trắng/Đen cho điểm ảnh kẹt màu. Không cam kết sửa được lỗi vật lý.'
            : 'Rapidly cycles RGB/White/Black frames for stuck subpixels. Hardware repair is not guaranteed.'}
        </p>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className={`mt-4 rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
            running ? 'bg-rose-600 text-white hover:bg-rose-500' : 'bg-cyan-500 text-zinc-950 hover:bg-cyan-400'
          }`}
        >
          {running
            ? locale === 'vi'
              ? 'Dừng nhấp nháy'
              : 'Stop Flashing'
            : locale === 'vi'
              ? 'Bắt đầu nhấp nháy'
              : 'Start Flashing'}
        </button>
      </div>
    </div>
  );
}

function UniformityView({ color, label }: { color: string; label: string }) {
  return (
    <div className="relative h-full w-full" style={{ backgroundColor: color }}>
      <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-center border border-white/10 font-mono text-xs text-white/25 mix-blend-difference"
          >
            {idx === 4 ? label : ''}
          </div>
        ))}
      </div>
    </div>
  );
}

function GradientSmoothView() {
  const strips = [
    { label: 'Grayscale', bg: 'linear-gradient(to right, #000000, #ffffff)' },
    { label: 'Red', bg: 'linear-gradient(to right, #000000, #ff0000)' },
    { label: 'Green', bg: 'linear-gradient(to right, #000000, #00ff00)' },
    { label: 'Blue', bg: 'linear-gradient(to right, #000000, #0000ff)' },
    { label: 'Cyan', bg: 'linear-gradient(to right, #000000, #00ffff)' },
    { label: 'Magenta', bg: 'linear-gradient(to right, #000000, #ff00ff)' },
    { label: 'Yellow', bg: 'linear-gradient(to right, #000000, #ffff00)' },
  ];
  return (
    <div className="flex h-full w-full flex-col">
      {strips.map((s) => (
        <div key={s.label} className="relative flex-1" style={{ background: s.bg }}>
          <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[11px] text-white/70 mix-blend-difference">
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function GradientStepsView({ steps }: { steps: number }) {
  const rows: { label: string; rgb: [number, number, number] }[] = [
    { label: 'Gray', rgb: [255, 255, 255] },
    { label: 'Red', rgb: [255, 0, 0] },
    { label: 'Green', rgb: [0, 255, 0] },
    { label: 'Blue', rgb: [0, 0, 255] },
  ];

  return (
    <div className="flex h-full w-full flex-col bg-black">
      {rows.map((row) => (
        <div key={row.label} className="relative flex flex-1">
          {Array.from({ length: steps }).map((_, i) => {
            const ratio = i / (steps - 1);
            const r = Math.round(row.rgb[0] * ratio);
            const g = Math.round(row.rgb[1] * ratio);
            const b = Math.round(row.rgb[2] * ratio);
            return <div key={i} className="h-full flex-1" style={{ backgroundColor: `rgb(${r},${g},${b})` }} />;
          })}
          <span className="pointer-events-none absolute left-3 top-2 font-mono text-[11px] text-white/70 mix-blend-difference">
            {row.label} ({steps} steps)
          </span>
        </div>
      ))}
    </div>
  );
}

function ContrastView() {
  const darkSteps = [1, 2, 3, 4, 5, 7, 10, 15];
  const lightSteps = [85, 90, 93, 95, 96, 97, 98, 99];
  return (
    <div className="grid h-full w-full grid-rows-2">
      <div className="flex flex-col justify-center bg-black p-6">
        <p className="mb-4 text-center font-mono text-xs text-zinc-400">Near-Black Detail (1% – 15%)</p>
        <div className="mx-auto grid w-full max-w-4xl grid-cols-4 gap-3 sm:grid-cols-8">
          {darkSteps.map((pct) => {
            const v = Math.round((pct / 100) * 255);
            return (
              <div
                key={pct}
                className="flex h-24 items-end justify-center border border-zinc-800 p-2 font-mono text-xs text-zinc-400"
                style={{ backgroundColor: `rgb(${v},${v},${v})` }}
              >
                {pct}%
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col justify-center bg-white p-6">
        <p className="mb-4 text-center font-mono text-xs text-zinc-600">Near-White Detail (85% – 99%)</p>
        <div className="mx-auto grid w-full max-w-4xl grid-cols-4 gap-3 sm:grid-cols-8">
          {lightSteps.map((pct) => {
            const v = Math.round((pct / 100) * 255);
            return (
              <div
                key={pct}
                className="flex h-24 items-end justify-center border border-zinc-300 p-2 font-mono text-xs text-zinc-600"
                style={{ backgroundColor: `rgb(${v},${v},${v})` }}
              >
                {pct}%
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function BrightnessView() {
  return (
    <div className="flex h-full w-full flex-col justify-center bg-zinc-950 p-4 sm:p-8">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-8 gap-1.5 sm:gap-2">
        {Array.from({ length: 32 }).map((_, idx) => {
          const val = Math.round((idx / 31) * 255);
          return (
            <div
              key={idx}
              className="flex h-20 flex-col items-center justify-end rounded border border-zinc-700/60 p-1.5 font-mono text-[11px]"
              style={{
                backgroundColor: `rgb(${val},${val},${val})`,
                color: val > 130 ? '#111827' : '#e4e4e7',
              }}
            >
              <span>#{idx + 1}</span>
              <span className="opacity-70">{val}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function GammaView() {
  const gammas = [1.8, 2.0, 2.2, 2.4];
  const stripeBg = 'repeating-linear-gradient(to bottom, #ffffff 0px, #ffffff 1px, #000000 1px, #000000 2px)';

  return (
    <div className="flex h-full w-full items-center justify-center bg-zinc-900 p-6">
      <div className="grid w-full max-w-4xl grid-cols-2 gap-6 sm:grid-cols-4">
        {gammas.map((g) => {
          const gray = Math.round(255 * Math.pow(0.5, 1 / g));
          return (
            <div key={g} className="flex flex-col items-center gap-2">
              <div
                className="flex h-52 w-full items-center justify-center border border-zinc-600"
                style={{ backgroundImage: stripeBg }}
              >
                <div
                  className="h-24 w-24 border border-zinc-500/20"
                  style={{ backgroundColor: `rgb(${gray},${gray},${gray})` }}
                />
              </div>
              <span className="font-mono text-sm font-semibold text-zinc-200">γ {g.toFixed(1)}</span>
              <span className="font-mono text-xs text-zinc-400">RGB({gray})</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SharpnessView({ locale }: { locale: Locale }) {
  return (
    <div className="grid h-full w-full grid-cols-1 gap-4 bg-white p-6 text-black md:grid-cols-2">
      <div className="flex flex-col justify-between border border-zinc-300 p-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase text-zinc-600">
            {locale === 'vi' ? 'Kiểm tra độ nét chữ' : 'Font & Edge Sharpness'}
          </p>
          <p className="mt-3 text-2xl font-bold">Anubis GearCheck 1234567890</p>
          <p className="mt-2 text-base">The quick brown fox jumps over the lazy dog · Kiểm tra dấu tiếng Việt</p>
          <p className="mt-2 text-xs">12px crisp legibility · Áo mới Cà Mau · 0123456789 ABCDEF</p>
          <p className="mt-2 font-mono text-[10px]">10px mono: 0xDEADBEEF · 1920x1080 · RGB Subpixel</p>
        </div>
        <div className="mt-4 bg-black p-4 text-white">
          <p className="text-base">Inverted white-on-black text clarity · Chữ trắng nền đen</p>
          <p className="mt-1 font-mono text-xs">11px inverted monospace check</p>
        </div>
      </div>

      <div className="grid grid-rows-2 gap-4">
        <div
          className="border border-zinc-400"
          style={{
            backgroundImage: 'repeating-linear-gradient(to right, #000 0px, #000 1px, #fff 1px, #fff 2px)',
          }}
        />
        <div
          className="border border-zinc-400"
          style={{
            backgroundImage: 'repeating-linear-gradient(to bottom, #000 0px, #000 1px, #fff 1px, #fff 2px)',
          }}
        />
      </div>
    </div>
  );
}

function ViewingAngleView() {
  const blocks = [
    { name: 'Red', color: '#ef4444' },
    { name: 'Green', color: '#22c55e' },
    { name: 'Blue', color: '#3b82f6' },
    { name: 'Warm', color: '#e0a98f' },
    { name: 'Slate', color: '#1e293b' },
    { name: 'Gray', color: '#808080' },
  ];

  const CornerBox = () => (
    <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900/90 p-2">
      {blocks.map((b) => (
        <div key={b.name} className="h-10 w-10 rounded sm:h-12 sm:w-12" style={{ backgroundColor: b.color }} />
      ))}
    </div>
  );

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-zinc-950 p-6">
      <div className="absolute left-6 top-6"><CornerBox /></div>
      <div className="absolute right-6 top-6"><CornerBox /></div>
      <div className="absolute bottom-6 left-6"><CornerBox /></div>
      <div className="absolute bottom-6 right-6"><CornerBox /></div>
      <div className="flex flex-col items-center gap-3">
        <CornerBox />
        <span className="font-mono text-xs text-zinc-400">45° Horizontal & Vertical Viewing Check</span>
      </div>
    </div>
  );
}

function AspectRatioCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
        ctx.stroke();
      }

      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, h);
      ctx.moveTo(w, 0);
      ctx.lineTo(0, h);
      ctx.stroke();

      const rMain = Math.min(w, h) * 0.32;
      const rCorner = Math.min(w, h) * 0.1;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, rMain, 0, Math.PI * 2);
      ctx.stroke();

      const corners: [number, number][] = [
        [rCorner + 24, rCorner + 24],
        [w - rCorner - 24, rCorner + 24],
        [rCorner + 24, h - rCorner - 24],
        [w - rCorner - 24, h - rCorner - 24],
      ];
      for (const [cx, cy] of corners) {
        ctx.beginPath();
        ctx.arc(cx, cy, rCorner, 0, Math.PI * 2);
        ctx.stroke();
      }

      const ratioLabel = computeAspectRatio(w, h);
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${w} × ${h} (${ratioLabel})`, w / 2, h / 2 + 6);
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, []);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}

function solidPatterns(locale: Locale): DisplayPattern[] {
  const items: { id: string; color: string; vi: string; en: string }[] = [
    { id: 'black', color: '#000000', vi: 'Đen (#000000)', en: 'Black (#000000)' },
    { id: 'white', color: '#ffffff', vi: 'Trắng (#FFFFFF)', en: 'White (#FFFFFF)' },
    { id: 'red', color: '#ff0000', vi: 'Đỏ (#FF0000)', en: 'Red (#FF0000)' },
    { id: 'green', color: '#00ff00', vi: 'Xanh lá (#00FF00)', en: 'Green (#00FF00)' },
    { id: 'blue', color: '#0000ff', vi: 'Xanh dương (#0000FF)', en: 'Blue (#0000FF)' },
    { id: 'cyan', color: '#00ffff', vi: 'Lục lam (#00FFFF)', en: 'Cyan (#00FFFF)' },
    { id: 'magenta', color: '#ff00ff', vi: 'Hồng cánh sen (#FF00FF)', en: 'Magenta (#FF00FF)' },
    { id: 'yellow', color: '#ffff00', vi: 'Vàng (#FFFF00)', en: 'Yellow (#FFFF00)' },
    { id: 'gray50', color: '#808080', vi: 'Xám 50% (#808080)', en: 'Gray 50% (#808080)' },
  ];
  return items.map((c) => ({
    id: c.id,
    label: c[locale],
    render: () => <div className="h-full w-full" style={{ backgroundColor: c.color }} />,
  }));
}

export function getDisplayPatternsForSlug(slug: DisplayTestSlug, locale: Locale): DisplayPattern[] {
  switch (slug) {
    case 'pixel-test':
      return [
        ...solidPatterns(locale),
        {
          id: 'pixel-grid',
          label: locale === 'vi' ? 'Lưới điểm ảnh 1px' : '1px Pixel Grid',
          render: () => <PixelGridCanvas />,
        },
        {
          id: 'stuck-flash',
          label: locale === 'vi' ? 'Nhấp nháy điểm kẹt (Tùy chọn)' : 'Stuck Pixel Flash (Optional)',
          render: () => <StuckPixelFlashView locale={locale} />,
        },
      ];

    case 'color-test':
      return solidPatterns(locale);

    case 'uniformity':
      return [
        { id: 'u5', label: '5% Gray', render: () => <UniformityView color="#0d0d0d" label="5% Gray" /> },
        { id: 'u10', label: '10% Gray', render: () => <UniformityView color="#1a1a1a" label="10% Gray" /> },
        { id: 'u25', label: '25% Gray', render: () => <UniformityView color="#404040" label="25% Gray" /> },
        { id: 'u50', label: '50% Gray', render: () => <UniformityView color="#808080" label="50% Gray" /> },
        { id: 'u75', label: '75% Gray', render: () => <UniformityView color="#bfbfbf" label="75% Gray" /> },
        { id: 'u100', label: '100% White', render: () => <UniformityView color="#ffffff" label="100% White" /> },
      ];

    case 'gradient':
      return [
        {
          id: 'grad-smooth',
          label: locale === 'vi' ? 'Chuyển màu mượt (RGB & Gray)' : 'Smooth Gradients (RGB & Gray)',
          render: () => <GradientSmoothView />,
        },
        {
          id: 'grad-32',
          label: locale === 'vi' ? 'Thang 32 bậc' : '32-Step Gradient',
          render: () => <GradientStepsView steps={32} />,
        },
        {
          id: 'grad-64',
          label: locale === 'vi' ? 'Thang 64 bậc' : '64-Step Gradient',
          render: () => <GradientStepsView steps={64} />,
        },
      ];

    case 'contrast':
      return [
        {
          id: 'contrast-main',
          label: locale === 'vi' ? 'Chi tiết vùng tối & sáng' : 'Shadow & Highlight Detail',
          render: () => <ContrastView />,
        },
      ];

    case 'brightness':
      return [
        {
          id: 'brightness-32',
          label: locale === 'vi' ? 'Thang độ sáng 32 mức' : '32-Step Luminance Ramp',
          render: () => <BrightnessView />,
        },
      ];

    case 'gamma':
      return [
        {
          id: 'gamma-ref',
          label: locale === 'vi' ? 'Bảng đối chiếu Gamma 1.8–2.4' : 'Gamma 1.8–2.4 Reference',
          render: () => <GammaView />,
        },
      ];

    case 'sharpness':
      return [
        {
          id: 'sharpness-ref',
          label: locale === 'vi' ? 'Độ nét 1px & Chữ đa cỡ' : '1px Grid & Text Sharpness',
          render: () => <SharpnessView locale={locale} />,
        },
      ];

    case 'viewing-angle':
      return [
        {
          id: 'viewing-angle-ref',
          label: locale === 'vi' ? 'Kiểm tra góc nhìn 45°' : '45° Viewing Angle Grid',
          render: () => <ViewingAngleView />,
        },
      ];

    case 'backlight-bleed':
      return [
        {
          id: 'bleed-black',
          label: locale === 'vi' ? 'Đen thuần (#000000)' : 'Pure Black (#000000)',
          render: () => <div className="h-full w-full bg-black" />,
        },
      ];

    case 'aspect-ratio':
      return [
        {
          id: 'aspect-grid',
          label: locale === 'vi' ? 'Lưới hình học & Tỷ lệ' : 'Geometry & Aspect Ratio Grid',
          render: () => <AspectRatioCanvas />,
        },
      ];

    default:
      return solidPatterns(locale);
  }
}
