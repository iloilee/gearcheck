import { Keyboard, Monitor, Mouse } from 'lucide-react';
import { useLanguage } from '../app/providers/AppProviders';
import { SeoHead } from '../components/common/SeoHead';

export function GuidePage() {
  const { locale, t } = useLanguage();

  const sections = [
    {
      icon: Monitor,
      title: locale === 'vi' ? '1. Quy trình kiểm tra Màn hình chuẩn' : '1. Standard Display Inspection Workflow',
      items:
        locale === 'vi'
          ? [
              'Lau sạch bề mặt màn hình trước khi test để tránh nhầm hạt bụi với điểm chết.',
              'Mở Toàn màn hình (phím F) và ẩn thanh điều khiển (phím H) khi soi hở sáng viền trên nền đen trong phòng tắt đèn.',
              'Đảo qua Đen, Trắng, Đỏ, Xanh lá, Xanh dương để phân biệt Dead Pixel (tối vĩnh viễn) và Stuck Pixel (kẹt một màu subpixel).',
              'Với màn hình phụ: kéo cửa sổ trình duyệt sang màn hình đó trước khi bật Fullscreen.',
            ]
          : [
              'Clean dust off the screen beforehand so specks are not mistaken for dead pixels.',
              'Enter Fullscreen (F) and hide controls (H) when checking Backlight Bleed on pure black in a dim room.',
              'Cycle Black, White, Red, Green, and Blue to tell dead pixels (always dark) from stuck subpixels (always lit).',
              'For secondary monitors, drag the browser window onto that monitor before toggling Fullscreen.',
            ],
    },
    {
      icon: Keyboard,
      title: locale === 'vi' ? '2. Lưu ý khi kiểm tra Bàn phím' : '2. Keyboard Testing Guidelines',
      items:
        locale === 'vi'
          ? [
              'Tắt Unikey / EVKey hoặc chuyển sang bộ gõ EN trước khi test để không bị nuốt phím hoặc tạo ký tự ảo.',
              'Chọn đúng bố cục ANSI hoặc ISO, Windows hoặc Mac tương ứng với bàn phím của bạn.',
              'Kiểm tra Double-Press (chatter) bằng cách gõ từng phím chậm rãi ~1 nhịp/giây.',
              'Phím Fn xử lý ở firmware nên không gửi mã KeyboardEvent tới trình duyệt — hãy test gián tiếp bằng Fn + Âm lượng/Độ sáng.',
            ]
          : [
              'Turn off third-party IMEs (Unikey/EVKey) or switch to English mode to prevent synthetic key interference.',
              'Select ANSI or ISO and Windows or Mac legends matching your keyboard.',
              'Test for switch chatter by tapping keys slowly at ~1 tap/sec rather than fast double-taps.',
              'Verify firmware Fn keys indirectly using Fn + Volume or Brightness OS shortcuts.',
            ],
    },
    {
      icon: Mouse,
      title: locale === 'vi' ? '3. Phân biệt lỗi Chuột thực tế' : '3. Diagnosing Mouse Hardware Faults',
      items:
        locale === 'vi'
          ? [
              'Double-Click: click dứt khoát 1 lần/giây trong vùng test. Nếu bộ đếm báo cảnh báo (<80ms) dù bạn chỉ bấm 1 lần, switch có thể đã mòn tiếp điểm.',
              'Scroll Jump: cuộn liên tục 15–20 nấc theo một hướng; nếu phát hiện xung ngược chiều trong 150ms, encoder cuộn có dấu hiệu bẩn/lỗi.',
              'Drag Test: giữ chuột trái kéo khối nguồn sang vùng đích để phát hiện lỗi tự nhả chuột khi đang giữ.',
              'DPI & Polling Rate qua trình duyệt mang tính ước tính tham khảo; với DPI hãy dùng thước đo quãng đường di chuyển thực tế.',
            ]
          : [
              'Double-Click: click firmly once per second. An alert (<80ms) from a single press suggests switch contact chatter.',
              'Scroll Jump: scroll 15–20 notches in one direction; sudden opposite ticks within 150ms point to encoder jitter.',
              'Drag Test: hold left-click and drag across the pad to catch mid-drag contact drop-outs.',
              'Browser Polling Rate and ruler-calibrated DPI are estimates rather than 1ms hardware analyzer measurements.',
            ],
    },
  ];

  return (
    <>
      <SeoHead title={t.pages.guideTitle} description={t.pages.guideTitle} path="/guide" />
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6">
          <h1 className="text-3xl font-bold tracking-tight">{t.pages.guideTitle}</h1>
          <p className="mt-2 text-sm text-[var(--gc-muted)]">
            {locale === 'vi'
              ? 'Hướng dẫn thao tác đúng và diễn giải kết quả chuẩn xác cho người dùng, kỹ thuật viên và phòng net.'
              : 'Best-practice procedures and accurate interpretation guidelines for users, technicians, and PC cafes.'}
          </p>
        </div>

        {sections.map(({ icon: Icon, title, items }) => (
          <section
            key={title}
            className="rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[color-mix(in_srgb,var(--gc-accent)_35%,transparent)] bg-[var(--gc-accent-soft)] text-[var(--gc-accent)]">
                <Icon className="h-4.5 w-4.5" />
              </span>
              <h2 className="text-lg font-bold">{title}</h2>
            </div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[var(--gc-muted)]">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
