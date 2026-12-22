import AuditLogTimeline from "@/components/dashboard/admin/auditLog/AuditLogTimeline";
import { INITIAL_AUDIT_LOGS } from "@/constants/dashboard/admin/auditLogData";

export default function AdminAuditLogPage() {
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
          Audit log
        </h1>
        <p className="text-sm text-text-sub">
          Append-only. Shows who changed what, when, and why.
        </p>
      </div>

      <AuditLogTimeline entries={INITIAL_AUDIT_LOGS} />
    </section>
  );
}