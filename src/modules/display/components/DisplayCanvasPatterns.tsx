import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../../../types';
import { computeAspectRatio, type DisplayTestSlug } from '../utils/displayMetrics';

export interface StagePattern {
  id: string;
  label: string;
  render: () => React.ReactNode;
}

function SolidColorStage({ color }: { color: string }) {
  return <div className="h-full w-full" style={{ backgroundColor: color }} />;
}

function PixelGridStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const img = ctx.createImageData(w, h);
      const data = img.data;
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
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

function StuckPixelFlashStage({ locale }: { locale: Locale }) {
  const [running, setRunning] = useState(false);
  const [idx, setIdx] = useState(0);
  const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffffff', '#000000'];

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setIdx((p) => (p + 1) % colors.length), 65);
    return () => window.clearInterval(timer);
  }, [running, colors.length]);

  return (
    <div
      className="flex h-full w-full items-center justify-center p-6"
      style={{ backgroundColor: running ? colors[idx] : '#09090b' }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-md rounded-2xl border border-zinc-700 bg-zinc-950/90 p-6 text-center text-zinc-100 shadow-2xl"
      >
        <p className="font-mono text-xs uppercase tracking-wider text-amber-400">
          {locale === 'vi' ? 'Cảnh báo nhạy cảm ánh sáng' : 'Photosensitivity Notice'}
        </p>
        <p className="mt-2 text-sm text-zinc-300">
          {locale === 'vi'
            ? 'Nhấp nháy RGB/Trắng/Đen tốc độ cao để kích thích điểm ảnh kẹt màu. Không cam kết sửa được lỗi vật lý.'
            : 'Rapidly cycles RGB/White/Black frames for stuck subpixels. Hardware repair is not guaranteed.'}
        </p>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className={`mt-4 rounded-xl px-5 py-2.5 text-sm font-semibold ${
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

function UniformityGridStage({ color, label }: { color: string; label: string }) {
  return (
    <div className="relative h-full w-full" style={{ backgroundColor: color }}>
      <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-center border border-white/10 font-mono text-xs text-white/30 mix-blend-difference"
          >
            {i === 4 ? label : ''}
          </div>
        ))}
      </div>
    </div>
  );
}

function GradientSmoothStage() {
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

function GradientStepsStage() {
  const renderRow = (count: number, rgb: [number, number, number]) =>
    Array.from({ length: count }).map((_, i) => {
      const ratio = i / (count - 1);
      return (
        <div
          key={i}
          className="h-full flex-1"
          style={{
            backgroundColor: `rgb(${Math.round(rgb[0] * ratio)},${Math.round(rgb[1] * ratio)},${Math.round(rgb[2] * ratio)})`,
          }}
        />
      );
    });

  return (
    <div className="flex h-full w-full flex-col bg-black">
      <div className="flex flex-1">{renderRow(32, [255, 255, 255])}</div>
      <div className="flex flex-1">{renderRow(64, [255, 255, 255])}</div>
      <div className="flex flex-1">{renderRow(32, [255, 0, 0])}</div>
      <div className="flex flex-1">{renderRow(32, [0, 255, 0])}</div>
      <div className="flex flex-1">{renderRow(32, [0, 0, 255])}</div>
    </div>
  );
}

function ContrastStage() {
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

function BrightnessStage() {
  return (
    <div className="flex h-full w-full flex-col justify-center bg-zinc-950 p-6">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-8 gap-2">
        {Array.from({ length: 32 }).map((_, idx) => {
          const v = Math.round((idx / 31) * 255);
          return (
            <div
              key={idx}
              className="flex h-20 flex-col items-center justify-end rounded border border-zinc-700/60 p-1.5 font-mono text-[11px]"
              style={{ backgroundColor: `rgb(${v},${v},${v})`, color: v > 130 ? '#09090b' : '#f4f4f5' }}
            >
              <span>#{idx + 1}</span>
              <span className="opacity-70">{v}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function GammaStage() {
  const gammas = [1.8, 2.0, 2.2, 2.4];
  const stripeBg =
    'repeating-linear-gradient(to bottom, #ffffff 0px, #ffffff 1px, #000000 1px, #000000 2px)';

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
                <div className="h-24 w-24" style={{ backgroundColor: `rgb(${gray},${gray},${gray})` }} />
              </div>
              <span className="font-mono text-sm font-semibold text-zinc-100">γ {g.toFixed(1)}</span>
              <span className="font-mono text-xs text-zinc-400">RGB({gray})</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SharpnessStage({ locale }: { locale: Locale }) {
  return (
    <div className="grid h-full w-full grid-cols-1 gap-4 bg-white p-6 text-black md:grid-cols-2">
      <div className="flex flex-col justify-between border border-zinc-300 p-4">
        <div>
          <p className="font-mono text-xs font-bold uppercase text-zinc-600">
            {locale === 'vi' ? 'Độ nét ký tự & Subpixel' : 'Font & Edge Sharpness'}
          </p>
          <p className="mt-3 text-2xl font-bold">GearCheck 1234567890</p>
          <p className="mt-2 text-base">The quick brown fox jumps over the lazy dog · Kiểm tra dấu tiếng Việt</p>
          <p className="mt-2 text-xs">12px legibility · Áo mới Cà Mau · 0123456789 ABCDEF</p>
          <p className="mt-2 font-mono text-[10px]">10px mono: 0xDEADBEEF · 1920x1080 · RGB Subpixel</p>
        </div>
        <div className="mt-4 bg-black p-4 text-white">
          <p className="text-base">White-on-black text clarity · Chữ trắng nền đen</p>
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

function ViewingAngleStage() {
  const blocks = ['#ef4444', '#22c55e', '#3b82f6', '#e0a98f', '#1e293b', '#808080'];
  const PatchGrid = () => (
    <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900/90 p-2">
      {blocks.map((color) => (
        <div key={color} className="h-10 w-10 rounded sm:h-12 sm:w-12" style={{ backgroundColor: color }} />
      ))}
    </div>
  );
  return (
    <div className="relative flex h-full w-full items-center justify-center bg-zinc-950 p-6">
      <div className="absolute left-6 top-6"><PatchGrid /></div>
      <div className="absolute right-6 top-6"><PatchGrid /></div>
      <div className="absolute bottom-6 left-6"><PatchGrid /></div>
      <div className="absolute bottom-6 right-6"><PatchGrid /></div>
      <div className="flex flex-col items-center gap-3">
        <PatchGrid />
        <span className="font-mono text-xs text-zinc-400">45° Horizontal & Vertical Angle Check</span>
      </div>
    </div>
  );
}

function AspectRatioStage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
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

      for (const [cx, cy] of [
        [rCorner + 24, rCorner + 24],
        [w - rCorner - 24, rCorner + 24],
        [rCorner + 24, h - rCorner - 24],
        [w - rCorner - 24, h - rCorner - 24],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, rCorner, 0, Math.PI * 2);
        ctx.stroke();
      }

      const ratio = computeAspectRatio(w, h);
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${w} × ${h} (${ratio})`, w / 2, h / 2 + 6);
    };
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, []);
  return <canvas ref={canvasRef} className="block h-full w-full" />;
}

