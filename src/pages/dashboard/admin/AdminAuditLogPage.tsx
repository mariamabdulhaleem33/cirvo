import AuditLogTimeline from "@/components/dashboard/admin/auditLog/AuditLogTimeline";
import { INITIAL_AUDIT_LOGS } from "@/constants/dashboard/admin/auditLogData";
import { useSettings } from "@/context/SettingsContext";

export default function AdminAuditLogPage() {
  const { t } = useSettings();
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
          {t("Audit log", "سجل المراجعة")}
        </h1>
        <p className="text-sm text-text-sub">
          {t("Append-only. Shows who changed what, when, and why.", "إضافة فقط. يعرض مين غير إيه، إمتى، وليه.")}
        </p>
      </div>

      <AuditLogTimeline entries={INITIAL_AUDIT_LOGS} />
    </section>
  );
}