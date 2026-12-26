import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import NewScheduleModal, {
  type ScheduleFormInitial,
} from "@/components/dashboard/admin/schedules/NewScheduleModal";
import NewExceptionModal, {
  type NewExceptionPayload,
} from "@/components/dashboard/admin/schedules/NewExceptionModal";
import SchedulesManageList from "@/components/dashboard/admin/schedules/SchedulesManageList";
import ExceptionsCard from "@/components/dashboard/admin/schedules/ExceptionsCard";
import WeeklyScheduleGrid from "@/components/dashboard/schedules/WeeklyScheduleGrid";
import { useMembersQuery, useScheduledSessionsQuery, useSchedulesQuery, useScheduleExceptionsQuery, useTeamsQuery } from "@/hooks/queries/useOrgQueries";
import { schedulesService, scheduleExceptionsService } from "@/services/scheduling.service";
import { getSavedOrgId } from "@/lib/auth";
import { isoDay, mapSessionToGridEvent, weekDates, weekDayLabels } from "@/lib/scheduleMapping";
import type { ApiSchedule } from "@/types/api";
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
  const [editingSchedule, setEditingSchedule] = useState<ApiSchedule | null>(null);
  const [exceptionModalOpen, setExceptionModalOpen] = useState(false);

  // Current Saturday-first week with real dated sessions
  const dates = useMemo(() => weekDates(0), []);
  const days = useMemo(() => weekDayLabels(dates, language), [dates, language]);
  const sessionsQuery = useScheduledSessionsQuery({
    from: isoDay(dates[0]),
    to: isoDay(dates[6]),
  });
  const membersQuery = useMembersQuery();
  const teamsQuery = useTeamsQuery();
  const schedulesQuery = useSchedulesQuery();

  // Exceptions window: a month back (context) and three months ahead (planning).
  const exceptionsRange = useMemo(() => {
    const from = new Date();
    from.setDate(from.getDate() - 30);
    const to = new Date();
    to.setDate(to.getDate() + 90);
    return { from: isoDay(from), to: isoDay(to) };
  }, []);
  const exceptionsQuery = useScheduleExceptionsQuery(exceptionsRange);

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
      toast.success(t("Schedule created", "تم إنشاء الجدول"));
      queryClient.invalidateQueries({ queryKey: ["scheduled-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      setModalOpen(false);
    },
    onError: () => toast.error(t("Couldn't create the schedule.", "تعذّر إنشاء الجدول.")),
  });

  const handleCreateSchedule = (payload: NewSchedulePayload) => {
    createMutation.mutate(payload);
  };

  /* ---------- edit / delete schedules ---------- */

  const editingInitial = useMemo<ScheduleFormInitial | null>(() => {
    const s = editingSchedule;
    if (!s) return null;
    const membership = s.membership as { id?: string } | null | undefined;
    const team = s.team as { id?: string } | null | undefined;
    return {
      kind: s.kind === "one_off" ? "one_off" : "weekly",
      targetType: membership ? "member" : "team",
      targetId: membership?.id ?? team?.id ?? "",
      title: s.name ?? "",
      startDate: (s.starts_on ?? "").slice(0, 10),
      endDate: (s.ends_on ?? "").slice(0, 10),
      startTime: s.start_time ?? "18:00",
      endTime: s.end_time ?? "22:00",
      graceMinutes: s.grace_minutes ?? 10,
      breakMinutes: (s.break_minutes as number | undefined) ?? 0,
      minAttendance:
        s.min_attendance_minutes != null ? String(s.min_attendance_minutes) : "",
      timezone: s.timezone ?? "",
      days: s.days ?? [],
    };
  }, [editingSchedule]);

  const invalidateSchedules = () => {
    queryClient.invalidateQueries({ queryKey: ["scheduled-sessions"] });
    queryClient.invalidateQueries({ queryKey: ["schedules"] });
  };

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: NewSchedulePayload & { reason?: string };
    }) => {
      const orgId = getSavedOrgId()!;
      await schedulesService.update(orgId, id, {
        name: payload.title,
        days: payload.kind === "weekly" ? payload.days : undefined,
        starts_on: payload.startDate,
        ends_on: payload.endDate ? payload.endDate : null,
        start_time: payload.startTime,
        end_time: payload.endTime,
        timezone: payload.timezone || null,
        grace_minutes: payload.graceMinutes,
        break_minutes: payload.breakMinutes,
        min_attendance_minutes: payload.minAttendanceMinutes,
        reason: payload.reason ?? null,
      });
    },
    onSuccess: () => {
      toast.success(t("Schedule updated", "تم تحديث الجدول"));
      invalidateSchedules();
      setEditingSchedule(null);
    },
    onError: () => toast.error(t("Couldn't update the schedule.", "تعذّر تحديث الجدول.")),
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: (id: string) => schedulesService.remove(getSavedOrgId()!, id),
    onSuccess: () => {
      toast.success(
        t("Schedule ended — future sessions removed.", "انتهى الجدول — حُذفت الجلسات القادمة."),
      );
      invalidateSchedules();
    },
    onError: () => toast.error(t("Couldn't end the schedule.", "تعذّر إنهاء الجدول.")),
  });

  /* ---------- exceptions ---------- */

  const invalidateExceptions = () => {
    queryClient.invalidateQueries({ queryKey: ["schedule-exceptions"] });
    queryClient.invalidateQueries({ queryKey: ["scheduled-sessions"] });
  };

  const createExceptionMutation = useMutation({
    mutationFn: (payload: NewExceptionPayload) =>
      scheduleExceptionsService.create(getSavedOrgId()!, {
        kind: payload.kind,
        membership_id: payload.membershipId,
        starts_on: payload.startsOn,
        ends_on: payload.endsOn,
        reason: payload.reason || null,
      }),
    onSuccess: () => {
      toast.success(t("Exception added", "تمت إضافة الاستثناء"));
      invalidateExceptions();
      setExceptionModalOpen(false);
    },
    onError: () => toast.error(t("Couldn't add the exception.", "تعذّر إضافة الاستثناء.")),
  });

  const deleteExceptionMutation = useMutation({
    mutationFn: (id: string) => scheduleExceptionsService.remove(getSavedOrgId()!, id),
    onSuccess: () => {
      toast.success(t("Exception removed", "تم حذف الاستثناء"));
      invalidateExceptions();
    },
    onError: () => toast.error(t("Couldn't remove the exception.", "تعذّر حذف الاستثناء.")),
  });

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

      <SchedulesManageList
        schedules={schedulesQuery.data?.data ?? []}
        busyId={
          deleteScheduleMutation.isPending ? deleteScheduleMutation.variables : null
        }
        onEdit={setEditingSchedule}
        onDelete={(s) => deleteScheduleMutation.mutate(s.id)}
      />

      <ExceptionsCard
        exceptions={exceptionsQuery.data?.data ?? []}
        busyId={
          deleteExceptionMutation.isPending ? deleteExceptionMutation.variables : null
        }
        onAdd={() => setExceptionModalOpen(true)}
        onDelete={(ex) => deleteExceptionMutation.mutate(ex.id)}
      />

      <NewScheduleModal
        open={modalOpen}
        submitting={createMutation.isPending}
        memberOptions={memberOptions}
        teamOptions={teamOptions}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreateSchedule}
      />

      <NewScheduleModal
        open={editingSchedule !== null}
        mode="edit"
        initial={editingInitial}
        submitting={updateMutation.isPending}
        memberOptions={memberOptions}
        teamOptions={teamOptions}
        onClose={() => setEditingSchedule(null)}
        onCreate={(payload) =>
          editingSchedule &&
          updateMutation.mutate({ id: editingSchedule.id, payload })
        }
      />

      <NewExceptionModal
        open={exceptionModalOpen}
        submitting={createExceptionMutation.isPending}
        memberOptions={memberOptions}
        onClose={() => setExceptionModalOpen(false)}
        onCreate={(payload) => createExceptionMutation.mutate(payload)}
      />
    </section>
  );
}