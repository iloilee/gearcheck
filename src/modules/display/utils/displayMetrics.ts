import type { BilingualText } from '../../../types';

export type DisplayGroupKey = 'pixel' | 'color' | 'quality' | 'physical' | 'motion';

export type DisplayTestSlug =
  | 'pixel-test'
  | 'color-test'
  | 'uniformity'
  | 'gradient'
  | 'contrast'
  | 'brightness'
  | 'gamma'
  | 'sharpness'
  | 'viewing-angle'
  | 'backlight-bleed'
  | 'resolution'
  | 'refresh-rate'
  | 'motion-test'
  | 'aspect-ratio';

export interface DisplayTestMeta {
  slug: DisplayTestSlug;
  group: DisplayGroupKey;
  title: BilingualText;
  description: BilingualText;
  instructions: { vi: string[]; en: string[] };
  disclaimer?: BilingualText;
  mode: 'stage' | 'info' | 'refresh' | 'motion';
}

export interface RefreshRateEstimate {
  hz: number;
  avgFrameMs: number;
  minFrameMs: number;
  maxFrameMs: number;
  stabilityPct: number;
  sampleCount: number;
}

export interface ScreenInfoSnapshot {
  screenWidth: number;
  screenHeight: number;
  availWidth: number;
  availHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  devicePixelRatio: number;
  physicalApproxWidth: number;
  physicalApproxHeight: number;
  colorDepth: number;
  pixelDepth: number;
  aspectRatio: string;
  orientation: string;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function computeAspectRatio(width: number, height: number): string {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return 'N/A';
  }
  const divisor = gcd(width, height);
  const w = Math.round(width / divisor);
  const h = Math.round(height / divisor);
  // Normalize common 16:10 / 21:9 near-matches cleanly when exact ratio is 8:5 etc.
  if (w === 8 && h === 5) return '16:10 (8:5)';
  if (w <= 50 && h <= 50) return `${w}:${h}`;
  return width < height
    ? `~9:${Number(((height / width) * 9).toFixed(1))}`
    : `~${Number(((width / height) * 9).toFixed(1))}:9`;
}

export function estimateRefreshRate(timestamps: number[]): RefreshRateEstimate {
  if (timestamps.length < 2) {
    return {
      hz: 0,
      avgFrameMs: 0,
      minFrameMs: 0,
      maxFrameMs: 0,
      stabilityPct: 0,
      sampleCount: 0,
    };
  }

  const deltas: number[] = [];
  for (let i = 1; i < timestamps.length; i += 1) {
    const dt = timestamps[i] - timestamps[i - 1];
    if (dt > 0.5 && dt < 250) {
      deltas.push(dt);
    }
  }

  if (deltas.length === 0) {
    return {
      hz: 0,
      avgFrameMs: 0,
      minFrameMs: 0,
      maxFrameMs: 0,
      stabilityPct: 0,
      sampleCount: 0,
    };
  }

  const sum = deltas.reduce((acc, v) => acc + v, 0);
  const avgFrameMs = sum / deltas.length;
  const minFrameMs = Math.min(...deltas);
  const maxFrameMs = Math.max(...deltas);
  const hz = 1000 / avgFrameMs;

  const variance =
    deltas.reduce((acc, v) => acc + (v - avgFrameMs) ** 2, 0) / deltas.length;
  const stdDev = Math.sqrt(variance);
  const cv = avgFrameMs > 0 ? stdDev / avgFrameMs : 1;
  const stabilityPct = Math.max(0, Math.min(100, (1 - cv) * 100));

  return {
    hz: Number(hz.toFixed(1)),
    avgFrameMs: Number(avgFrameMs.toFixed(2)),
    minFrameMs: Number(minFrameMs.toFixed(2)),
    maxFrameMs: Number(maxFrameMs.toFixed(2)),
    stabilityPct: Number(stabilityPct.toFixed(1)),
    sampleCount: deltas.length,
  };
}

