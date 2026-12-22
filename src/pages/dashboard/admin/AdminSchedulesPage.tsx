import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import NewScheduleModal from "@/components/dashboard/admin/schedules/NewScheduleModal";
import WeeklyScheduleGrid from "@/components/dashboard/schedules/WeeklyScheduleGrid";
import { INITIAL_ADMIN_SCHEDULES } from "@/constants/dashboard/schedulesData";
import type {
  NewSchedulePayload,
  ScheduleAudience,
  ScheduleEvent,
} from "@/types/dashboard/schedules";
import { useSettings } from "@/context/SettingsContext";

const AUDIENCE_TABS: { key: ScheduleAudience; label: string }[] = [
  { key: "everyone", label: "Everyone" },
  { key: "mentors", label: "Mentors" },
  { key: "students", label: "Students" },
];

export default function AdminSchedulesPage() {
  const { t } = useSettings();
  const [events, setEvents] = useState<ScheduleEvent[]>(INITIAL_ADMIN_SCHEDULES);
  const [audience, setAudience] = useState<ScheduleAudience>("everyone");
  const [modalOpen, setModalOpen] = useState(false);

  const visibleEvents = useMemo(() => {
    if (audience === "everyone") return events;
    return events.filter(
      (ev) => ev.audience === audience || ev.audience === "all"
    );
  }, [events, audience]);

  const handleCreateSchedule = (payload: NewSchedulePayload) => {
    const [startH, startM] = payload.startTime.split(":").map(Number);
    const [endH, endM] = payload.endTime.split(":").map(Number);
    const startHour = startH + startM / 60;
    const durationHours = Math.max(1, endH + endM / 60 - startHour);

    const newEvents: ScheduleEvent[] = payload.days.map((dayIndex, idx) => ({
      id: `sc-${Date.now()}-${idx}`,
      title: payload.title,
      dayIndex,
      startHour,
      durationHours,
      timeLabel: `${payload.startTime} – ${payload.endTime}`,
      graceLabel: `${payload.graceMinutes} min grace`,
      variant: "blue",
      audience: "students",
    }));

    setEvents((prev) => [...prev, ...newEvents]);
  };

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
          <WeeklyScheduleGrid events={visibleEvents} />
        </div>
      </div>

      <NewScheduleModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreateSchedule}
      />
    </section>
  );
}