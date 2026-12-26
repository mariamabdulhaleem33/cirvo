import { useMemo } from "react";
import { HomeGreeting } from "@/components/dashboard/home/HomeGreeting";
import { KpiCard } from "@/components/dashboard/home/KpiCard";
import { NextSessionBanner } from "@/components/dashboard/home/NextSessionBanner";
import { SectionCard } from "@/components/dashboard/home/SectionCard";
import Btn from "@/components/ui/Btn";
import type { KpiCardItem, StudentScheduleItem } from "@/types/dashboard/home";
import { useSettings } from "@/context/SettingsContext";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { useNow } from "@/hooks/useNow";
import {
  useAttendanceQuery,
  useRecordingsQuery,
  useScheduledSessionsQuery,
} from "@/hooks/queries/useOrgQueries";
import {
  isoDay,
  localHours,
  sessionLifeStatus,
  timeRangeLabel,
} from "@/lib/scheduleMapping";
import { monthRange } from "@/lib/attendanceMapping";
import { HomeSkeleton } from "@/components/dashboard/skeletons";

export default function StudentHome() {
  const { t, language } = useSettings();
  const meQuery = useCurrentUserQuery();
  const firstName = (meQuery.data?.name ?? "").split(" ")[0] || "";

  const today = useMemo(() => new Date(), []);
  const todayIso = isoDay(today);
  const month = useMemo(() => monthRange(0), []);

  const todaySessionsQuery = useScheduledSessionsQuery({ from: todayIso, to: todayIso });
  const monthAttendanceQuery = useAttendanceQuery({ from: month.from, to: month.to });
  // Only "ready" recordings are watchable (recording/failed have no file).
  const recordingsQuery = useRecordingsQuery({ status: "ready" });

  const now = useNow();
  const scheduleToday = useMemo<StudentScheduleItem[]>(() => {
    const list = [...(todaySessionsQuery.data?.data ?? [])].sort((a, b) =>
      (a.starts_at ?? "").localeCompare(b.starts_at ?? ""),
    );
    const items: StudentScheduleItem[] = [];
    let nextMarked = false;
    for (const s of list) {
      const policy = s.policy ?? {};
      const start = localHours(s.starts_at, policy.start_time);
      const end = localHours(s.ends_at, policy.end_time);
      // Done = its end time already passed (not just an earlier calendar day).
      const ended = s.ends_at
        ? new Date(s.ends_at).getTime() <= now
        : sessionLifeStatus((s.local_date ?? "").slice(0, 10)) === "done";
      let status: StudentScheduleItem["status"] = "upcoming";
      if (ended) status = "done";
      else if (!nextMarked) {
        status = "next";
        nextMarked = true;
      }
      items.push({
        id: s.id,
        title: policy.name ?? "Session",
        meta: `${timeRangeLabel(start, end, language)}${s.room?.name ? `, ${s.room.name}` : ""}`,
        status,
        note:
          policy.grace_minutes != null
            ? t(`${policy.grace_minutes} min grace`, `سماح ${policy.grace_minutes} دقيقة`)
            : undefined,
      });
    }
    return items;
  }, [todaySessionsQuery.data, language, now, t]);

  const nextSession = scheduleToday.find((s) => s.status !== "done") ?? null;

  const kpis = useMemo<KpiCardItem[]>(() => {
    const mine = monthAttendanceQuery.data?.data ?? [];
    // Future ("upcoming") and unverified ("pending_review") rows carry no
    // outcome yet — they must not count for or against the rate.
    const countable = mine.filter(
      (s) => s.status !== "pending_review" && s.status !== "upcoming",
    );
    const attended = countable.filter((s) => s.status !== "absent");
    const rate = countable.length > 0 ? Math.round((attended.length / countable.length) * 100) : 100;
    const late = countable.filter((s) => s.status === "late").length;
    const connectedHours = Math.round(
      mine.reduce((sum, s) => sum + (s.connected_seconds ?? 0), 0) / 3600,
    );
    // Total available watchable recordings (paginated list total, not just
    // the first page's length).
    const recTotal = (recordingsQuery.data as { meta?: { total?: number } } | undefined)?.meta?.total;
    const recCount = recTotal ?? recordingsQuery.data?.data?.length ?? 0;
    return [
      {
        id: "attendance-rate",
        label: t("Attendance this month", "حضورك هذا الشهر"),
        value: `${rate}%`,
        caption: t("Minimum 80%", "الحد الأدنى ٨٠٪"),
        tone: rate >= 80 ? "success" : "danger",
      },
      {
        id: "late-count",
        label: t("Late arrivals", "مرات التأخير"),
        value: late,
        caption: t("This month", "هذا الشهر"),
        tone: late > 0 ? "warning" : "success",
      },
      {
        id: "connected-hours",
        label: t("Connected hours", "ساعات الاتصال"),
        value: language === "ar" ? `${connectedHours} س` : `${connectedHours}h`,
        caption: t("This month", "هذا الشهر"),
        tone: "muted",
      },
      {
        id: "recordings",
        label: t("Available recordings", "التسجيلات المتاحة"),
        value: recCount,
        caption: t("Watch anytime", "شوفها أي وقت"),
        tone: "default",
      },
    ];
  }, [monthAttendanceQuery.data, recordingsQuery.data, t, language]);

  const newRecordings = useMemo(
    () =>
      (recordingsQuery.data?.data ?? []).slice(0, 3).map((r) => {
        const raw = r as Record<string, unknown>;
        const durSec = (raw.duration_seconds as number | undefined) ?? 0;
        const durMin = Math.round(durSec / 60);
        return {
          id: r.id,
          title: r.room_name ?? (raw.title as string | undefined) ?? "Recording",
          duration: durMin > 0 ? (language === "ar" ? `${durMin} د` : `${durMin} min`) : "—",
          href: "/student/recordings",
        };
      }),
    [recordingsQuery.data, language],
  );

  const hour = today.getHours();
  const greetingTitle = language === "ar"
    ? `${hour < 12 ? "صباح الخير" : hour < 17 ? "مساء الخير" : "مساء النور"}${firstName ? ` يا ${firstName}` : ""}`
    : `Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}${firstName ? `, ${firstName}` : ""}`;

  if (meQuery.isLoading || todaySessionsQuery.isLoading) {
    return <HomeSkeleton />;
  }

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8 min-w-0">
      <HomeGreeting
        title={greetingTitle}
        subtitle={t(
          `You have ${scheduleToday.length} session(s) today.`,
          `لديك ${scheduleToday.length} جلسة اليوم.`,
        )}
      />

      {nextSession ? (
        <NextSessionBanner
          eyebrow={t("Your next session", "جلستك الجاية")}
          title={nextSession.title}
          meta={nextSession.meta}
          actions={
            <Btn
              type="main"
              label={t("Enter the office", "ادخل المكتب")}
              LinkTo="/student/virtual-office"
              width="w-auto"
            />
          }
        />
      ) : (
        <NextSessionBanner
          eyebrow={t("No sessions left today", "لا توجد جلسات أخرى اليوم")}
          title={t("You're all done for today", "انتهت جلساتك اليوم")}
          meta={t("Check your full schedule", "شوف جدولك الكامل")}
          actions={
            <Btn
              type="main"
              label={t("My schedule", "جدولي")}
              LinkTo="/student/schedules"
              width="w-auto"
            />
          }
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.id} {...kpi} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SectionCard
          title={t("My schedule today", "جدولي اليوم")}
          actionLabel={t("Full schedule", "الجدول الكامل")}
          actionTo="/student/schedules"
        >
          {scheduleToday.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-sub">
              {t("No sessions scheduled for today.", "لا توجد جلسات مجدولة اليوم.")}
            </p>
          ) : (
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
                      • {item.status === "done"
                        ? t("Done", "خلصت")
                        : item.status === "next"
                          ? t("Next", "التالية")
                          : t("Upcoming", "قادمة")}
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
          )}
        </SectionCard>

        <SectionCard
          title={t("New recordings", "تسجيلات جديدة")}
          actionLabel={t("All recordings", "كل التسجيلات")}
          actionTo="/student/recordings"
        >
          {newRecordings.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-sub">
              {t("No recordings yet.", "لا توجد تسجيلات بعد.")}
            </p>
          ) : (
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
          )}
        </SectionCard>
      </div>
    </div>
  );
}
