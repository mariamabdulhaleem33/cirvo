import type { RecordingItem } from "@/types/dashboard/recordings";
import { useSettings } from "@/context/SettingsContext";

export default function RecordingUploadBadge({
  item,
}: {
  item: RecordingItem;
}) {
  const { t } = useSettings();

  if (item.status === "recording") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef2f2] px-2.5 py-1 text-xs font-medium text-[#dc2626]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444] animate-pulse" />
        {t("Recording", "جارٍ التسجيل")}
      </span>
    );
  }

  if (item.status === "uploaded") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] px-2.5 py-1 text-xs font-medium text-[#059669]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
        Uploaded
      </span>
    );
  }

  if (item.status === "queued") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] px-2.5 py-1 text-xs font-medium text-[#2563eb]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />{t("Queued", "في الانتظار")}</span>
    );
  }

  if (item.status === "failed") {
    return (
      <div className="space-y-1">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef2f2] px-2.5 py-1 text-xs font-medium text-[#dc2626]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />{t("Failed", "فشل")}</span>
        {item.statusNote && (
          <p className="text-[11px] text-[#dc2626] max-w-60 leading-snug">
            {item.statusNote}
          </p>
        )}
      </div>
    );
  }

  const isRetrying = item.status === "retrying";

  return (
    <div className="space-y-1.5 w-44">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
          isRetrying
            ? "bg-[#fff7ed] text-[#ea580c]"
            : "bg-[#eff6ff] text-[#2563eb]"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isRetrying ? "bg-[#f97316]" : "bg-[#2563eb]"
          }`}
        />
        {isRetrying ? "Retrying" : "Uploading"}
      </span>

      <div className="h-1.5 w-full rounded-full bg-[#e2e8f0] dark:bg-white/10 overflow-hidden">
        <div
          style={{ width: `${item.progress ?? 30}%` }}
          className={`h-full rounded-full ${
            isRetrying ? "bg-[#2563eb]" : "bg-[#0ea5e9]"
          }`}
        />
      </div>

      <p className="text-[11px] text-text-sub">
        {item.statusNote ?? `${item.progress ?? 0}%`}
      </p>
    </div>
  );
}