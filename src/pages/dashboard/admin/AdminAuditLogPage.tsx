import { useMemo } from "react";
import AuditLogTimeline from "@/components/dashboard/admin/auditLog/AuditLogTimeline";
import { useSettings } from "@/context/SettingsContext";
import { useAuditLogQuery } from "@/hooks/queries/useOrgQueries";
import type { AuditLogEntry } from "@/types/dashboard/admin/auditLog";

export default function AdminAuditLogPage() {
  const { t, language } = useSettings();
  const auditQuery = useAuditLogQuery();

  const entries = useMemo<AuditLogEntry[]>(() => {
    return (auditQuery.data?.data ?? []).map((e) => {
      const raw = e as Record<string, unknown>;
      const actorName = e.actor?.name ?? "System";
      const action = (e.action ?? "").replace(/[._]/g, " ");
      const target = (raw.target_name as string | undefined) ?? e.target_type ?? "";
      const message = `${actorName} · ${action}${target ? ` · ${target}` : ""}`;
      const before = raw.before as Record<string, unknown> | null | undefined;
      const after = raw.after as Record<string, unknown> | null | undefined;
      const diff =
        before && after
          ? {
              from: JSON.stringify(before),
              to: JSON.stringify(after),
            }
          : undefined;
      return {
        id: String(e.id),
        message,
        timestamp: e.created_at
          ? new Date(e.created_at).toLocaleString(language === "ar" ? "ar-EG" : "en-US", {
              hour: "numeric",
              minute: "2-digit",
              month: "short",
              day: "numeric",
            })
          : "",
        reason: (raw.reason as string | null | undefined) ?? undefined,
        diff,
      };
    });
  }, [auditQuery.data, language]);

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

      {auditQuery.isLoading ? (
        <p className="py-10 text-center text-sm text-text-sub">
          {t("Loading audit log…", "بنحمّل السجل…")}
        </p>
      ) : (
        <AuditLogTimeline entries={entries} />
      )}
    </section>
  );
}
