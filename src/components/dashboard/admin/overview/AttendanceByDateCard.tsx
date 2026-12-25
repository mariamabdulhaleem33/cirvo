import { Calendar, Phone } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import type {
  AttendanceContactRow,
  DatePreset,
} from "@/types/dashboard/admin/adminOverview";

interface AttendanceByDateCardProps {
  datePreset: DatePreset;
  onChangeDatePreset: (preset: DatePreset) => void;
  customDate: string;
  onChangeCustomDate: (value: string) => void;
  rows: AttendanceContactRow[];
}

export default function AttendanceByDateCard({
  datePreset,
  onChangeDatePreset,
  customDate,
  onChangeCustomDate,
  rows,
}: AttendanceByDateCardProps) {
  const { t } = useSettings();
  const lateRows = rows.filter((r) => r.bucket === "late");
  const absentRows = rows.filter((r) => r.bucket === "absent");

  const headingDate =
    datePreset === "custom" && customDate
      ? customDate
      : datePreset === "yesterday"
        ? t("Yesterday", "أمس")
        : t("Today", "اليوم");

  return (
    <section className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-text-ink">
            {t("Attendance by date", "الحضور حسب التاريخ")}
          </h2>
          <p className="text-xs text-text-sub">{headingDate}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#f1f5f9] dark:bg-white/5 p-1">
            {(["today", "yesterday"] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChangeDatePreset(preset)}
                className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  datePreset === preset
                    ? "bg-[#e0e7ff] text-[#3730a3] dark:bg-indigo-500/20 dark:text-indigo-200"
                    : "text-text-sub hover:text-text-ink"
                }`}
              >
                {t(
                  preset === "today" ? "Today" : "Yesterday",
                  preset === "today" ? "اليوم" : "أمس"
                )}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 rounded-xl border border-[#0284c7] px-3 py-1.5 text-xs font-medium text-[#0284c7] dark:text-sky-400 cursor-pointer">
            <Calendar className="w-3.5 h-3.5" />
            <span>{t("Pick a date", "اختار تاريخ")}</span>
            <input
              type="date"
              dir="ltr"
              value={customDate}
              onChange={(e) => {
                onChangeCustomDate(e.target.value);
                onChangeDatePreset("custom");
              }}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { title: t("Late", "متأخر"), items: lateRows },
          { title: t("Absent", "غائب"), items: absentRows },
        ].map((group) => (
          <div
            key={group.title}
            className="rounded-xl border border-[#e8ecf5] dark:border-white/10 overflow-hidden"
          >
            <div className="px-4 py-2.5 bg-[#f8fafc] dark:bg-white/5 flex items-center justify-between text-xs">
              <span className="font-semibold text-text-ink">{group.title}</span>
              <span className="text-text-sub">{t("Mobile", "الموبايل")}</span>
            </div>

            <div className="divide-y divide-[#f1f5f9] dark:divide-white/5">
              {group.items.length === 0 ? (
                <p className="px-4 py-4 text-xs text-text-sub">
                  {t(
                    "No records for this selection.",
                    "لا توجد سجلات لهذا الاختيار."
                  )}
                </p>
              ) : (
                group.items.map((row) => (
                  <div
                    key={row.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        style={{
                          backgroundColor: row.avatarBg,
                          color: row.avatarColor,
                        }}
                        className="w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
                      >
                        {row.initials}
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-text-ink truncate">
                        {row.name}
                      </span>
                    </div>

                    {row.phone ? (
                      <a
                        href={`tel:${row.phone}`}
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563eb] dark:text-[#8b9aff] hover:underline shrink-0"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {row.phone}
                      </a>
                    ) : (
                      <span className="text-xs text-text-sub shrink-0">—</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}