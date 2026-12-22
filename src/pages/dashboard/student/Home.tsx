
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
import { useLocalized, useSettings } from "@/context/SettingsContext";

export default function StudentHome() {
  const { t } = useSettings();
  const greeting = useLocalized(STUDENT_HOME_GREETING);
  const banner = useLocalized(STUDENT_NEXT_SESSION_BANNER);
  const kpis = useLocalized(STUDENT_HOME_KPIS);
  const scheduleToday = useLocalized(STUDENT_SCHEDULE_TODAY);
  const mentorNote = useLocalized(STUDENT_MENTOR_NOTE);
  const newRecordings = useLocalized(STUDENT_NEW_RECORDINGS);

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8 min-w-0">
      <HomeGreeting title={greeting.title} subtitle={greeting.subtitle} />

      <NextSessionBanner
        eyebrow={banner.eyebrow}
        title={banner.title}
        meta={banner.meta}
        actions={
          <Btn
            type="main"
            label={t("Enter the office", "ادخل المكتب")}
            LinkTo="/student/virtual-office"
            width="w-auto"
          />
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.id} {...kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard
          title={t("My schedule today", "جدولي اليوم")}
          actionLabel={t("Full schedule", "الجدول الكامل")}
          actionTo="/student/schedules"
        >
          <div className="space-y-3">
            {scheduleToday.map((item) => (
              <div key={item.id} className="space-y-2.5">
                <div className="border-s-2 border-[#4f6ef7] ps-3 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-text-ink">
                      {item.title}
                    </p>
                    <p className="text-xs text-text-sub">{item.meta}</p>
                  </div>
                  <span className="rounded-full bg-blue-50 dark:bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-400 shrink-0">
                    • {t("Next", "التالية")}
                  </span>
                </div>
                {item.note && (
                  <p className="rounded-xl bg-slate-50 dark:bg-white/5 p-3 text-xs text-text-sub leading-relaxed">
                    {item.note}
                  </p>
                )}
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title={t("From your mentor", "من المنتور بتاعك")}>
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-full bg-blue-50 dark:bg-blue-500/10 text-xs font-semibold text-blue-700 dark:text-blue-400 flex items-center justify-center shrink-0">
                {mentorNote.initials}
              </span>
              <div>
                <p className="text-sm font-medium text-text-ink">
                  {mentorNote.author}
                </p>
                <p className="text-xs text-text-sub">
                  {mentorNote.postedAt}
                </p>
              </div>
            </div>
            <p className="text-sm text-text-sub leading-relaxed">
              {mentorNote.body}
            </p>
          </div>
        </SectionCard>

        <SectionCard
          title={t("New recordings", "تسجيلات جديدة")}
          actionLabel={t("All recordings", "كل التسجيلات")}
          actionTo="/student/recordings"
        >
          <ul className="space-y-2.5">
            {newRecordings.map((rec) => (
              <li
                key={rec.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#f1f5f9] dark:border-white/10 p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-text-ink truncate">
                    {rec.title}
                  </p>
                  <p className="text-xs text-text-sub">{rec.duration}</p>
                </div>
                <Btn
                  type="secondary"
                  LinkLabel={t("watch", "مشاهدة")}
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