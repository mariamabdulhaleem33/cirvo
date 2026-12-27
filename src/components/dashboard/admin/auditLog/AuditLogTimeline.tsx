import type { AuditLogEntry } from "@/types/dashboard/admin/auditLog";

interface AuditLogTimelineProps {
  entries: AuditLogEntry[];
}

export default function AuditLogTimeline({ entries }: AuditLogTimelineProps) {
  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 sm:p-7">
      <div className="relative ps-7 space-y-6">
        <div className="absolute start-1.25 top-2 bottom-2 w-0.5 bg-linear-to-b from-[#3b82f6] via-[#38bdf8] to-[#99d5cf]" />

        {entries.map((entry) => (
          <div key={entry.id} className="relative space-y-1.5">
            {                    }
            <span className="absolute -start-7 top-1.5 h-3 w-3 rounded-full border-2 border-[#2563eb] bg-white dark:bg-bg-secondary" />

            <p className="text-sm font-semibold text-text-ink leading-snug">
              {entry.message}
            </p>

            <p className="text-xs text-text-sub">{entry.timestamp}</p>

            {entry.reason && (
              <p className="text-xs text-text-sub">{entry.reason}</p>
            )}

            {entry.diff && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <span
                  className={`inline-flex items-center rounded-md bg-[#fef2f2] px-2.5 py-0.5 text-xs font-medium text-[#dc2626] ${
                    entry.diff.strikethroughFrom ? "line-through" : ""
                  }`}
                >
                  {entry.diff.from}
                </span>
                <span className="inline-flex items-center rounded-md bg-[#ecfdf5] px-2.5 py-0.5 text-xs font-medium text-[#059669]">
                  {entry.diff.to}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