export function getScreenInfo(): ScreenInfoSnapshot {
  const sw = window.screen?.width ?? window.innerWidth;
  const sh = window.screen?.height ?? window.innerHeight;
  const dpr = window.devicePixelRatio || 1;
  return {
    screenWidth: sw,
    screenHeight: sh,
    availWidth: window.screen?.availWidth ?? sw,
    availHeight: window.screen?.availHeight ?? sh,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    devicePixelRatio: Number(dpr.toFixed(2)),
    physicalApproxWidth: Math.round(sw * dpr),
    physicalApproxHeight: Math.round(sh * dpr),
    colorDepth: window.screen?.colorDepth ?? 24,
    pixelDepth: window.screen?.pixelDepth ?? 24,
    aspectRatio: computeAspectRatio(sw, sh),
    orientation: window.screen?.orientation?.type ?? 'unknown',
  };
}

export const DISPLAY_TEST_CATALOG: DisplayTestMeta[] = [
  {
    slug: 'pixel-test',
    group: 'pixel',
    mode: 'stage',
    title: { vi: 'Điểm chết & Kẹt màu (Dead / Stuck Pixel)', en: 'Dead & Stuck Pixel Test' },
    description: {
      vi: 'Soi điểm ảnh chết (đen/trắng cố định) và điểm ảnh kẹt màu (đỏ/lục/lam) trên nền đơn sắc và lưới pixel.',
      en: 'Inspect dead pixels and stuck sub-pixels across pure solid colors, fine pixel grid, and optional flash stimulus.',
    },
    instructions: {
      vi: [
        'Lau sạch bụi trên bề mặt màn hình trước khi kiểm tra để tránh nhầm bụi với điểm chết.',
        'Nhấn Toàn màn hình (F), sau đó dùng phím ← / → hoặc Space để chuyển qua Đỏ, Xanh lá, Xanh dương, Trắng, Đen, Vàng, Lục lam, Tím.',
        'Chế độ nhấp nháy cứu điểm kẹt chỉ mang tính hỗ trợ thử nghiệm và không cam kết sửa được lỗi phần cứng.',
      ],
      en: [
        'Wipe dust off the screen surface beforehand so specks are not mistaken for dead pixels.',
        'Enter Fullscreen (F), then press ← / → or Space to cycle Red, Green, Blue, White, Black, Yellow, Cyan, Magenta, and Grid.',
        'The optional Stuck Pixel Flash mode is experimental and does not guarantee hardware repair.',
      ],
    },
    disclaimer: {
      vi: 'Chế độ Nhấp nháy điểm kẹt màu (Pixel Flash) không cam kết khắc phục được điểm ảnh lỗi phần cứng.',
      en: 'Stuck Pixel Flash mode does not guarantee fixing hardware-damaged pixels.',
    },
  },
  {
    slug: 'color-test',
    group: 'color',
    mode: 'stage',
    title: { vi: 'Kiểm tra Màu sắc (RGB / CMY / W / Bk / Gray)', en: 'RGB & Solid Color Purity Test' },
    description: {
      vi: 'Kiểm tra độ thuần khiết 3 kênh RGB, kênh phụ CMY, nền trắng, đen và xám trung tính.',
      en: 'Evaluate pure RGB primaries, CMY secondaries, White, Black, and neutral Gray rendering.',
    },
    instructions: {
      vi: [
        'Chuyển lần lượt qua từng màu thuần để phát hiện vùng ám vàng, ám hồng hoặc sọc màu.',
        'Bật Tự chuyển mẫu (A) nếu muốn rảnh tay quan sát từ xa.',
      ],
      en: [
        'Cycle through each solid color to spot tinting (yellow/pink cast), color banding, or line defects.',
        'Enable Auto-Cycle (A) if you want hands-free switching at your chosen interval.',
      ],
    },
  },
  {
    slug: 'uniformity',
    group: 'color',
    mode: 'stage',
    title: { vi: 'Độ đồng đều màu (Color Uniformity)', en: 'Color & Gray Uniformity Test' },
    description: {
      vi: 'Đánh giá hiện tượng Dirty Screen Effect (DSE), tối góc hoặc lệch nhiệt độ màu trên nền xám 5%–100%.',
      en: 'Check for Dirty Screen Effect (DSE), vignette darkening, and color temperature shifts across 5%–100% gray.',
    },
    instructions: {
      vi: [
        'Quan sát toàn bộ 4 góc và vùng trung tâm ở các mức xám 5%, 15%, 25%, 50%, 75% và 100% trắng.',
        'Bật lưới 3×3 để đối chiếu độ sáng giữa các vùng dễ dàng hơn.',
      ],
      en: [
        'Inspect corners versus center across 5%, 15%, 25%, 50%, 75% gray and 100% white.',
        'Toggle the 3×3 zone guide to compare brightness consistency across regions.',
      ],
    },
  },
  {
    slug: 'gradient',
    group: 'quality',
    mode: 'stage',
    title: { vi: 'Dải chuyển màu (Gradient & Banding)', en: 'Gradient & Banding Test' },
    description: {
      vi: 'Kiểm tra độ mượt chuyển sắc 8-bit/10-bit và phát hiện hiện tượng gãy dải màu (color banding).',
      en: 'Inspect smooth tonal transitions and detect visible stepping or color banding.',
    },
    instructions: {
      vi: [
        'Chuyển qua dải chuyển màu Trắng-Đen, Đỏ, Xanh lá, Xanh dương, CMY và thang 32/64 mức.',
        'Trên dải chuyển mượt, dải màu phải chuyển êm; trên thang 32 mức, từng bậc phải tách biệt rõ.',
      ],
      en: [
        'Cycle through continuous Grayscale, Red, Green, Blue, CMY gradients and 32/64-step bars.',
        'Continuous gradients should look smooth while stepped bars should show distinct individual bands.',
      ],
    },
  },
  {
    slug: 'contrast',
    group: 'quality',
    mode: 'stage',
    title: { vi: 'Kiểm tra Tương phản (Contrast)', en: 'Contrast & Shadow/Highlight Test' },
    description: {
      vi: 'Kiểm tra khả năng phân biệt các ô rất tối (near-black) và rất sáng (near-white) không bị bệt.',
      en: 'Verify black crush and white clipping thresholds across near-black and near-white patches.',
    },
    instructions: {
      vi: [
        'Quan sát các ô từ 1% đến 10% trên nền đen và từ 90% đến 99% trên nền trắng.',
        'Nếu các ô sát mức 1–3% hoặc 97–99% hòa lẫn hoàn toàn vào nền, màn hình đang bị bệt tối hoặc cháy sáng.',
      ],
      en: [
        'Check whether 1%–10% dark squares remain distinguishable from pure black and 90%–99% bright squares remain distinct from pure white.',
        'Adjust monitor brightness/contrast OSD settings if extreme steps merge into the background.',
      ],
    },
  },
  {
    slug: 'brightness',
    group: 'quality',
    mode: 'stage',
    title: { vi: 'Kiểm tra Độ sáng (Brightness Ramp)', en: 'Brightness Levels Test' },
    description: {
      vi: 'Hiển thị các bậc độ sáng từ 0% đến 100% để đánh giá dải động và mức sáng tối đa/tối thiểu.',
      en: 'Inspect 16-step and 32-step luminance ramps from 0% to 100% under current ambient light.',
    },
    instructions: {
      vi: [
        'Đặt độ sáng màn hình ở mức sử dụng thực tế rồi kiểm tra xem các bậc sáng có phân biệt đều nhau không.',
      ],
      en: [
        'Set your display brightness to your normal working level and verify that every step in the ramp stays distinct.',
      ],
    },
  },
  {
    slug: 'gamma',
    group: 'quality',
    mode: 'stage',
    title: { vi: 'Kiểm tra Gamma (1.8 / 2.0 / 2.2 / 2.4)', en: 'Gamma Calibration Test' },
    description: {
      vi: 'Đối chiếu mẫu sọc xen kẽ đen-trắng với nền xám tham chiếu để ước lượng đường cong Gamma.',
      en: 'Compare alternating 1px black/white reference patterns against calibrated gray patches for 1.8–2.4 gamma.',
    },
    instructions: {
      vi: [
        'Ngồi lùi lại khoảng 60–80cm và nheo nhẹ mắt để dải sọc xen kẽ hòa trộn thành màu xám.',
        'Cột nào hòa vào nền xung quanh nhất tương ứng với mức Gamma thực tế gần đúng của màn hình (chuẩn Windows/sRGB là ~2.2).',
      ],
      en: [
        'Sit 60–80cm back and slightly squint so the alternating stripes blend into neutral gray.',
        'The column whose inner block blends most seamlessly with the pattern indicates your approximate display gamma (sRGB target is 2.2).',
      ],
    },
  },
  {
    slug: 'sharpness',
    group: 'quality',
    mode: 'stage',
    title: { vi: 'Kiểm tra Độ nét (Sharpness & Subpixel)', en: 'Sharpness & Text Clarity Test' },
    description: {
      vi: 'Kiểm tra độ nét điểm ảnh 1px, lưới caro siêu nhỏ, chữ cỡ nhỏ và hiện tượng viền halo do oversharpening.',
      en: 'Check 1px line clarity, fine checkerboard rendering, small typography, and artificial sharpening halos.',
    },
    instructions: {
      vi: [
        'Đặt trình duyệt ở mức thu phóng 100% (Ctrl+0) để đảm bảo mẫu 1px khớp điểm ảnh thật.',
        'Nếu thấy viền sáng/tối bao quanh chữ hoặc sọc 1px bị nhòe màu, hãy giảm thông số Sharpness trong menu màn hình.',
      ],
      en: [
        'Ensure browser zoom is at 100% (Ctrl+0 / Cmd+0) so 1px patterns map accurately.',
        'Look for ringing halos around text or moiré distortion on 1px patterns.',
      ],
    },
  },
  {
    slug: 'viewing-angle',
    group: 'physical',
    mode: 'stage',
    title: { vi: 'Kiểm tra Góc nhìn (Viewing Angle)', en: 'Viewing Angle Test' },
    description: {
      vi: 'Đánh giá mức độ biến đổi màu, giảm tương phản hoặc đảo màu khi nhìn nghiêng trái/phải/trên/dưới.',
      en: 'Observe color shift, contrast wash-out, and IPS/VA glow from off-axis viewing angles.',
    },
    instructions: {
      vi: [
        'Nhìn trực diện rồi nghiêng đầu sang trái, phải, lên trên và xuống dưới khoảng 45°.',
        'Quan sát các khối màu và thang xám ở 4 góc xem có bị ngả màu hay mất chi tiết không.',
      ],
      en: [
        'View straight on, then shift roughly 45° left, right, up, and down.',
        'Notice whether corner color swatches or contrast blocks invert or wash out.',
      ],
    },
  },
  {
    slug: 'backlight-bleed',
    group: 'physical',
    mode: 'stage',
    title: { vi: 'Kiểm tra Hở sáng (Backlight Bleed)', en: 'Backlight Bleed Test' },
    description: {
      vi: 'Nền đen thuần kết hợp hướng dẫn phòng tối để phát hiện hở sáng viền, đốm sáng hoặc IPS glow.',
      en: 'Pure #000000 stage for spotting edge backlight bleeding, clouding, and IPS glow in a dark room.',
    },
    instructions: {
      vi: [
        'Tắt bớt đèn phòng và mở chế độ Toàn màn hình (F).',
        'Quan sát 4 cạnh và 4 góc màn hình: ánh sáng rò rỉ cố định từ khe viền là hở sáng; ánh sáng đổi khi thay đổi góc nhìn là IPS glow.',
      ],
      en: [
        'Dim room lights and enter Fullscreen (F).',
        'Inspect all four edges and corners: fixed light leaks along the bezel indicate backlight bleed, whereas angle-dependent sheen is IPS glow.',
      ],
    },
  },
  {
    slug: 'aspect-ratio',
    group: 'physical',
    mode: 'stage',
    title: { vi: 'Kiểm tra Tỷ lệ & Hình học (Aspect Ratio)', en: 'Aspect Ratio & Geometry Test' },
    description: {
      vi: 'Vẽ vòng tròn chuẩn, ô vuông, đường chéo và khung viền 1px sát mép để phát hiện méo hình hoặc overscan.',
      en: 'Verify true circle/square proportions, diagonals, and 1px edge framing to catch scaling distortion or overscan.',
    },
    instructions: {
      vi: [
        'Kiểm tra xem đường tròn trung tâm có tròn đều hay bị méo thành hình bầu dục.',
        'Xác nhận 4 đường viền trắng sát mép màn hình hiển thị đủ, không bị cắt mất cạnh (overscan).',
      ],
      en: [
        'Confirm the central circle appears round rather than oval.',
        'Verify all four 1px edge borders are visible without overscan cropping.',
      ],
    },
  },
  {
    slug: 'resolution',
    group: 'motion',
    mode: 'info',
    title: { vi: 'Thông tin Độ phân giải & Màn hình', en: 'Screen Resolution & Display Info' },
    description: {
      vi: 'Hiển thị độ phân giải logic, viewport, Device Pixel Ratio (DPR), độ sâu màu và tỷ lệ khung hình.',
      en: 'Inspect CSS resolution, viewport size, Device Pixel Ratio (DPR), color depth, and aspect ratio.',
    },
    instructions: {
      vi: [
        'Đối chiếu thông số trình duyệt đọc được với thông số gốc của màn hình.',
        'Lưu ý: Khi Windows/macOS bật Scale (125%, 150%, Retina 200%), độ phân giải CSS sẽ nhỏ hơn độ phân giải vật lý theo tỷ lệ DPR.',
      ],
      en: [
        'Compare reported logical pixels and DPR against your monitor native specification.',
        'When OS scaling (125%, 150%, Retina 2×) is active, CSS pixels equal physical pixels divided by DPR.',
      ],
    },
  },
  {
    slug: 'refresh-rate',
    group: 'motion',
    mode: 'refresh',
    title: { vi: 'Ước tính Tần số quét (Refresh Rate)', en: 'Refresh Rate Estimator' },
    description: {
      vi: 'Ước tính tần số làm mới (Hz) và độ ổn định khung hình dựa trên chu kỳ requestAnimationFrame.',
      en: 'Estimate display refresh rate (Hz) and frame-time stability via requestAnimationFrame intervals.',
    },
    instructions: {
      vi: [
        'Đóng các tab nặng, tắt chế độ tiết kiệm pin (Battery Saver) và giữ cửa sổ trình duyệt đang focus.',
        'Chờ khoảng 3–5 giây để bộ đếm ổn định mẫu khung hình.',
      ],
      en: [
        'Close heavy background tabs, disable Battery Saver throttling, and keep this tab focused.',
        'Wait 3–5 seconds for frame interval samples to stabilize.',
      ],
    },
    disclaimer: {
      vi: 'Phương pháp ước tính: Trình duyệt đo khoảng thời gian giữa các lần gọi requestAnimationFrame. Chế độ tiết kiệm pin, V-Sync trình duyệt hoặc giới hạn khung hình của hệ điều hành có thể làm kết quả thấp hơn phần cứng thực tế.',
      en: 'Estimation notice: Browsers measure requestAnimationFrame callback intervals. Battery Saver, browser frame pacing, or OS compositor limits can cap reported Hz below native panel capability.',
    },
  },
  {
    slug: 'motion-test',
    group: 'motion',
    mode: 'motion',
    title: { vi: 'Kiểm tra Chuyển động & Bóng mờ (Motion)', en: 'Motion Clarity & Ghosting Test' },
    description: {
      vi: 'Quan sát vật thể chuyển động nhiều tốc độ (240 / 480 / 960 px/s) để đánh giá bóng mờ, overshoot và độ nhòe.',
      en: 'Track multi-speed moving blocks (240 / 480 / 960 px/s) to visually evaluate persistence blur, ghosting, and overdrive overshoot.',
    },
    instructions: {
      vi: [
        'Dùng mắt dõi theo khối chuyển động ở từng làn tốc độ.',
        'Quan sát xem phía sau khối có để lại vệt đuôi mờ (ghosting) hoặc viền sáng ngược (inverse ghosting / overshoot) hay không.',
      ],
      en: [
        'Follow the moving targets across each speed lane with your eyes.',
        'Look for dark trailing streaks (ghosting) or bright inverted halos (overdrive overshoot).',
      ],
    },
    disclaimer: {
      vi: 'Lưu ý: Bài test chỉ phục vụ đánh giá trực quan hiện tượng bóng mờ và phụ thuộc vào tần số quét trình duyệt đạt được; không đo thời gian phản hồi GtG (ms) phần cứng.',
      en: 'Notice: This visual test helps evaluate perceived ghosting and depends on browser frame pacing; it does not measure hardware GtG response time in milliseconds.',
    },
  },
];

export function getDisplayTestBySlug(slug: string | undefined): DisplayTestMeta | undefined {
  return DISPLAY_TEST_CATALOG.find((item) => item.slug === slug);
}
