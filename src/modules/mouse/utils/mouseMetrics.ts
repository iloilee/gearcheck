import type { BilingualText } from '../../../types';

export type MouseGroupKey = 'buttons' | 'clicks' | 'scroll' | 'movement';

export type MouseTestSlug =
  | 'button-test'
  | 'double-click'
  | 'click-rate'
  | 'scroll-test'
  | 'scroll-jump'
  | 'movement'
  | 'drag-test'
  | 'polling-rate'
  | 'dpi-test';

export type MouseButtonLayout = '3-btn' | '5-btn' | 'custom';

export interface MouseTestMeta {
  slug: MouseTestSlug;
  group: MouseGroupKey;
  title: BilingualText;
  description: BilingualText;
  instructions: { vi: string[]; en: string[] };
  disclaimer?: BilingualText;
}

export interface DoubleClickCheck {
  isDoubleClick: boolean;
  intervalMs: number | null;
}

export interface ScrollTick {
  dir: 1 | -1; // 1 = up, -1 = down
  ts: number;
}

export interface PollingRateStats {
  hz: number;
  avgIntervalMs: number;
  sampleCount: number;
  stabilityPct: number;
}

export interface DpiEstimate {
  dpi: number;
  pixelsPerCm: number;
}

export function detectDoubleClick(
  prevDownMs: number | undefined,
  currDownMs: number,
  thresholdMs = 80
): DoubleClickCheck {
  if (prevDownMs === undefined || !Number.isFinite(prevDownMs) || !Number.isFinite(currDownMs)) {
    return { isDoubleClick: false, intervalMs: null };
  }
  const intervalMs = currDownMs - prevDownMs;
  if (intervalMs < 0) {
    return { isDoubleClick: false, intervalMs: null };
  }
  return {
    isDoubleClick: intervalMs > 0 && intervalMs <= thresholdMs,
    intervalMs: Number(intervalMs.toFixed(2)),
  };
}

export function detectScrollJump(events: ScrollTick[], windowMs = 150): number {
  if (events.length < 2) return 0;
  let jumps = 0;
  for (let i = 1; i < events.length; i += 1) {
    const prev = events[i - 1];
    const curr = events[i];
    if (curr.dir !== prev.dir && curr.ts - prev.ts >= 0 && curr.ts - prev.ts <= windowMs) {
      jumps += 1;
    }
  }
  return jumps;
}

export function calculatePollingRate(timestamps: number[]): PollingRateStats {
  if (timestamps.length < 2) {
    return { hz: 0, avgIntervalMs: 0, sampleCount: 0, stabilityPct: 0 };
  }
  const deltas: number[] = [];
  for (let i = 1; i < timestamps.length; i += 1) {
    const dt = timestamps[i] - timestamps[i - 1];
    if (dt > 0.2 && dt < 200) {
      deltas.push(dt);
    }
  }
  if (deltas.length === 0) {
    return { hz: 0, avgIntervalMs: 0, sampleCount: 0, stabilityPct: 0 };
  }

  const avgIntervalMs = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  const hz = avgIntervalMs > 0 ? 1000 / avgIntervalMs : 0;
  const variance = deltas.reduce((acc, d) => acc + (d - avgIntervalMs) ** 2, 0) / deltas.length;
  const stdDev = Math.sqrt(variance);
  const cv = avgIntervalMs > 0 ? stdDev / avgIntervalMs : 1;
  const stabilityPct = Math.max(0, Math.min(100, (1 - cv) * 100));

  return {
    hz: Math.round(hz),
    avgIntervalMs: Number(avgIntervalMs.toFixed(2)),
    sampleCount: deltas.length,
    stabilityPct: Number(stabilityPct.toFixed(1)),
  };
}

export function estimateDpi(totalPixels: number, distance: number, unit: 'inch' | 'cm'): DpiEstimate {
  if (!Number.isFinite(totalPixels) || !Number.isFinite(distance) || totalPixels <= 0 || distance <= 0) {
    return { dpi: 0, pixelsPerCm: 0 };
  }
  const inches = unit === 'inch' ? distance : distance / 2.54;
  const cm = unit === 'cm' ? distance : distance * 2.54;
  return {
    dpi: Math.round(totalPixels / inches),
    pixelsPerCm: Math.round(totalPixels / cm),
  };
}

