import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ScheduleException } from "@/services/scheduling.service";
import { useSettings } from "@/context/SettingsContext";

interface ExceptionsCardProps {
  exceptions: ScheduleException[];
  busyId?: string | null;
  onAdd: () => void;
  onDelete: (exception: ScheduleException) => void;
}

function fmtDate(iso: string | null | undefined, language: "en" | "ar"): string {
  if (!iso) return "—";
  return new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString(
    language === "ar" ? "ar-EG" : "en-US",
    { day: "numeric", month: "short", year: "numeric" },
  );
}

export default function ExceptionsCard({
  exceptions,
  busyId,
  onAdd,
  onDelete,
}: ExceptionsCardProps) {
  const { t, language } = useSettings();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const kindLabel = (kind: string): string =>
    kind === "holiday"
      ? t("Holiday", "إجازة")
      : kind === "leave"
        ? t("Leave", "إجازة شخصية")
        : kind === "absence"
          ? t("Approved absence", "غياب بعذر")
          : kind;

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-text-ink">
            {t("Exceptions — holidays & leave", "الاستثناءات — الإجازات والأعذار")}
          </h2>
          <p className="text-xs text-text-sub">
            {t(
              "Sessions falling on these days are marked “Excused”.",
              "الجلسات الواقعة في هذه الأيام تُحسب «بعذر».",
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-white/5 text-xs font-semibold text-text-ink hover:bg-[#f8fafc] dark:hover:bg-white/10 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          {t("Add exception", "إضافة استثناء")}
        </button>
      </div>

      {exceptions.length === 0 ? (
        <p className="py-6 text-center text-xs text-text-sub">
          {t("No exceptions in this period.", "لا توجد استثناءات في هذه الفترة.")}
        </p>
      ) : (
        <ul className="divide-y divide-[#eef2f7] dark:divide-white/5">
          {exceptions.map((ex) => {
            const memberName =
              ex.membership?.user?.name ?? ex.membership?.name ?? null;
            return (
              <li key={ex.id} className="py-3 flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-sm font-semibold text-text-ink">
                    {kindLabel(ex.kind)}
                    {memberName && (
                      <span className="ms-2 text-xs font-normal text-text-sub">{memberName}</span>
                    )}
                  </p>
                  <p className="text-xs text-text-sub">
                    {fmtDate(ex.starts_on, language)}
                    {ex.ends_on && ex.ends_on !== ex.starts_on
                      ? ` → ${fmtDate(ex.ends_on, language)}`
                      : ""}
                    {ex.reason ? ` · ${ex.reason}` : ""}
                  </p>
                </div>

                {confirmingId === ex.id ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmingId(null);
                        onDelete(ex);
                      }}
                      disabled={busyId === ex.id}
                      className="h-9 px-3.5 rounded-xl bg-[#b91c1c] text-xs font-semibold text-white hover:opacity-90 cursor-pointer disabled:opacity-50"
                    >
                      {t("Confirm removal", "تأكيد الحذف")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingId(null)}
                      className="h-9 px-3 rounded-xl text-xs text-text-sub hover:text-text-ink cursor-pointer"
                    >
                      {t("Keep", "تراجع")}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingId(ex.id)}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-[#fecaca] dark:border-[#dc2626]/30 bg-white dark:bg-white/5 text-xs font-medium text-[#dc2626] dark:text-[#f87171] hover:bg-[#fef2f2] dark:hover:bg-[#dc2626]/10 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t("Remove", "حذف")}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
