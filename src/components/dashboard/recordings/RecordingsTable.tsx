import { Trash2, Video } from "lucide-react";
import RecordingUploadBadge from "@/components/dashboard/recordings/RecordingUploadBadge";
import type { RecordingItem } from "@/types/dashboard/recordings";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/useSettings";

interface RecordingsTableProps {
  items: RecordingItem[];

  busyId: string | null;
  onRetryUpload: (id: string) => void;
  onOpenInDrive: (item: RecordingItem) => void;
  onStop: (id: string) => void;
  onTranscript: (item: RecordingItem) => void;
  onDelete: (item: RecordingItem) => void;
}

export default function RecordingsTable({
  items,
  busyId,
  onRetryUpload,
  onOpenInDrive,
  onStop,
  onTranscript,
  onDelete,
}: RecordingsTableProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-3 sm:p-4">
      <div className="overflow-x-auto">
        <table className="w-full min-w-195 border-collapse text-start">
          <thead>
            <tr className="bg-[#f8fafc] dark:bg-white/5 text-xs font-medium text-text-sub">
              <th className="py-3 px-4 rounded-s-xl">{t("Session", "الجلسة")}</th>
              <th className="py-3 px-3">{t("Host", "المضيف")}</th>
              <th className="py-3 px-3">{t("Duration", "المدة")}</th>
              <th className="py-3 px-3">{t("Size", "الحجم")}</th>
              <th className="py-3 px-3">{t("Upload", "الرفع")}</th>
              <th className="py-3 px-4 rounded-e-xl text-end" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f7] dark:divide-white/5">
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-text-sub">
                  {t(
                    "No recordings yet. A host starts one from the host controls in the office.",
                    "لا توجد تسجيلات بعد. يبدأها المضيف من أدوات المضيف داخل المكتب.",
                  )}
                </td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-[#fafcff] dark:hover:bg-white/5">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-[#eff6ff] text-[#2563eb] flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-text-ink">
                        {item.sessionTitle}
                      </p>
                      <p className="text-[11px] text-text-sub">
                        {item.dateLabel}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="py-3.5 px-3 text-xs text-text-ink whitespace-nowrap">
                  {item.host}
                </td>
                <td className="py-3.5 px-3 text-xs text-text-sub tabular-nums whitespace-nowrap">
                  {item.duration}
                </td>
                <td className="py-3.5 px-3 text-xs text-text-sub tabular-nums whitespace-nowrap">
                  {item.size}
                </td>
                <td className="py-3.5 px-3">
                  <RecordingUploadBadge item={item} />
                  {item.transcript === "working" && (
                    <p className="mt-1 text-[11px] text-text-sub">
                      {t("Transcribing…", "جارٍ تحويل الكلام إلى نص…")}
                    </p>
                  )}
                  {item.transcript === "failed" && (
                    <p className="mt-1 max-w-60 text-[11px] leading-snug text-text-sub">
                      {t("No transcript", "لا يوجد نص مكتوب")}: {item.transcriptNote}
                    </p>
                  )}
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                    {item.canStop && (
                      <Btn
                        type="main"
                        label={t("Stop recording", "إيقاف التسجيل")}
                        isLoading={busyId === item.id}
                        onClick={() => onStop(item.id)}
                        width="w-auto px-4"
                      />
                    )}
                    {item.transcript === "ready" && (
                      <Btn
                        type="secondary"
                        LinkLabel={t("Transcript", "النص المكتوب")}
                        onClick={() => onTranscript(item)}
                        width="w-auto px-4"
                      />
                    )}
                    {item.driveUrl && (
                      <Btn
                        type="secondary"
                        LinkLabel={t("Open in Drive", "فتح في Drive")}
                        onClick={() => onOpenInDrive(item)}
                        width="w-auto px-4"
                      />
                    )}
                    {item.canRetry && (
                      <Btn
                        type="main"
                        label={t("Retry upload", "إعادة الرفع")}
                        isLoading={busyId === item.id}
                        onClick={() => onRetryUpload(item.id)}
                        width="w-auto px-4"
                      />
                    )}
                    {item.canDelete && (
                      <button
                        type="button"
                        aria-label={t("Delete the recording", "حذف التسجيل")}
                        title={t("Delete the recording", "حذف التسجيل")}
                        onClick={() => onDelete(item)}
                        className="flex size-10 shrink-0 items-center justify-center rounded-lg text-text-sub hover:bg-[#fef2f2] hover:text-[#b91c1c] transition-colors cursor-pointer dark:hover:bg-white/10 dark:hover:text-[#fca5a5]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