export const MOUSE_TEST_CATALOG: MouseTestMeta[] = [
  {
    slug: 'button-test',
    group: 'buttons',
    title: { vi: 'Kiểm tra Nút bấm (Trái / Giữa / Phải / Nút phụ)', en: 'Mouse Button Test (3 / 5+ Buttons)' },
    description: {
      vi: 'Kiểm tra nút trái, phải, giữa, Back, Forward và tự nhận diện các nút phụ mở rộng.',
      en: 'Test Left, Right, Middle, Back, Forward, and auto-detect extra mouse buttons.',
    },
    instructions: {
      vi: [
        'Chọn cấu hình chuột 3 nút, 5 nút hoặc Tự nhận diện nút phụ.',
        'Nhấn từng nút trực tiếp bên trong vùng test (menu chuột phải đã được chặn bên trong vùng này).',
      ],
      en: [
        'Choose 3-button, 5-button, or Auto-Detect extra button mode.',
        'Click each button inside the interactive test pad (context menu is suppressed inside the pad).',
      ],
    },
  },
  {
    slug: 'double-click',
    group: 'clicks',
    title: { vi: 'Kiểm tra lỗi Double-Click (Chatter)', en: 'Double-Click Chatter Test' },
    description: {
      vi: 'Phát hiện switch chuột bị nhảy 2 lần click ngoài ý muốn với ngưỡng thời gian điều chỉnh được.',
      en: 'Detect unintended switch chatter double-clicks with an adjustable millisecond threshold.',
    },
    instructions: {
      vi: [
        'Điều chỉnh ngưỡng cảnh báo (mặc định 80ms) nếu cần.',
        'Click từng nhịp chậm và dứt khoát (khoảng 1 lần/giây). Nếu đồng hồ báo Double-Click khi bạn chỉ nhấn 1 lần, switch có thể đã bị chatter.',
      ],
      en: [
        'Adjust the alert threshold (default 80ms) if desired.',
        'Click steadily once per second. If an alert triggers on a single physical press, the switch may have chatter.',
      ],
    },
  },
  {
    slug: 'click-rate',
    group: 'clicks',
    title: { vi: 'Đo tốc độ Click & Khoảng cách (CPS / Interval)', en: 'Click Rate (CPS) & Interval Test' },
    description: {
      vi: 'Đo số lần click mỗi giây (CPS) và khoảng cách thời gian giữa các lần nhấn.',
      en: 'Measure clicks per second (CPS) and inter-click timing intervals.',
    },
    instructions: {
      vi: [
        'Nhấn liên tục vào vùng test để đo tốc độ CPS tức thời và khoảng thời gian giữa các lần click.',
      ],
      en: ['Click rapidly inside the test pad to measure live CPS and inter-click interval timings.'],
    },
  },
  {
    slug: 'scroll-test',
    group: 'scroll',
    title: { vi: 'Kiểm tra Con lăn (Scroll Up / Down)', en: 'Scroll Wheel Test (Up / Down)' },
    description: {
      vi: 'Đếm số bước cuộn lên và cuộn xuống độc lập trên mô hình chuột trực quan.',
      en: 'Count upward and downward wheel events with live SVG wheel highlighting.',
    },
    instructions: {
      vi: [
        'Di con trỏ vào vùng kiểm tra cuộn và lăn con lăn lên / xuống đều tay.',
        'Quan sát chỉ báo hướng cuộn trên mô hình chuột và bộ đếm.',
      ],
      en: [
        'Hover over the scroll test pad and roll the wheel smoothly upward and downward.',
        'Watch the SVG scroll wheel indicator and directional counters.',
      ],
    },
  },
  {
    slug: 'scroll-jump',
    group: 'scroll',
    title: { vi: 'Phát hiện Loạn cuộn / Nhảy cuộn (Scroll Jump)', en: 'Scroll Jump / Encoder Jitter Detector' },
    description: {
      vi: 'Bắt hiện tượng encoder con lăn bị bẩn hoặc hỏng khiến trang bị giật ngược chiều khi đang cuộn.',
      en: 'Detect faulty or dirty scroll encoders causing sudden reverse ticks while scrolling.',
    },
    instructions: {
      vi: [
        'Cuộn liên tục theo MỘT hướng (ví dụ chỉ cuộn xuống 15–20 nấc) rồi đổi sang cuộn lên.',
        'Nếu xuất hiện xung đảo chiều trong vòng 150ms khi bạn đang cuộn một chiều, bộ đếm Scroll Jump sẽ cảnh báo.',
      ],
      en: [
        'Scroll steadily in ONE direction (e.g., 15–20 notches down), then reverse upward.',
        'Any sudden opposite-direction tick within 150ms is flagged as a Scroll Jump event.',
      ],
    },
  },
  {
    slug: 'movement',
    group: 'movement',
    title: { vi: 'Theo dõi Chuyển động & Quỹ đạo chuột', en: 'Mouse Movement & Trajectory Tracker' },
    description: {
      vi: 'Vẽ quỹ đạo di chuyển, đọc tọa độ con trỏ và hỗ trợ Pointer Lock nâng cao khi người dùng bật.',
      en: 'Trace cursor movement path, inspect coordinates, and optionally lock pointer on demand.',
    },
    instructions: {
      vi: [
        'Di chuyển chuột thành vòng tròn và đường chéo trong khung canvas để kiểm tra độ mượt mắt đọc.',
        'Bạn có thể chủ động bấm "Bật Pointer Lock" để đo chuyển động tương đối không giới hạn mép màn hình (Esc để thoát).',
      ],
      en: [
        'Move the mouse in circles and diagonals inside the canvas to inspect sensor tracking smoothness.',
        'Optionally click "Enable Pointer Lock" for unbounded relative motion tracking (press Esc to release).',
      ],
    },
  },
  {
    slug: 'drag-test',
    group: 'movement',
    title: { vi: 'Kiểm tra Nhấn giữ & Kéo thả (Drag & Drop)', en: 'Hold & Drag-and-Drop Test' },
    description: {
      vi: 'Phát hiện lỗi nhả chuột giữa chừng khi đang nhấn giữ kéo cửa sổ hoặc kéo thả tệp.',
      en: 'Detect mid-drag switch drop-outs while holding down the primary mouse button.',
    },
    instructions: {
      vi: [
        'Nhấn giữ nút chuột trái vào khối nguồn (Source) và kéo sang vùng đích (Drop Target).',
        'Nếu chuột bị nhả đột ngột giữa đường dù bạn vẫn giữ tay, công tắc chuột đang có dấu hiệu suy giảm lực tiếp xúc.',
      ],
      en: [
        'Press and hold the left button on the Source block and drag it into the Drop Target.',
        'Unexpected release before reaching the target indicates failing switch contact pressure.',
      ],
    },
  },
  {
    slug: 'polling-rate',
    group: 'movement',
    title: { vi: 'Ước tính Tần số gửi tín hiệu (Polling Rate)', en: 'Polling Rate Estimator' },
    description: {
      vi: 'Ước tính Hz, chu kỳ trung bình (ms) và độ ổn định từ luồng sự kiện trình duyệt.',
      en: 'Estimate report rate (Hz), average interval (ms), and stability from browser pointer events.',
    },
    instructions: {
      vi: [
        'Di chuyển chuột liên tục theo vòng tròn tốc độ đều trong vùng đo khoảng 3–5 giây.',
        'Quan sát số sự kiện nhận được, chu kỳ trung bình, Hz ước tính và độ ổn định (%).',
      ],
      en: [
        'Move the mouse continuously in smooth circles inside the measurement pad for 3–5 seconds.',
        'Inspect sample count, average interval, estimated Hz, and stability (%).',
      ],
    },
    disclaimer: {
      vi: 'Giới hạn trình duyệt: Kết quả Polling Rate ước tính dựa trên PointerEvent/getCoalescedEvents của trình duyệt, bị ảnh hưởng bởi tần số quét màn hình và luồng render nên không tương đương máy đo phần cứng 1ms.',
      en: 'Browser limitation: Polling rate is estimated from browser PointerEvents/getCoalescedEvents and is constrained by display refresh/render loops—it is not equivalent to a 1ms hardware USB analyzer.',
    },
  },
  {
    slug: 'dpi-test',
    group: 'movement',
    title: { vi: 'Ước tính DPI (Cần thước đo thực tế)', en: 'Ruler-Calibrated DPI Estimator' },
    description: {
      vi: 'Ước tính DPI thực tế dựa trên quãng đường di chuyển vật lý bạn đo bằng thước.',
      en: 'Estimate mouse DPI using a ruler-measured physical travel distance.',
    },
    instructions: {
      vi: [
        'Đặt thước kẻ trên bàn và nhập quãng đường bạn định kéo (VD: 5 cm hoặc 2 inch).',
        'Bấm "Đặt lại quãng đường", giữ chuột thẳng và kéo đúng khoảng cách đã nhập, sau đó xem kết quả DPI ước tính.',
      ],
      en: [
        'Place a physical ruler on your desk and enter the distance you plan to move (e.g., 5 cm or 2 inches).',
        'Click Reset Distance, drag the mouse straight across that exact ruler distance, and read the estimated DPI.',
      ],
    },
    disclaimer: {
      vi: 'Lưu ý: Trình duyệt không thể tự suy ra DPI phần cứng chỉ từ tọa độ CSS. Hãy tắt gia tốc chuột (Enhance pointer precision) trong OS để kết quả tham khảo sát nhất.',
      en: 'Notice: Browsers cannot derive physical DPI from CSS coordinates alone. Disable OS pointer acceleration for the closest reference estimate.',
    },
  },
];

export function getMouseTestBySlug(slug: string | undefined): MouseTestMeta | undefined {
  return MOUSE_TEST_CATALOG.find((item) => item.slug === slug);
}
