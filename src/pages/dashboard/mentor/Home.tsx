import { useMemo } from "react";
import { HomeGreeting } from "@/components/dashboard/home/HomeGreeting";
import { KpiCard } from "@/components/dashboard/home/KpiCard";
import { NextSessionBanner } from "@/components/dashboard/home/NextSessionBanner";
import { SectionCard } from "@/components/dashboard/home/SectionCard";
import Btn from "@/components/ui/Btn";
import type {
  FollowUpStatus,
  KpiCardItem,
  MentorSessionItem,
  StudentFollowUpItem,
} from "@/types/dashboard/home";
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
  weekDates,
} from "@/lib/scheduleMapping";
import { monthRange } from "@/lib/attendanceMapping";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import { HomeSkeleton } from "@/components/dashboard/skeletons";

const SESSION_BADGE: Record<
  string,
  { label: [string, string]; className: string }
> = {
  done: {
    label: ["Done", "خلصت"],
    className: "bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400",
  },
  next: {
    label: ["Next", "التالية"],
    className: "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400",
  },
  upcoming: {
    label: ["Upcoming", "قادمة"],
    className: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
};

const FOLLOW_UP_BADGE: Record<
  FollowUpStatus | "absent",
  { label: [string, string]; className: string }
> = {
  absent: {
    label: ["Absent", "غائب"],
    className: "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400",
  },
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
  const { t, language } = useSettings();
  const meQuery = useCurrentUserQuery();
  const firstName = (meQuery.data?.name ?? "").split(" ")[0] || "";

  const today = useMemo(() => new Date(), []);
  const todayIso = isoDay(today);
  const week = useMemo(() => weekDates(0), []);
  const month = useMemo(() => monthRange(0), []);

  // Sessions the mentor hosts themselves — the API otherwise also returns
  // their students' sessions (same scoping as MySessions).
  const ownMembershipId = meQuery.data?.activeMembership?.id;
  const todaySessionsQuery = useScheduledSessionsQuery({
    from: todayIso,
    to: todayIso,
    ...(ownMembershipId ? { membership_id: ownMembershipId } : {}),
  });
  const weekRecordingsQuery = useRecordingsQuery({
    from: isoDay(week[0]),
    to: isoDay(week[6]),
    status: "ready",
  });
  const monthAttendanceQuery = useAttendanceQuery({ from: month.from, to: month.to });
  const todayAttendanceQuery = useAttendanceQuery({ from: todayIso, to: todayIso });

  // Today's sessions, sorted, with life status
  const now = useNow();
  const todaySessions = useMemo<MentorSessionItem[]>(() => {
    const list = [...(todaySessionsQuery.data?.data ?? [])].sort((a, b) =>
      (a.starts_at ?? "").localeCompare(b.starts_at ?? ""),
    );
    const items: MentorSessionItem[] = [];
    let nextMarked = false;
    for (const s of list) {
      const policy = s.policy ?? {};
      const start = localHours(s.starts_at, policy.start_time);
      const end = localHours(s.ends_at, policy.end_time);
      // Done = its end time already passed (not just an earlier calendar day).
      const ended = s.ends_at
        ? new Date(s.ends_at).getTime() <= now
        : sessionLifeStatus((s.local_date ?? "").slice(0, 10)) === "done";
      let status: MentorSessionItem["status"] = "upcoming";
      if (ended) status = "done";
      else if (!nextMarked) {
        status = "next";
        nextMarked = true;
      }
      items.push({
        id: s.id,
        title: policy.name ?? s.membership?.user?.name ?? s.membership?.name ?? "Session",
        meta: `${timeRangeLabel(start, end, language)}${s.room?.name ? `, ${s.room.name}` : ""}`,
        status,
      });
    }
    return items;
  }, [todaySessionsQuery.data, language, now]);

  const nextSession = todaySessions.find((s) => s.status !== "done") ?? null;

  // Follow-ups: today's late/absent students
  const followUps = useMemo<StudentFollowUpItem[]>(() => {
    return (todayAttendanceQuery.data?.data ?? [])
      .filter((s) => {
        const role = s.membership?.role ?? "student";
        return role === "student" && (s.status === "late" || s.status === "absent");
      })
      .map((s) => {
        const name = s.membership?.name ?? s.membership?.user?.name ?? "—";
        const lateMin = Math.round((s.counted_late_seconds ?? 0) / 60);
        return {
          id: s.attendance_session_id ?? s.scheduled_session_id ?? name,
          name,
          initials: initialsOf(name),
          reason:
            s.status === "absent"
              ? t("Absent today", "غائب اليوم")
              : t(`Late ${lateMin} min`, `متأخر ${lateMin} دقيقة`),
          status: s.status === "absent" ? "absent" : "late",
        };
      });
  }, [todayAttendanceQuery.data, t]);

  // KPIs
  const kpis = useMemo<KpiCardItem[]>(() => {
    const todayAll = todayAttendanceQuery.data?.data ?? [];
    // Only sessions whose time came already carry a real outcome; "upcoming"
    // rows are future expectations and must not count as present/absent.
    const studentsToday = todayAll.filter(
      (s) => (s.membership?.role ?? "student") === "student" && s.status !== "upcoming",
    );
    const presentNow = studentsToday.filter(
      (s) => s.status === "on_time" || s.status === "late" || s.status === "partial",
    ).length;
    const lateToday = studentsToday.filter((s) => s.status === "late").length;
    // "Your attendance" = the mentor's OWN rows inside the visible range
    // (mentors receive their own rows plus their students').
    const monthMine = (monthAttendanceQuery.data?.data ?? []).filter(
      (s) => ownMembershipId && s.membership?.id === ownMembershipId,
    );
    const total = monthMine.filter(
      (s) => s.status !== "pending_review" && s.status !== "upcoming",
    ).length;
    const attended = monthMine.filter(
      (s) => s.status !== "absent" && s.status !== "pending_review" && s.status !== "upcoming",
    ).length;
    const rate = total > 0 ? Math.round((attended / total) * 100) : null;
    const weekRecs = weekRecordingsQuery.data?.data?.length ?? 0;
    return [
      {
        id: "present-now",
        label: t("Your students present today", "طلابك الموجودون اليوم"),
        value: presentNow,
        caption: t(`of ${studentsToday.length}`, `من ${studentsToday.length}`),
        tone: "success",
      },
      {
        id: "late-today",
        label: t("Late today", "المتأخرون اليوم"),
        value: lateToday,
        caption: t("After grace", "بعد السماح"),
        tone: "warning",
      },
      {
        id: "attendance-month",
        label: t("Your attendance this month", "حضورك هذا الشهر"),
        value: rate === null ? "—" : `${rate}%`,
        caption: t("Minimum 80%", "الحد الأدنى ٨٠٪"),
        tone: rate === null ? "muted" : rate >= 80 ? "success" : "danger",
      },
      {
        id: "recordings-week",
        label: t("This week's recordings", "تسجيلات هذا الأسبوع"),
        value: weekRecs,
        caption: t("Uploaded to Drive", "اترفعت على Drive"),
        tone: "muted",
      },
    ];
  }, [todayAttendanceQuery.data, monthAttendanceQuery.data, weekRecordingsQuery.data, ownMembershipId, t]);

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
          `You have ${todaySessions.length} session(s) today.`,
          `لديك ${todaySessions.length} جلسة اليوم.`,
        )}
      />

      {nextSession ? (
        <NextSessionBanner
          eyebrow={t("Your next session", "جلستك الجاية")}
          title={nextSession.title}
          meta={nextSession.meta}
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
      ) : (
        <NextSessionBanner
          eyebrow={t("No sessions left today", "لا توجد جلسات أخرى اليوم")}
          title={t("Enjoy your free time", "استمتع بوقتك")}
          meta={t("Check tomorrow's schedule", "بص على جدول بكرة")}
          actions={
            <Btn
              type="main"
              label={t("My sessions", "جلساتي")}
              LinkTo="/mentor/sessions"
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
        <SectionCard title={t("Today's sessions", "جلسات اليوم")}>
          {todaySessions.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-sub">
              {t("No sessions scheduled for today.", "لا توجد جلسات مجدولة اليوم.")}
            </p>
          ) : (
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
          )}
        </SectionCard>

        <SectionCard
          title={t("Students needing follow-up", "طلاب محتاجين متابعة")}
          actionLabel={t("View all", "عرض الكل")}
          actionTo="/mentor/student-attendance"
        >
          {followUps.length === 0 ? (
            <p className="py-8 text-center text-sm text-text-sub">
              {t("Everyone is on track today 🎉", "الجميع ملتزم اليوم 🎉")}
            </p>
          ) : (
            <ul className="divide-y divide-[#f1f5f9] dark:divide-white/5">
              {followUps.map((f) => {
                const badge = FOLLOW_UP_BADGE[f.status];
                return (
                  <li key={f.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-8 w-8 rounded-full text-xs font-semibold text-white flex items-center justify-center shrink-0"
                        style={{ backgroundColor: avatarColorOf(f.id) }}
                      >
                        {f.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-text-ink truncate">{f.name}</p>
                        <p className="text-xs text-text-sub">{f.reason}</p>
                      </div>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium shrink-0 ${badge.className}`}>
                      • {t(badge.label[0], badge.label[1])}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
