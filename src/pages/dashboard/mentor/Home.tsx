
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

const SESSION_BADGE: Record<SessionStatus, { label: string; className: string }> = {
  done: { label: "Done", className: "bg-emerald-50 text-emerald-700" },
  next: { label: "Next", className: "bg-blue-50 text-blue-700" },
  upcoming: { label: "Upcoming", className: "bg-slate-100 text-slate-600" },
};

const FOLLOW_UP_BADGE: Record<
  FollowUpStatus,
  { label: string; className: string }
> = {
  late: { label: "Late", className: "bg-amber-50 text-amber-700" },
  below_minimum: {
    label: "Below minimum",
    className: "bg-rose-50 text-rose-700",
  },
  under_review: { label: "Under review", className: "bg-blue-50 text-blue-700" },
};

export default function MentorHome() {
  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8 min-w-0">
      <HomeGreeting
        title={MENTOR_HOME_GREETING.title}
        subtitle={MENTOR_HOME_GREETING.subtitle}
      />

      <NextSessionBanner
        eyebrow={MENTOR_NEXT_SESSION_BANNER.eyebrow}
        title={MENTOR_NEXT_SESSION_BANNER.title}
        meta={MENTOR_NEXT_SESSION_BANNER.meta}
        actions={
          <>
            <Btn
              type="main"
              label="Join session"
              LinkTo="/mentor/virtual-office"
              width="w-auto"
            />
            <Btn
              type="secondary"
              LinkLabel="view students"
              LinkTo="/mentor/student-attendance"
              width="w-auto"
              className="border-white/30 text-white hover:bg-white/10 hover:opacity-100"
            />
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {MENTOR_HOME_KPIS.map((kpi) => (
          <KpiCard key={kpi.id} {...kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard title="Today's sessions">
          <ul className="divide-y divide-[#f1f5f9]">
            {MENTOR_TODAY_SESSIONS.map((session) => {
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
                    • {badge.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </SectionCard>

        <SectionCard
          title="Students needing follow-up"
          actionLabel="View all"
          actionTo="/mentor/student-attendance"
        >
          <ul className="divide-y divide-[#f1f5f9]">
            {MENTOR_FOLLOW_UPS.map((item) => {
              const badge = FOLLOW_UP_BADGE[item.status];
              return (
                <li
                  key={item.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="h-8 w-8 rounded-full bg-slate-100 text-xs font-semibold text-text-ink flex items-center justify-center shrink-0">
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
                    • {badge.label}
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