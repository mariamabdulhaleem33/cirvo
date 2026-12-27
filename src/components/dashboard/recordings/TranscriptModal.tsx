import { useQuery } from "@tanstack/react-query";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/useSettings";
import { apiErrorMessage } from "@/lib/apiError";
import { recordingsService } from "@/services/officeExtras.service";
import type { RecordingItem } from "@/types/dashboard/recordings";

interface TranscriptModalProps {
  orgId: string;
  recording: RecordingItem;
  onClose: () => void;
}

export default function TranscriptModal({ orgId, recording, onClose }: TranscriptModalProps) {
  const { t } = useSettings();

  const query = useQuery({
    queryKey: ["recording", orgId, recording.id],
    queryFn: () => recordingsService.get(orgId, recording.id),
  });
  const text = query.data?.data.transcript;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="transcript-title"
        className="flex max-h-[85vh] w-full max-w-2xl flex-col gap-4 rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl"
      >
        <div className="space-y-1">
          <h2 id="transcript-title" className="text-lg font-bold text-text-ink">
            {t("Transcript", "النص المكتوب")}: {recording.sessionTitle}
          </h2>
          <p className="text-xs text-text-sub">
            {recording.dateLabel} ·{" "}
            {t("Made automatically; it may contain mistakes.", "أُنشئ تلقائيًا وقد يحتوي على أخطاء.")}
          </p>
        </div>
        <div
          tabIndex={0}
          dir="auto"
          className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-[#eef2f7] dark:border-white/10 p-4 text-sm leading-relaxed text-text-ink"
        >
          {query.isPending
            ? t("Loading…", "جارٍ التحميل…")
            : query.isError
              ? apiErrorMessage(query.error, t("Couldn't load the transcript.", "تعذّر تحميل النص."))
              : text || t("No speech was found.", "لم يُعثر على كلام.")}
        </div>
        <div className="flex justify-end">
          <Btn type="main" label={t("Close", "إغلاق")} onClick={onClose} width="w-auto px-6" />
        </div>
      </div>
    </div>
  );
}
