import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useSettings } from "@/context/useSettings";
import { apiErrorMessage } from "@/lib/apiError";
import { toast } from "../lib/toast";
import OfficeDialog from "./OfficeDialog";
import { Action } from "./parts";
import { useHostActions } from "./use-host-actions";

export default function RecordDialog({ onClose }: { onClose: () => void }) {
  const { t } = useSettings();
  const actions = useHostActions();
  const [told, setTold] = useState(false);
  const start = useMutation({
    mutationFn: async () => actions?.startRecording(),
    onSuccess: () => {
      toast.success(t("The recording is starting.", "جارٍ بدء التسجيل."));
      onClose();
    },
  });
  return (
    <OfficeDialog
      title={t("Record this meeting", "تسجيل الاجتماع")}
      description={t(
        "Everyone in the room sees that it is being recorded. When you stop, the recording is uploaded to the organization's Google Drive.",
        "يرى كل من في الغرفة أن الاجتماع يُسجَّل. وعند الإيقاف يُرفع التسجيل إلى Google Drive الخاص بالمؤسسة.",
      )}
      onClose={onClose}
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          start.mutate();
        }}
      >
        <label className="flex cursor-pointer items-start gap-3 text-sm text-text-ink">
          <input
            type="checkbox"
            checked={told}
            onChange={(event) => setTold(event.target.checked)}
            className="mt-0.5 size-4.5 shrink-0 accent-[#4f3fe3]"
          />
          {t(
            "I told everyone in this room that it will be recorded.",
            "أخبرت كل من في الغرفة بأن الاجتماع سيُسجَّل.",
          )}
        </label>
        {start.isError && (
          <p role="alert" className="text-sm text-[#a11a1a] dark:text-[#fecaca]">
            {apiErrorMessage(start.error, t("Couldn't start the recording.", "تعذّر بدء التسجيل."))}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Action onClick={onClose}>{t("Cancel", "إلغاء")}</Action>
          <Action type="submit" tone="danger" disabled={!told || !actions || start.isPending}>
            {start.isPending ? t("Starting…", "جارٍ البدء…") : t("Start recording", "بدء التسجيل")}
          </Action>
        </div>
      </form>
    </OfficeDialog>
  );
}
