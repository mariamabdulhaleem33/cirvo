import { useMemo, useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import EmailScheduleModal, { type ReportRecipient } from "@/components/dashboard/admin/reports/EmailScheduleModal";
import PunctualityTrendChart from "@/components/dashboard/admin/reports/PunctualityTrendChart";
import ReportsByMemberTable from "@/components/dashboard/admin/reports/ReportsByMemberTable";
import ReportsHoursChart from "@/components/dashboard/admin/reports/ReportsHoursChart";
import { useAttendanceSummaryQuery, useMembersQuery } from "@/hooks/queries/useOrgQueries";
import { attendanceService } from "@/services/attendance.service";
import { reportsService } from "@/services/officeExtras.service";
import { getSavedOrgId } from "@/lib/auth";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import { monthRange, weekDatesRange } from "@/lib/attendanceMapping";
import type { HoursComparisonPoint, MemberReportRow, PunctualityPoint } from "@/types/dashboard/admin/reports";
import type { ReportPeriod } from "@/types/dashboard/admin/reports";
import { useSettings } from "@/context/SettingsContext";
import { ChartsPageSkeleton } from "@/components/dashboard/skeletons";

const PERIOD_TABS: { key: ReportPeriod; label: string }[] = [
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
];

export default function AdminReportsPage() {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const orgId = getSavedOrgId();
  const [period, setPeriod] = useState<ReportPeriod>("monthly");
  const [emailModalOpen, setEmailModalOpen] = useState(false);

  // Period → date range
  const range = useMemo(() => {
    if (period === "daily") {
      const today = new Date().toISOString().slice(0, 10);
      return { from: today, to: today };
    }
    if (period === "weekly") {
      const r = weekDatesRange(0);
      return { from: r.from, to: r.to };
    }
    const r = monthRange(0);
    return { from: r.from, to: r.to };
  }, [period]);

  const dashboardQuery = useQuery({
    queryKey: ["attendance-dashboard", orgId, range.from, range.to],
    queryFn: () => attendanceService.dashboard(orgId!, { from: range.from, to: range.to }),
    enabled: !!orgId,
  });
  const summaryQuery = useAttendanceSummaryQuery({
    from: range.from,
    to: range.to,
    period: period === "daily" ? "day" : period === "weekly" ? "week" : "month",
  });
  const membersQuery = useMembersQuery();

  const currentData = useMemo(() => {
    // Charts from the dashboard day buckets
    const dashData = (dashboardQuery.data?.data ?? {}) as {
      days?: {
        date?: string;
        scheduled_seconds?: number;
        connected_seconds?: number;
        punctuality_rate?: number;
      }[];
    };
    const days = dashData.days ?? [];
    const dayLabel = (iso?: string) =>
      iso
        ? new Date(`${iso}T00:00:00`).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", {
            weekday: "short",
          })
        : "—";
    const hoursData: HoursComparisonPoint[] = days.map((d) => ({
      label: dayLabel(d.date),
      scheduled: Math.round(((d.scheduled_seconds ?? 0) / 3600) * 10) / 10,
      connected: Math.round(((d.connected_seconds ?? 0) / 3600) * 10) / 10,
    }));
    const punctualityTrend: PunctualityPoint[] = days.map((d) => ({
      label: dayLabel(d.date),
      value: Math.round((d.punctuality_rate ?? 0) * 100),
    }));

    // Per-member totals come straight from the summary endpoint (authoritative).
    const teamByMembership = new Map<string, string>();
    for (const m of membersQuery.data?.data ?? []) {
      teamByMembership.set(
        m.id,
        (m.teams as { name?: string }[] | undefined)?.[0]?.name ?? "—",
      );
    }

    const members: MemberReportRow[] = (summaryQuery.data?.data ?? []).map((row) => {
      const mid = row.membership?.id ?? "";
      const name = row.membership?.name ?? "—";
      const punctuality =
        row.punctuality_rate != null ? Math.round(row.punctuality_rate * 100) : null;
      const avgLateMin =
        row.avg_counted_late_seconds != null
          ? Math.round(row.avg_counted_late_seconds / 60)
          : null;
      return {
        id: mid,
        name,
        initials: initialsOf(name),
        avatarBg: avatarColorOf(mid || name),
        track: teamByMembership.get(mid) ?? "—",
        role: row.membership?.role === "mentor" ? "Mentor" : "Student",
        sessionsLabel: `${row.attended ?? 0} / ${row.expected ?? 0}`,
        punctuality,
        avgLateness:
          avgLateMin == null
            ? "—"
            : language === "ar"
              ? `${avgLateMin} د`
              : `${avgLateMin} min`,
        connectedLabel: `${Math.round((row.connected_seconds ?? 0) / 3600)}h / ${Math.round((row.scheduled_seconds ?? 0) / 3600)}h`,
        leftEarly: row.early_departures ?? 0,
      };
    });

    return { hoursData, punctualityTrend, members };
  }, [dashboardQuery.data, summaryQuery.data, membersQuery.data, language]);

  const recipientsQuery = useQuery({
    queryKey: ["report-recipients", orgId],
    queryFn: () => reportsService.listRecipients(orgId!),
    enabled: !!orgId,
  });

  const scheduleEmailMutation = useMutation({
    mutationFn: async (payload: { frequency: "daily" | "weekly"; recipients: string }) => {
      const emails = payload.recipients
        .split(/[\n,;]+/)
        .map((e) => e.trim())
        .filter((e) => e.includes("@"));
      await Promise.all(
        emails.map((email) =>
          reportsService.addRecipient(orgId!, {
            email,
            daily_summary: payload.frequency === "daily",
            weekly_summary: payload.frequency === "weekly",
          }),
        ),
      );
    },
    onSuccess: () => {
      toast.success(t("Report recipients saved", "تم حفظ مستلمي التقارير"));
      queryClient.invalidateQueries({ queryKey: ["report-recipients"] });
    },
    onError: () => toast.error(t("Couldn't save the recipients.", "تعذّر حفظ المستلمين.")),
  });

  const removeRecipientMutation = useMutation({
    mutationFn: (id: string) => reportsService.removeRecipient(orgId!, id),
    onSuccess: () => {
      toast.success(t("Recipient removed", "تم حذف المستلم"));
      queryClient.invalidateQueries({ queryKey: ["report-recipients"] });
    },
    onError: () => toast.error(t("Couldn't remove the recipient.", "تعذّر حذف المستلم.")),
  });

  const handleScheduleEmail = (payload: {
    frequency: "daily" | "weekly";
    recipients: string;
  }) => {
    scheduleEmailMutation.mutate(payload);
  };

  if (dashboardQuery.isLoading) {
    return <ChartsPageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
          {t("Reports", "التقارير")}        </h1>
        <p className="text-sm text-text-sub">
          {t("Scheduled vs attended, punctuality and connected time.", "المجدول مقابل الحضور الفعلي، الالتزام بالمواعيد ووقت الاتصال.")}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex w-full sm:w-auto rounded-xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-1 gap-1">
          {PERIOD_TABS.map((tab) => {
            const active = period === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setPeriod(tab.key)}
                className={`flex-1 sm:flex-none h-8 px-4 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#eef0ff] dark:bg-[#4f46e5]/20 text-[#4f46e5] dark:text-[#8b9aff] border border-[#c7d2fe]"
                    : "text-text-sub hover:text-text-ink"
                }`}
              >
                {tab.key === "daily"
                  ? t("Daily", "يومي")
                  : tab.key === "weekly"
                    ? t("Weekly", "أسبوعي")
                    : t("Monthly", "شهري")}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setEmailModalOpen(true)}
          className="w-full sm:w-auto h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 transition-opacity cursor-pointer"
        >{t("Email schedule", "جدولة البريد")}</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 *:min-w-0">
        <ReportsHoursChart data={currentData.hoursData} />
        <PunctualityTrendChart data={currentData.punctualityTrend} />
      </div>

      <div className="min-w-0 overflow-x-auto">
        <ReportsByMemberTable rows={currentData.members} />
  
        <EmailScheduleModal
          open={emailModalOpen}
          recipients={(recipientsQuery.data?.data ?? []) as ReportRecipient[]}
          submitting={scheduleEmailMutation.isPending}
          removingId={removeRecipientMutation.isPending ? removeRecipientMutation.variables : null}
          onClose={() => setEmailModalOpen(false)}
          onSchedule={handleScheduleEmail}
          onRemove={(id) => removeRecipientMutation.mutate(id)}
        />
      </div>
    </section>
  );
}