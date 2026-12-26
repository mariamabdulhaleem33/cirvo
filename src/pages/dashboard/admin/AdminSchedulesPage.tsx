import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import NewScheduleModal from "@/components/dashboard/admin/schedules/NewScheduleModal";
import WeeklyScheduleGrid from "@/components/dashboard/schedules/WeeklyScheduleGrid";
import { useMembersQuery, useScheduledSessionsQuery, useTeamsQuery } from "@/hooks/queries/useOrgQueries";
import { schedulesService } from "@/services/scheduling.service";
import { getSavedOrgId } from "@/lib/auth";
import { isoDay, mapSessionToGridEvent, weekDates, weekDayLabels } from "@/lib/scheduleMapping";
import type {
  NewSchedulePayload,
  ScheduleAudience,
  ScheduleEvent,
} from "@/types/dashboard/schedules";
import { useSettings } from "@/context/SettingsContext";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

const AUDIENCE_TABS: { key: ScheduleAudience; label: string }[] = [
  { key: "everyone", label: "Everyone" },
  { key: "mentors", label: "Mentors" },
  { key: "students", label: "Students" },
];

export default function AdminSchedulesPage() {
  const { t } = useSettings();
  const { language } = useSettings();
  const queryClient = useQueryClient();
  const [audience, setAudience] = useState<ScheduleAudience>("everyone");
  const [modalOpen, setModalOpen] = useState(false);

  // Current Saturday-first week with real dated sessions
  const dates = useMemo(() => weekDates(0), []);
  const days = useMemo(() => weekDayLabels(dates, language), [dates, language]);
  const sessionsQuery = useScheduledSessionsQuery({
    from: isoDay(dates[0]),
    to: isoDay(dates[6]),
  });
  const membersQuery = useMembersQuery();
  const teamsQuery = useTeamsQuery();

  const memberOptions = useMemo(
    () =>
      (membersQuery.data?.data ?? []).map((m) => ({
        id: m.id,
        label: `${m.user?.name ?? m.name ?? "—"} (${
          m.role === "mentor" ? t("mentor", "منتور") : m.role === "admin" ? t("admin", "أدمن") : t("student", "طالب")
        })`,
      })),
    [membersQuery.data, t],
  );
  const teamOptions = useMemo(
    () => (teamsQuery.data?.data ?? []).map((team) => ({ id: team.id, label: team.name })),
    [teamsQuery.data],
  );

  const events = useMemo<ScheduleEvent[]>(
    () =>
      (sessionsQuery.data?.data ?? [])
        .map((s) => mapSessionToGridEvent(s, dates, language))
        .filter((e): e is ScheduleEvent => e !== null),
    [sessionsQuery.data, dates, language],
  );

  const visibleEvents = useMemo(() => {
    if (audience === "everyone") return events;
    return events.filter(
      (ev) => ev.audience === audience || ev.audience === "all"
    );
  }, [events, audience]);

  const createMutation = useMutation({
    mutationFn: async (payload: NewSchedulePayload) => {
      const orgId = getSavedOrgId()!;
      await schedulesService.create(orgId, {
        kind: payload.kind,
        ...(payload.target.type === "member"
          ? { membership_id: payload.target.id }
          : { team_id: payload.target.id }),
        name: payload.title,
        days: payload.kind === "weekly" ? payload.days : undefined,
        starts_on: payload.startDate,
        ends_on: payload.kind === "weekly" && payload.endDate ? payload.endDate : null,
        start_time: payload.startTime,
        end_time: payload.endTime,
        timezone: payload.timezone || null,
        grace_minutes: payload.graceMinutes,
        break_minutes: payload.breakMinutes,
        min_attendance_minutes: payload.minAttendanceMinutes,
      });
    },
    onSuccess: () => {
      toast.success(t("Schedule created", "اتعمل الجدول"));
      queryClient.invalidateQueries({ queryKey: ["scheduled-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      setModalOpen(false);
    },
    onError: () => toast.error(t("Couldn't create the schedule.", "تعذّر إنشاء الجدول.")),
  });

  const handleCreateSchedule = (payload: NewSchedulePayload) => {
    createMutation.mutate(payload);
  };

  if (sessionsQuery.isLoading) {
    return <TablePageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
          {t("Schedules", "الجداول")}        </h1>
        <p className="text-sm text-text-sub">
          {t("Recurring weekly sessions in Africa/Cairo. Changes apply forward; past reports keep their original policy.", "جلسات أسبوعية متكررة بتوقيت القاهرة. التغييرات تسري للأمام؛ والتقارير السابقة تحتفظ بسياستها الأصلية.")}
        </p>
      </div>

      {/* Tabs + CTA */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex w-full sm:w-auto rounded-xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-1 gap-1">
          {AUDIENCE_TABS.map((tab) => {
            const active = audience === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setAudience(tab.key)}
                className={`flex-1 sm:flex-none h-8 px-4 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#eef0ff] dark:bg-[#4f46e5]/20 text-[#4f46e5] dark:text-[#8b9aff] border border-[#c7d2fe]"
                    : "text-text-sub hover:text-text-ink"
                }`}
              >
                {tab.key === "everyone"
                  ? t("Everyone", "الجميع")
                  : tab.key === "mentors"
                    ? t("Mentors", "المنتورز")
                    : t("Students", "الطلاب")}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex w-full sm:w-auto justify-center items-center gap-2 h-10 px-5 rounded-xl bg-button-gradient text-sm font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer"
        >
          <Plus className="w-4 h-4" />{t("New schedule", "جدول جديد")}</button>
      </div>

      <div className="min-w-0 overflow-x-auto">
        <div className="min-w-[720px]">
          <WeeklyScheduleGrid events={visibleEvents} days={days} />
        </div>
      </div>

      <NewScheduleModal
        open={modalOpen}
        submitting={createMutation.isPending}
        memberOptions={memberOptions}
        teamOptions={teamOptions}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreateSchedule}
      />
    </section>
  );
}