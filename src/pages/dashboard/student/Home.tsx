
import { HomeGreeting } from "@/components/dashboard/home/HomeGreeting";
import { KpiCard } from "@/components/dashboard/home/KpiCard";
import { NextSessionBanner } from "@/components/dashboard/home/NextSessionBanner";
import { SectionCard } from "@/components/dashboard/home/SectionCard";
import Btn from "@/components/ui/Btn";
import {
  STUDENT_HOME_GREETING,
  STUDENT_HOME_KPIS,
  STUDENT_MENTOR_NOTE,
  STUDENT_NEW_RECORDINGS,
  STUDENT_NEXT_SESSION_BANNER,
  STUDENT_SCHEDULE_TODAY,
} from "@/constants/dashboard/student/studentHome";

export default function StudentHome() {
  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8 min-w-0">
      <HomeGreeting
        title={STUDENT_HOME_GREETING.title}
        subtitle={STUDENT_HOME_GREETING.subtitle}
      />

      <NextSessionBanner
        eyebrow={STUDENT_NEXT_SESSION_BANNER.eyebrow}
        title={STUDENT_NEXT_SESSION_BANNER.title}
        meta={STUDENT_NEXT_SESSION_BANNER.meta}
        actions={
          <Btn
            type="main"
            label="Enter the office"
            LinkTo="/student/office"
            width="w-auto"
          />
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {STUDENT_HOME_KPIS.map((kpi) => (
          <KpiCard key={kpi.id} {...kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard
          title="My schedule today"
          actionLabel="Full schedule"
          actionTo="/student/schedules"
        >
          <div className="space-y-3">
            {STUDENT_SCHEDULE_TODAY.map((item) => (
              <div key={item.id} className="space-y-2.5">
                <div className="border-l-2 border-[#4f6ef7] pl-3 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-text-ink">
                      {item.title}
                    </p>
                    <p className="text-xs text-text-sub">{item.meta}</p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 shrink-0">
                    • Next
                  </span>
                </div>
                {item.note && (
                  <p className="rounded-xl bg-slate-50 p-3 text-xs text-text-sub leading-relaxed">
                    {item.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="From your mentor">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-full bg-blue-50 text-xs font-semibold text-blue-700 flex items-center justify-center shrink-0">
                {STUDENT_MENTOR_NOTE.initials}
              </span>
              <div>
                <p className="text-sm font-medium text-text-ink">
                  {STUDENT_MENTOR_NOTE.author}
                </p>
                <p className="text-xs text-text-sub">
                  {STUDENT_MENTOR_NOTE.postedAt}
                </p>
              </div>
            </div>
            <p className="text-sm text-text-sub leading-relaxed">
              {STUDENT_MENTOR_NOTE.body}
            </p>
          </div>
        </SectionCard>

        <SectionCard
          title="New recordings"
          actionLabel="All recordings"
          actionTo="/student/recordings"
        >
          <ul className="space-y-2.5">
            {STUDENT_NEW_RECORDINGS.map((rec) => (
              <li
                key={rec.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#f1f5f9] p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text-ink truncate">
                    {rec.title}
                  </p>
                  <p className="text-xs text-text-sub">{rec.duration}</p>
                </div>
                <Btn
                  type="secondary"
                  LinkLabel="watch"
                  LinkTo={rec.href ?? "/student/recordings"}
                  width="w-auto"
                  className="h-8 px-3 py-1 text-xs shrink-0"
                />
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}