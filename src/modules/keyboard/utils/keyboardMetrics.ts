import type { BilingualText } from '../../../types';

export type KeyboardGroupKey = 'basic' | 'multi' | 'keyGroups' | 'config';

export type KeyboardTestSlug =
  | 'key-test'
  | 'rollover'
  | 'ghosting'
  | 'stuck-key'
  | 'double-press'
  | 'response-time'
  | 'key-groups'
  | 'layout';

export interface KeyboardTestMeta {
  slug: KeyboardTestSlug;
  group: KeyboardGroupKey;
  title: BilingualText;
  description: BilingualText;
  instructions: { vi: string[]; en: string[] };
  disclaimer?: BilingualText;
}

export interface DoublePressResult {
  isDoublePress: boolean;
  intervalMs: number | null;
}

export interface IntervalStats {
  avgMs: number;
  minMs: number;
  maxMs: number;
  count: number;
}

export function detectDoublePress(
  prevTimestampMs: number | undefined,
  currTimestampMs: number,
  thresholdMs = 80
): DoublePressResult {
  if (prevTimestampMs === undefined || !Number.isFinite(prevTimestampMs) || !Number.isFinite(currTimestampMs)) {
    return { isDoublePress: false, intervalMs: null };
  }
  const intervalMs = currTimestampMs - prevTimestampMs;
  if (intervalMs < 0) {
    return { isDoublePress: false, intervalMs: null };
  }
  return {
    isDoublePress: intervalMs > 0 && intervalMs <= thresholdMs,
    intervalMs: Number(intervalMs.toFixed(2)),
  };
}

export function computeIntervalStats(intervals: number[]): IntervalStats {
  const valid = intervals.filter((v) => Number.isFinite(v) && v >= 0);
  if (valid.length === 0) {
    return { avgMs: 0, minMs: 0, maxMs: 0, count: 0 };
  }
  const sum = valid.reduce((acc, v) => acc + v, 0);
  return {
    avgMs: Number((sum / valid.length).toFixed(1)),
    minMs: Number(Math.min(...valid).toFixed(1)),
    maxMs: Number(Math.max(...valid).toFixed(1)),
    count: valid.length,
  };
}

export function isStuckKey(heldSinceMs: number | undefined, nowMs: number, thresholdMs = 4000): boolean {
  if (heldSinceMs === undefined || !Number.isFinite(heldSinceMs) || !Number.isFinite(nowMs)) {
    return false;
  }
  return nowMs - heldSinceMs >= thresholdMs;
}

