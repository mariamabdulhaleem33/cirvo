import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { ApiSchedule } from "@/types/api";
import { useSettings } from "@/context/SettingsContext";

interface SchedulesManageListProps {
  schedules: ApiSchedule[];
  busyId?: string | null;
  onEdit: (schedule: ApiSchedule) => void;
  onDelete: (schedule: ApiSchedule) => void;
}

/** Localized short weekday name; apiDay: 1 = Monday … 7 = Sunday. */
function dayLabel(apiDay: number, language: "en" | "ar"): string {
  // 2023-01-02 was a Monday → day 1 maps to Jan 2, day 7 to Jan 8.
  const d = new Date(Date.UTC(2023, 0, apiDay + 1));
  return d.toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", {
    weekday: "short",
    timeZone: "UTC",
  });
}

function fmtDate(iso: string | null | undefined, language: "en" | "ar"): string {
  if (!iso) return "—";
  return new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString(
    language === "ar" ? "ar-EG" : "en-US",
    { day: "numeric", month: "short", year: "numeric" },
  );
}

export default function SchedulesManageList({
  schedules,
  busyId,
  onEdit,
  onDelete,
}: SchedulesManageListProps) {
  const { t, language } = useSettings();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const targetLabel = (s: ApiSchedule): string => {
    const membership = s.membership as
      | { user?: { name?: string }; name?: string }
      | null
      | undefined;
    const team = s.team as { name?: string } | null | undefined;
    if (membership) return membership.user?.name ?? membership.name ?? "—";
    if (team) return `${team.name ?? "—"} (${t("team", "فريق")})`;
    return "—";
  };

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 sm:p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="text-sm font-bold text-text-ink">{t("Manage schedules", "إدارة الجداول")}</h2>
        <p className="text-xs text-text-sub">
          {t(
            "Editing a schedule regenerates its future sessions; past ones keep their original policy.",
            "تعديل الجدول يعيد توليد جلساته القادمة؛ والجلسات السابقة تحتفظ بسياستها الأصلية.",
          )}
        </p>
      </div>

      {schedules.length === 0 ? (
        <p className="py-6 text-center text-xs text-text-sub">
          {t("No schedules yet — create one above.", "لا توجد جداول بعد — أنشئي واحدًا من الأعلى.")}
        </p>
      ) : (
        <ul className="divide-y divide-[#eef2f7] dark:divide-white/5">
          {schedules.map((s) => {
            const days = [...(s.days ?? [])].sort((a, b) => a - b);
            return (
              <li key={s.id} className="py-3 flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-sm font-semibold text-text-ink truncate">
                    {s.name}
                    <span className="ms-2 text-xs font-normal text-text-sub">{targetLabel(s)}</span>
                  </p>
                  <p className="text-xs text-text-sub">
                    {s.kind === "one_off"
                      ? t("One-off", "لمرة واحدة")
                      : days.map((d) => dayLabel(d, language)).join("، ")}
                    {" · "}
                    <span className="tabular-nums">{s.start_time} – {s.end_time}</span>
                    {" · "}
                    {fmtDate(s.starts_on, language)}
                    {s.ends_on ? ` → ${fmtDate(s.ends_on, language)}` : ` → ${t("no end", "بدون نهاية")}`}
                    {s.grace_minutes != null ? ` · ${t("grace", "سماح")} ${s.grace_minutes}${language === "ar" ? " د" : "m"}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEdit(s)}
                    disabled={busyId === s.id}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-white/5 text-xs font-medium text-text-ink hover:bg-[#f8fafc] dark:hover:bg-white/10 cursor-pointer disabled:opacity-50"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {t("Edit", "تعديل")}
                  </button>

                  {confirmingId === s.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmingId(null);
                          onDelete(s);
                        }}
                        disabled={busyId === s.id}
                        className="h-9 px-3.5 rounded-xl bg-[#b91c1c] text-xs font-semibold text-white hover:opacity-90 cursor-pointer disabled:opacity-50"
                      >
                        {t("Confirm end", "تأكيد الإنهاء")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingId(null)}
                        className="h-9 px-3 rounded-xl text-xs text-text-sub hover:text-text-ink cursor-pointer"
                      >
                        {t("Keep", "تراجع")}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmingId(s.id)}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-[#fecaca] dark:border-[#dc2626]/30 bg-white dark:bg-white/5 text-xs font-medium text-[#dc2626] dark:text-[#f87171] hover:bg-[#fef2f2] dark:hover:bg-[#dc2626]/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {t("End", "إنهاء")}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
