import { CheckCircle2, Cpu, ShieldCheck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../app/providers/AppProviders';
import { SeoHead } from '../components/common/SeoHead';

export function AboutPage() {
  const { locale, t } = useLanguage();

  const features = [
    {
      icon: Zap,
      title: locale === 'vi' ? 'Một nền tảng, ba bộ công cụ hợp nhất' : 'One App, Three Unified Diagnostic Hubs',
      desc:
        locale === 'vi'
          ? 'Anubis GearCheck hợp nhất các bài kiểm tra tốt nhất cho Màn hình, Bàn phím và Chuột trên một giao diện kỹ thuật thống nhất, loại bỏ hoàn toàn các trang trùng lặp.'
          : 'Anubis GearCheck unifies Display, Keyboard, and Mouse diagnostics under one technical interface without duplicate single-purpose pages.',
    },
    {
      icon: Cpu,
      title: locale === 'vi' ? 'Trung thực về giới hạn trình duyệt' : 'Honest About Browser API Limits',
      desc:
        locale === 'vi'
          ? 'Mọi chỉ số ước tính như Refresh Rate, Polling Rate, DPI hay giới hạn phím Fn đều ghi rõ phương pháp đo để kỹ thuật viên không kết luận sai phần cứng.'
          : 'Estimated metrics such as Refresh Rate, Polling Rate, DPI, and firmware Fn limitations are documented transparently.',
    },
    {
      icon: ShieldCheck,
      title: locale === 'vi' ? 'Không tài khoản, không theo dõi' : 'Zero Accounts, Zero Telemetry',
      desc:
        locale === 'vi'
          ? 'Toàn bộ mã nguồn chạy 100% tại trình duyệt của bạn (Client-Side SPA), không gửi sự kiện bàn phím hay tọa độ chuột lên bất kỳ máy chủ nào.'
          : 'Everything executes 100% client-side in your browser—no keystrokes, pointer data, or display metrics ever leave your machine.',
    },
  ];

  return (
    <>
      <SeoHead
        title={t.pages.aboutTitle}
        description="About Anubis GearCheck — Test Your Gear. Know Your Hardware."
        path="/about"
      />
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        <section className="rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--gc-accent-text)]">
            <CheckCircle2 className="h-4 w-4" />
            <span>gear.anubis.id.vn · V1.0</span>
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">{t.pages.aboutTitle}</h1>
          <p className="mt-3 text-base text-[var(--gc-muted)]">
            {locale === 'vi'
              ? 'Anubis GearCheck (Test Your Gear. Know Your Hardware.) được xây dựng dành cho người dùng phổ thông kiểm tra máy mới/cũ, kỹ thuật viên sửa chữa laptop/gear và các phòng máy.'
              : 'Anubis GearCheck (Test Your Gear. Know Your Hardware.) is built for everyday buyers checking new or used hardware, repair technicians, and gaming cafes.'}
          </p>
        </section>

        <div className="grid gap-5 md:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-[var(--gc-border)] bg-[var(--gc-surface)] p-6"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[color-mix(in_srgb,var(--gc-accent)_35%,transparent)] bg-[var(--gc-accent-soft)] text-[var(--gc-accent)]">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-base font-bold">{title}</h2>
              <p className="mt-2 text-sm text-[var(--gc-muted)]">{desc}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/full-test"
            className="rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm transition gc-accent-btn"
          >
            {t.home.ctaFullTest}
          </Link>
          <Link
            to="/guide"
            className="rounded-xl border border-[var(--gc-border)] bg-[var(--gc-surface-2)] px-5 py-2.5 text-sm font-semibold text-[var(--gc-text)] transition hover:border-[var(--gc-accent)]"
          >
            {t.nav.guide}
          </Link>
        </div>
      </div>
    </>
  );
}