export const KEYBOARD_TEST_CATALOG: KeyboardTestMeta[] = [
  {
    slug: 'key-test',
    group: 'basic',
    title: { vi: 'Kiểm tra từng phím (Key Detection & Release)', en: 'Individual Key Detection & Release' },
    description: {
      vi: 'Nhấn và nhả từng phím để kiểm tra tín hiệu keydown/keyup, bộ đếm và lịch sử sự kiện.',
      en: 'Press and release every key to verify keydown/keyup detection, counters, and event history.',
    },
    instructions: {
      vi: [
        'Tắt bộ gõ tiếng Việt (Unikey / EVKey) trước khi kiểm tra.',
        'Nhấn từng phím: màu xanh dương biểu thị đang giữ, màu xanh ngọc biểu thị đã nhả thành công.',
        'Kiểm tra nhật ký sự kiện và bộ đếm phím bên dưới bàn phím ảo.',
      ],
      en: [
        'Disable third-party IMEs (Unikey/EVKey) or switch to English mode first.',
        'Press each key: cyan indicates holding, emerald indicates released cleanly.',
        'Watch the live key counter and event history log below the virtual keyboard.',
      ],
    },
  },
  {
    slug: 'rollover',
    group: 'multi',
    title: { vi: 'Kiểm tra nhấn nhiều phím (N-Key Rollover)', en: 'Multi-Key Rollover (NKRO) Test' },
    description: {
      vi: 'Đo số lượng phím tối đa được nhận diện đồng thời trong một lần nhấn giữ.',
      en: 'Measure the peak number of keys registered simultaneously while held.',
    },
    instructions: {
      vi: [
        'Giữ đồng thời 2, 4, 6 hoặc nhiều phím bất kỳ cùng lúc.',
        'Quan sát chỉ số "Rollover tối đa" (Peak Rollover) để biết bàn phím đạt chuẩn 2KRO, 6KRO hay NKRO.',
      ],
      en: [
        'Press and hold 2, 4, 6, or more keys at the exact same time.',
        'Watch the Peak Rollover metric to check whether your keyboard supports 6KRO or full NKRO.',
      ],
    },
  },
  {
    slug: 'ghosting',
    group: 'multi',
    title: { vi: 'Kiểm tra Ghosting (Mất phím / Nhận sai)', en: 'Keyboard Ghosting Test' },
    description: {
      vi: 'Thử nghiệm các tổ hợp phím chéo nhau thường dùng khi chơi game để phát hiện mất phím.',
      en: 'Test common gaming key chords to detect blocked or missing keystrokes.',
    },
    instructions: {
      vi: [
        'Thử giữ tổ hợp như W + A + Shift + Space, hoặc các phím trên cùng hàng/cột.',
        'Nếu một phím bạn đang bấm không sáng trên bàn phím ảo khi giữ cùng phím khác, có thể bàn phím bị giới hạn ma trận.',
      ],
      en: [
        'Hold common gaming combinations such as W + A + Shift + Space or adjacent cluster keys.',
        'If a physically held key fails to highlight alongside others, the keyboard matrix may be blocking it.',
      ],
    },
    disclaimer: {
      vi: 'Giới hạn kỹ thuật: Trình duyệt chỉ ghi nhận được các phím thực sự phát sinh KeyboardEvent tới hệ điều hành, không thể quét trực tiếp mạch ma trận phần cứng.',
      en: 'Technical boundary: Browsers only observe KeyboardEvents delivered by the OS and cannot probe the physical hardware matrix directly.',
    },
  },
  {
    slug: 'stuck-key',
    group: 'multi',
    title: { vi: 'Phát hiện Phím kẹt (Stuck Key Test)', en: 'Stuck Key Detector' },
    description: {
      vi: 'Giám sát các phím giữ trạng thái bất thường hoặc không gửi sự kiện nhả phím (keyup).',
      en: 'Monitor keys that remain held abnormally long or fail to emit a keyup release event.',
    },
    instructions: {
      vi: [
        'Thả toàn bộ tay khỏi bàn phím và quan sát danh sách "Phím đang giữ".',
        'Nhấn thử từng phím nghi ngờ bị dính cơ học hoặc đổ nước xem phím có tự nhả về màu xanh ngọc sau khi buông tay không.',
      ],
      en: [
        'Take your hands off the keyboard and verify the "Holding Now" count returns to 0.',
        'Tap suspected sticky keys and confirm they switch from Holding to Released immediately upon release.',
      ],
    },
  },
  {
    slug: 'double-press',
    group: 'multi',
    title: { vi: 'Phát hiện Nhấn lặp / Chatter (Double Press)', en: 'Double-Press / Switch Chatter Test' },
    description: {
      vi: 'Phát hiện switch cơ hoặc cao su bị dội tiếp điểm (gõ 1 lần nhưng máy nhận 2–3 lần trong vài chục mili-giây).',
      en: 'Detect switch bounce / chatter where one physical press registers multiple events milliseconds apart.',
    },
    instructions: {
      vi: [
        'Điều chỉnh ngưỡng cảnh báo (mặc định 80ms).',
        'Gõ dứt khoát từng phím một với nhịp chậm (~1 lần/giây). Nếu hệ thống cảnh báo đỏ kèm khoảng cách < 80ms, switch phím đó có thể đang bị chatter.',
      ],
      en: [
        'Adjust the chatter threshold slider (default 80ms).',
        'Tap each key deliberately once per second. Repeated hits under the threshold suggest switch contact chatter.',
      ],
    },
  },
  {
    slug: 'response-time',
    group: 'basic',
    title: { vi: 'Thời gian phản hồi sự kiện (Response Time)', en: 'Key Event Response Timing' },
    description: {
      vi: 'Đo khoảng cách thời gian giữa các sự kiện phím nhận được tại trình duyệt.',
      en: 'Measure inter-event timing intervals received by the browser.',
    },
    instructions: {
      vi: [
        'Nhấn liên tục một phím hoặc luân phiên hai phím để xem độ trễ giữa các sự kiện (ms).',
        'Lưu ý: đây là khoảng thời gian giữa hai sự kiện KeyboardEvent tới trình duyệt, không phải độ trễ mạch USB phần cứng tuyệt đối.',
      ],
      en: [
        'Tap a key repeatedly or alternate keys to inspect minimum, average, and maximum inter-event intervals (ms).',
        'Note: This measures browser KeyboardEvent intervals rather than physical USB matrix latency.',
      ],
    },
  },
  {
    slug: 'key-groups',
    group: 'keyGroups',
    title: { vi: 'Kiểm tra Nhóm phím (WASD, Arrows, F1–F12, Numpad, Fn)', en: 'Key Group Diagnostics & Fn Guide' },
    description: {
      vi: 'Tách riêng cụm phím WASD, Điều hướng, F1–F12, Numpad, phím Đặc biệt và hướng dẫn kiểm tra phím Fn.',
      en: 'Inspect WASD, Arrow keys, Function row, Numpad, Modifiers, and indirect Fn key verification.',
    },
    instructions: {
      vi: [
        'Chọn nhóm phím mục tiêu bên dưới để làm nổi bật cụm cần kiểm tra.',
        'Với phím Fn: giữ Fn + nút âm lượng/độ sáng trên bàn phím để xem hệ điều hành có phản hồi thay đổi hay không.',
      ],
      en: [
        'Select a target key group below to highlight that cluster on the virtual board.',
        'For Fn: hold Fn + Volume or Brightness keys and verify your OS responds accordingly.',
      ],
    },
    disclaimer: {
      vi: 'Phím Fn được xử lý trực tiếp bởi firmware bàn phím và thường không phát sự kiện KeyboardEvent tiêu chuẩn. Không có website nào có thể bắt trực tiếp phím Fn trên mọi thiết bị.',
      en: 'The Fn key is handled in keyboard firmware and usually emits no standard KeyboardEvent. Indirect OS shortcut testing is the honest way to verify it.',
    },
  },
  {
    slug: 'layout',
    group: 'config',
    title: { vi: 'Cấu hình Bố cục Bàn phím (ANSI / ISO · Win / Mac)', en: 'Keyboard Layout Switcher (ANSI / ISO · Win / Mac)' },
    description: {
      vi: 'Chuyển đổi giữa ANSI Fullsize (104), TKL (87), 60% (61), ISO (105) và nhãn Windows / macOS.',
      en: 'Switch between ANSI Fullsize (104), TKL (87), 60% (61), ISO (105), and Windows / macOS key legends.',
    },
    instructions: {
      vi: [
        'Chọn bố cục vật lý khớp với bàn phím bạn đang dùng (ANSI Enter ngang hoặc ISO Enter chữ L ngược).',
        'Chọn nhãn Windows hoặc Mac để đối chiếu vị trí Win/Cmd và Alt/Option chính xác.',
      ],
      en: [
        'Select the physical layout matching your hardware (ANSI horizontal Enter or ISO vertical Enter + extra key).',
        'Toggle Windows or macOS legends to match Win/Cmd and Alt/Option key positions.',
      ],
    },
  },
];

export function getKeyboardTestBySlug(slug: string | undefined): KeyboardTestMeta | undefined {
  return KEYBOARD_TEST_CATALOG.find((item) => item.slug === slug);
}
