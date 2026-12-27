import Btn from "@/components/ui/Btn";
import type {
  MentorSessionItem,
  MentorSessionStatus,
  SessionAccentTone,
} from "@/types/dashboard/mentor/sessions";
import { useSettings } from "@/context/useSettings";

const ACCENT_BAR: Record<SessionAccentTone, string> = {
  purple: "bg-[#6d5dfc]",
  pink: "bg-[#ec4899]",
  amber: "bg-[#f59e0b]",
};

const STATUS_BADGE: Record<
  MentorSessionStatus,
  { en: string; ar: string; className: string }
> = {
  done: { en: "Done", ar: "انتهت", className: "bg-emerald-50 text-emerald-700" },
  today: { en: "Today", ar: "اليوم", className: "bg-blue-50 text-blue-700" },
  upcoming: { en: "Upcoming", ar: "قادمة", className: "bg-blue-50/80 text-blue-600" },
};

interface SessionRowCardProps {
  session: MentorSessionItem;
}

export function SessionRowCard({ session }: SessionRowCardProps) {
  const { t } = useSettings();

  const badge = STATUS_BADGE[session.status];

  return (
    <div className="rounded-2xl border border-[#e5e7eb] dark:border-white/10 bg-white dark:bg-bg-secondary px-4 py-4 sm:px-6 sm:py-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between min-w-0">
      <div className="flex items-start sm:items-center gap-4 sm:gap-6 min-w-0">
        <span className="w-14 text-xs sm:text-sm text-text-sub shrink-0">
          {session.dayLabel}
        </span>

        <div className="flex items-stretch gap-3 min-w-0">
          <span
            aria-hidden="true"
            className={`w-0.5 rounded-full shrink-0 ${ACCENT_BAR[session.accent]}`}
          />
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-semibold text-text-ink truncate">
              {session.title}
            </p>
            <p className="text-xs sm:text-sm text-text-sub truncate">
              {session.scheduleMeta}
            </p>
          </div>
        </div>

        <span className="hidden md:inline-block text-xs sm:text-sm text-text-sub shrink-0 ms-2">
          {session.attendanceSummary}
        </span>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
        <span className="md:hidden text-xs text-text-sub">
          {session.attendanceSummary}
        </span>

        <div className="flex items-center gap-2.5">
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium shrink-0 ${badge.className}`}
          >
            • {t(badge.en, badge.ar)}
          </span>

          {session.status === "done" && (
            <Btn
              type="secondary"
              LinkLabel={t("Recording", "التسجيل")}
              LinkTo={session.recordingTo ?? "/mentor/recordings"}
              width="w-auto"
              className="border-[#d1d5db] text-text-ink bg-white dark:bg-bg-secondary hover:bg-slate-50 hover:opacity-100"
            />
          )}

          {session.status === "today" && (
            <Btn
              type="main"
              label={t("Join", "انضمام")}
              LinkTo={session.joinTo ?? "/mentor/virtual-office"}
              width="w-auto"
            />
          )}

          {session.status === "upcoming" && (
            <Btn
              type="secondary"
              LinkLabel={t("Details", "التفاصيل")}
              LinkTo={session.detailsTo ?? "/mentor/virtual-office"}
              width="w-auto"
              className="border-[#d1d5db] text-text-ink bg-white dark:bg-bg-secondary hover:bg-slate-50 hover:opacity-100"
            />
          )}
        </div>
      </div>
    </div>
  );
}