export function getDisplayPatternsForSlug(slug: DisplayTestSlug, locale: Locale): StagePattern[] {
  const coreColors: StagePattern[] = [
    { id: 'black', label: locale === 'vi' ? 'Đen (#000000)' : 'Black (#000000)', render: () => <SolidColorStage color="#000000" /> },
    { id: 'white', label: locale === 'vi' ? 'Trắng (#FFFFFF)' : 'White (#FFFFFF)', render: () => <SolidColorStage color="#ffffff" /> },
    { id: 'red', label: locale === 'vi' ? 'Đỏ (#FF0000)' : 'Red (#FF0000)', render: () => <SolidColorStage color="#ff0000" /> },
    { id: 'green', label: locale === 'vi' ? 'Xanh lá (#00FF00)' : 'Green (#00FF00)', render: () => <SolidColorStage color="#00ff00" /> },
    { id: 'blue', label: locale === 'vi' ? 'Xanh dương (#0000FF)' : 'Blue (#0000FF)', render: () => <SolidColorStage color="#0000ff" /> },
    { id: 'cyan', label: locale === 'vi' ? 'Lục lam (#00FFFF)' : 'Cyan (#00FFFF)', render: () => <SolidColorStage color="#00ffff" /> },
    { id: 'magenta', label: locale === 'vi' ? 'Hồng cánh sen (#FF00FF)' : 'Magenta (#FF00FF)', render: () => <SolidColorStage color="#ff00ff" /> },
    { id: 'yellow', label: locale === 'vi' ? 'Vàng (#FFFF00)' : 'Yellow (#FFFF00)', render: () => <SolidColorStage color="#ffff00" /> },
    { id: 'gray50', label: locale === 'vi' ? 'Xám 50% (#808080)' : 'Gray 50% (#808080)', render: () => <SolidColorStage color="#808080" /> },
  ];

  switch (slug) {
    case 'pixel-test':
      return [
        ...coreColors,
        { id: 'pixel-grid', label: locale === 'vi' ? 'Lưới soi điểm ảnh 1px' : '1px Pixel Grid', render: () => <PixelGridStage /> },
        { id: 'stuck-flash', label: locale === 'vi' ? 'Nhấp nháy điểm kẹt' : 'Stuck Pixel Flash', render: () => <StuckPixelFlashStage locale={locale} /> },
      ];
    case 'color-test':
      return coreColors;
    case 'uniformity':
      return [
        { id: 'u5', label: '5% Gray', render: () => <UniformityGridStage color="#0d0d0d" label="5% Gray" /> },
        { id: 'u10', label: '10% Gray', render: () => <UniformityGridStage color="#1a1a1a" label="10% Gray" /> },
        { id: 'u25', label: '25% Gray', render: () => <UniformityGridStage color="#404040" label="25% Gray" /> },
        { id: 'u50', label: '50% Gray', render: () => <UniformityGridStage color="#808080" label="50% Gray" /> },
        { id: 'u75', label: '75% Gray', render: () => <UniformityGridStage color="#bfbfbf" label="75% Gray" /> },
        { id: 'u100', label: '100% White', render: () => <UniformityGridStage color="#ffffff" label="100% White" /> },
      ];
    case 'gradient':
      return [
        { id: 'grad-smooth', label: locale === 'vi' ? 'Dải chuyển màu liên tục' : 'Smooth Gradient', render: () => <GradientSmoothStage /> },
        { id: 'grad-steps', label: locale === 'vi' ? 'Thang 32 & 64 bậc' : '32 & 64-Step Bars', render: () => <GradientStepsStage /> },
      ];
    case 'contrast':
      return [{ id: 'contrast', label: locale === 'vi' ? 'Tương phản sáng/tối' : 'Shadow & Highlight', render: () => <ContrastStage /> }];
    case 'brightness':
      return [{ id: 'brightness', label: locale === 'vi' ? 'Thang độ sáng 32 mức' : '32-Step Brightness', render: () => <BrightnessStage /> }];
    case 'gamma':
      return [{ id: 'gamma', label: 'Gamma 1.8 – 2.4', render: () => <GammaStage /> }];
    case 'sharpness':
      return [{ id: 'sharpness', label: locale === 'vi' ? 'Kiểm tra độ nét' : 'Sharpness & Text', render: () => <SharpnessStage locale={locale} /> }];
    case 'viewing-angle':
      return [{ id: 'viewing-angle', label: locale === 'vi' ? 'Góc nhìn 45°' : 'Viewing Angle Grid', render: () => <ViewingAngleStage /> }];
    case 'backlight-bleed':
      return [{ id: 'bleed', label: locale === 'vi' ? 'Đen thuần soi hở sáng' : 'Pure Black Bleed Check', render: () => <SolidColorStage color="#000000" /> }];
    case 'aspect-ratio':
      return [{ id: 'aspect', label: locale === 'vi' ? 'Hình học & Tỷ lệ' : 'Geometry & Aspect Ratio', render: () => <AspectRatioStage /> }];
    default:
      return coreColors;
  }
}
