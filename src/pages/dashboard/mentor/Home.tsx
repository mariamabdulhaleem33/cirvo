
import { HomeGreeting } from "@/components/dashboard/home/HomeGreeting";
import { KpiCard } from "@/components/dashboard/home/KpiCard";
import { NextSessionBanner } from "@/components/dashboard/home/NextSessionBanner";
import { SectionCard } from "@/components/dashboard/home/SectionCard";
import Btn from "@/components/ui/Btn";
import {
  MENTOR_FOLLOW_UPS,
  MENTOR_HOME_GREETING,
  MENTOR_HOME_KPIS,
  MENTOR_NEXT_SESSION_BANNER,
  MENTOR_TODAY_SESSIONS,
} from "@/constants/dashboard/mentor/mentorHome";
import type { FollowUpStatus, SessionStatus } from "@/types/dashboard/home";
import { useLocalized, useSettings } from "@/context/SettingsContext";

const SESSION_BADGE: Record<SessionStatus, { label: [string, string]; className: string }> = {
  done: {
    label: ["Done", "خلصت"],
    className: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  next: {
    label: ["Next", "التالية"],
    className: "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400",
  },
  upcoming: {
    label: ["Upcoming", "قادمة"],
    className: "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300",
  },
};

const FOLLOW_UP_BADGE: Record<
  FollowUpStatus,
  { label: [string, string]; className: string }
> = {
  late: {
    label: ["Late", "متأخر"],
    className: "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  below_minimum: {
    label: ["Below minimum", "أقل من الحد الأدنى"],
    className: "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400",
  },
  under_review: {
    label: ["Under review", "قيد المراجعة"],
    className: "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400",
  },
};

export default function MentorHome() {
  const { t } = useSettings();
  const greeting = useLocalized(MENTOR_HOME_GREETING);
  const banner = useLocalized(MENTOR_NEXT_SESSION_BANNER);
  const kpis = useLocalized(MENTOR_HOME_KPIS);
  const todaySessions = useLocalized(MENTOR_TODAY_SESSIONS);
  const followUps = useLocalized(MENTOR_FOLLOW_UPS);

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8 min-w-0">
      <HomeGreeting title={greeting.title} subtitle={greeting.subtitle} />

      <NextSessionBanner
        eyebrow={banner.eyebrow}
        title={banner.title}
        meta={banner.meta}
        actions={
          <>
            <Btn
              type="main"
              label={t("Join session", "انضم للجلسة")}
              LinkTo="/mentor/virtual-office"
              width="w-auto"
            />
            <Btn
              type="secondary"
              LinkLabel={t("view students", "عرض الطلاب")}
              LinkTo="/mentor/student-attendance"
              width="w-auto"
              className="border-white/30 text-white hover:bg-white/10 hover:opacity-100"
            />
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.id} {...kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title={t("Today's sessions", "جلسات اليوم")}>
          <ul className="divide-y divide-[#f1f5f9] dark:divide-white/5">
            {todaySessions.map((session) => {
              const badge = SESSION_BADGE[session.status];
              return (
                <li
                  key={session.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text-ink">
                      {session.title}
                    </p>
                    <p className="text-xs text-text-sub">{session.meta}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium shrink-0 ${badge.className}`}
                  >
                    • {t(badge.label[0], badge.label[1])}
                  </span>
                </li>
              );
            })}
          </ul>
        </SectionCard>

        <SectionCard
          title={t("Students needing follow-up", "طلاب محتاجين متابعة")}
          actionLabel={t("View all", "عرض الكل")}
          actionTo="/mentor/student-attendance"
        >
          <ul className="divide-y divide-[#f1f5f9] dark:divide-white/5">
            {followUps.map((item) => {
              const badge = FOLLOW_UP_BADGE[item.status];
              return (
                <li
                  key={item.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="h-8 w-8 rounded-full bg-slate-100 dark:bg-white/10 text-xs font-semibold text-text-ink flex items-center justify-center shrink-0">
                      {item.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text-ink truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-text-sub truncate">
                        {item.reason}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium shrink-0 ${badge.className}`}
                  >
                    • {t(badge.label[0], badge.label[1])}
                  </span>
                </li>
              );
            })}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}