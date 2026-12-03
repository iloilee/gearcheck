import { History, ShieldCheck, Trash2 } from 'lucide-react';
import { useHistory, useLanguage } from '../app/providers/AppProviders';
import { SeoHead } from '../components/common/SeoHead';
import { StatusBadge } from '../components/common/StatusBadge';

export function PrivacyPage() {
  const { locale, t } = useLanguage();
  const { optIn, setOptIn, entries, clearHistory } = useHistory();

  const guarantees =
    locale === 'vi'
      ? [
          'Không thu thập hoặc gửi nội dung bạn gõ trên bàn phím lên bất kỳ máy chủ nào.',
          'Không ghi lại thao tác bàn phím ngoài phiên kiểm tra và không theo dõi chuột ở chế độ nền.',
          'Không yêu cầu đăng ký tài khoản, không cookie theo dõi hành vi.',
          'Không tự động kích hoạt Fullscreen, Pointer Lock hay xin quyền thiết bị khi bạn chưa chủ động thao tác.',
          'Lịch sử kiểm tra chỉ lưu cục bộ trong localStorage trên trình duyệt của bạn khi bạn chủ động bật (opt-in).',
        ]
      : [
          'Keystrokes are never logged, stored externally, or transmitted to any server.',
          'No background mouse tracking or keyboard listeners run outside active diagnostic views.',
          'No user accounts, sign-ups, or behavioral tracking cookies.',
          'Fullscreen, Pointer Lock, and optional hardware APIs are never triggered without explicit user action.',
          'Test history is stored locally in browser localStorage only when you explicitly opt in.',
        ];

  return (
    <>
      <SeoHead title={t.pages.privacyTitle} description={t.pages.privacyTitle} path="/privacy" />
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 dark:border-zinc-800 dark:bg-zinc-900/70 sm:p-8">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
            <span>ZERO TELEMETRY · CLIENT-SIDE ONLY</span>
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">{t.pages.privacyTitle}</h1>
          <ul className="mt-5 list-disc space-y-2.5 pl-5 text-sm text-slate-700 dark:text-zinc-300">
            {guarantees.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </section>

        {/* Opt-In Local History Management */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-cyan-500" />
              <h2 className="text-lg font-bold">{t.common.historyTitle}</h2>
            </div>

            {entries.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {t.common.clearHistory}
              </button>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={optIn}
              onChange={(e) => setOptIn(e.target.checked)}
              className="h-4 w-4 accent-cyan-500"
            />
            <span>{t.common.historyOptIn}</span>
          </label>

          {entries.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-zinc-400">{t.common.noHistory}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {entries.map((entry) => (
                <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold">{entry.deviceName}</p>
                    <p className="font-mono text-xs text-slate-500 dark:text-zinc-400">
                      {new Date(entry.createdAt).toLocaleString()} · {entry.summary}
                    </p>
                  </div>
                  <StatusBadge status={entry.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
