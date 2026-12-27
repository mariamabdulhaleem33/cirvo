import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import ConnectDriveModal from "@/components/dashboard/recordings/ConnectDriveModal";
import DisconnectDriveModal from "@/components/dashboard/recordings/DisconnectDriveModal";
import DriveConnectionCard from "@/components/dashboard/recordings/DriveConnectionCard";
import RecordingsTable from "@/components/dashboard/recordings/RecordingsTable";
import TranscriptModal from "@/components/dashboard/recordings/TranscriptModal";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import type { RecordingItem, RecordingUploadStatus } from "@/types/dashboard/recordings";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { useDriveQuery, useRecordingsQuery } from "@/hooks/queries/useOrgQueries";
import { integrationsService } from "@/services/billing.service";
import { recordingsService } from "@/services/officeExtras.service";
import { apiErrorMessage } from "@/lib/apiError";
import { getSavedOrgId } from "@/lib/auth";
import { useSettings } from "@/context/useSettings";
import { ListPageSkeleton } from "@/components/dashboard/skeletons";
import type { ApiRecording } from "@/types/api";

interface RecordingsModuleViewProps {
  role: "admin" | "mentor" | "student";
}

const UPLOAD_STATUS_MAP: Record<string, RecordingUploadStatus> = {
  uploaded: "uploaded",
  uploading: "uploading",
  retrying: "retrying",
  failed: "failed",
  pending: "queued",
  queued: "queued",
  processing: "uploading",
};

const UPLOAD_ERRORS: Record<string, [string, string]> = {
  drive_access_revoked: [
    "Google Drive access was revoked. Reconnect Drive to upload again.",
    "أُلغي الوصول إلى Google Drive. أعد ربط Drive ليستكمل الرفع.",
  ],
  drive_not_connected: ["Google Drive is not connected.", "Google Drive غير مربوط."],
  drive_permission_denied: [
    "The Drive account may not write to the recordings folder.",
    "حساب Drive لا يملك صلاحية الكتابة في مجلد التسجيلات.",
  ],
  drive_quota_exceeded: [
    "Drive storage is full. Free up space, then retry.",
    "مساحة Drive ممتلئة. وفّر مساحة ثم أعد المحاولة.",
  ],
  drive_not_found: [
    "The recordings folder was not found in Drive.",
    "لم يُعثر على مجلد التسجيلات في Drive.",
  ],
  drive_unavailable: ["Google Drive did not respond.", "لم يستجب Google Drive."],
  recording_file_missing: [
    "The recorded file is no longer available.",
    "ملف التسجيل لم يعد متاحًا.",
  ],
  recording_failed: ["The recording did not produce a file.", "لم ينتج عن التسجيل أي ملف."],
};

const TRANSCRIPT_ERRORS: Record<string, [string, string]> = {
  file_too_large: [
    "The recording is too long for the transcription service.",
    "التسجيل أطول مما تقبله خدمة التفريغ النصي.",
  ],
  no_speech: ["No speech was found.", "لم يُعثر على كلام."],
  recording_file_missing: UPLOAD_ERRORS.recording_file_missing,
  transcription_not_configured: [
    "Transcription is not set up on this platform.",
    "التفريغ النصي غير مُعدّ على هذه المنصة.",
  ],
  transcription_failed: [
    "The transcription service did not respond.",
    "لم تستجب خدمة التفريغ النصي.",
  ],
};

function reason(
  codes: Record<string, [string, string]>,
  code: string | null | undefined,
  language: string,
): string | undefined {
  if (!code) return undefined;
  return codes[code]?.[language === "ar" ? 1 : 0] ?? code.replaceAll("_", " ");
}

function formatBytes(bytes: number | null | undefined): string {
  if (!bytes) return "—";
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`;
  if (bytes >= 1e6) return `${Math.round(bytes / 1e6)} MB`;
  return `${Math.round(bytes / 1e3)} KB`;
}

interface Viewer {
  language: string;
  isAdmin: boolean;
  membershipId?: string;
}

function mapRecording(r: ApiRecording, { language, isAdmin, membershipId }: Viewer): RecordingItem {

  const status: RecordingUploadStatus =
    r.status === "recording"
      ? "recording"
      : r.status === "failed" && !r.upload_status
        ? "failed"
        : UPLOAD_STATUS_MAP[r.upload_status ?? ""] ??
          (r.status === "failed" ? "failed" : "processing");

  const durationSec = r.duration_seconds ?? undefined;
  const durMin = durationSec ? Math.round(durationSec / 60) : 0;

  const sizeBytes = r.size_bytes ?? 0;
  const progressBytes = r.upload_progress ?? 0;
  const progress =
    sizeBytes > 0 && progressBytes > 0
      ? Math.min(100, Math.round((progressBytes / sizeBytes) * 100))
      : undefined;

  return {
    id: r.id,
    sessionTitle: r.room_name || (language === "ar" ? "تسجيل" : "Recording"),
    dateLabel: r.started_at
      ? new Date(r.started_at).toLocaleDateString(
          language === "ar" ? "ar-EG" : "en-US",
          { month: "short", day: "numeric" },
        )
      : "—",
    host: r.started_by?.name ?? "—",
    duration: durMin > 0 ? (language === "ar" ? `${durMin} د` : `${durMin} min`) : "—",
    size: formatBytes(r.size_bytes),
    status,
    progress,
    statusNote:
      r.stop_reason === "storage_full" && !r.last_error
        ? language === "ar"
          ? "توقف: امتلأت مساحة الخطة"
          : "Stopped: plan storage full"
        : reason(UPLOAD_ERRORS, r.last_error, language),
    driveUrl: r.drive_url ?? undefined,
    transcript:
      r.transcript_status === "ready" || r.transcript_status === "failed"
        ? r.transcript_status
        : r.transcript_status === "pending" || r.transcript_status === "processing"
          ? "working"
          : undefined,
    transcriptNote: reason(TRANSCRIPT_ERRORS, r.transcript_error ?? "transcription_failed", language),

    canStop:
      r.status === "recording" &&
      (isAdmin || (!!membershipId && r.started_by?.membership_id === membershipId)),
    canRetry:
      isAdmin && r.upload_status === "failed" && r.last_error !== "recording_file_missing",
    canDelete: isAdmin && r.status !== "recording",
  };
}

export default function RecordingsModuleView({ role }: RecordingsModuleViewProps) {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const orgId = getSavedOrgId();
  const isAdmin = role === "admin";
  const membershipId = useCurrentUserQuery().data?.activeMembership?.id;

  const recordingsQuery = useRecordingsQuery();
  const [reading, setReading] = useState<RecordingItem | null>(null);
  const [deleting, setDeleting] = useState<RecordingItem | null>(null);

  const driveQuery = useDriveQuery(isAdmin);
  const drive = driveQuery.data;
  const [connectOpen, setConnectOpen] = useState(false);
  const [disconnectOpen, setDisconnectOpen] = useState(false);

  const [params, setParams] = useSearchParams();
  const result = params.get("drive");
  const code = params.get("reason");
  useEffect(() => {
    if (!result) return;
    const id = "drive-result";
    if (result === "connected") {
      toast.success(t("Google Drive is connected.", "تم ربط Google Drive."), { id });
    } else {
      const why = code ? ` (${code.replaceAll("_", " ")})` : "";
      toast.error(
        t(`Google Drive was not connected${why}. Try again.`, `لم يتم ربط Google Drive${why}. حاول مرة أخرى.`),
        { id },
      );
    }
    setParams({}, { replace: true });
  }, [result, code, setParams, t]);

  const recordings = useMemo<RecordingItem[]>(() => {
    return (recordingsQuery.data?.data ?? []).map((r) =>
      mapRecording(r, { language, isAdmin, membershipId }),
    );
  }, [recordingsQuery.data, language, isAdmin, membershipId]);

  const connectMutation = useMutation({
    mutationFn: (folder: string) =>
      integrationsService.connectDrive(orgId!, {
        folder_name: folder,
        return_path: window.location.pathname,
      }),
    onSuccess: ({ data }) => window.location.assign(data.authorization_url),
    onError: (err: unknown) => {
      toast.error(apiErrorMessage(err, t("Couldn't start Google Drive connection.", "تعذّر بدء ربط Google Drive.")));
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: () => integrationsService.disconnectDrive(orgId!),
    onSuccess: () => {
      toast.success(t("Google Drive disconnected", "اتفصل Google Drive"));
      setDisconnectOpen(false);
      queryClient.invalidateQueries({ queryKey: ["drive"] });
    },
    onError: (err: unknown) => {
      toast.error(apiErrorMessage(err, t("Couldn't disconnect Drive.", "تعذّر فصل Drive.")));
    },
  });

  const retryMutation = useMutation({
    mutationFn: (id: string) => recordingsService.retry(orgId!, id),
    onSuccess: () => {
      toast.success(t("Upload retried", "اتعادت محاولة الرفع"));
      queryClient.invalidateQueries({ queryKey: ["recordings"] });
    },
    onError: (err: unknown) => {
      toast.error(apiErrorMessage(err, t("Couldn't retry the upload.", "تعذّر إعادة الرفع.")));
    },
  });

  const stopMutation = useMutation({
    mutationFn: (id: string) => recordingsService.stop(orgId!, id),
    onSuccess: () => {
      toast.success(t("Recording stopped. It uploads to Drive by itself.", "توقف التسجيل، وسيُرفع إلى Drive تلقائيًا."));
    },
    onError: (err: unknown) => {
      toast.error(apiErrorMessage(err, t("Couldn't stop the recording.", "تعذّر إيقاف التسجيل.")));
    },

    onSettled: () => queryClient.invalidateQueries({ queryKey: ["recordings"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => recordingsService.remove(orgId!, id),
    onSuccess: () => {
      toast.success(t("Recording deleted", "تم حذف التسجيل"));
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ["recordings"] });
    },
    onError: (err: unknown) => {
      toast.error(apiErrorMessage(err, t("Couldn't delete the recording.", "تعذّر حذف التسجيل.")));
    },
  });

  const handleOpenInDrive = (item: RecordingItem) => {
    if (item.driveUrl) {
      window.open(item.driveUrl, "_blank", "noopener,noreferrer");
    }
  };

  if (recordingsQuery.isLoading) {
    return <ListPageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
          {t("Recordings", "التسجيلات")}
        </h1>
        <p className="text-sm text-text-sub">
          {t(
            "Finished recordings upload to Google Drive automatically.",
            "تُرفع التسجيلات المكتملة إلى Google Drive تلقائيًا.",
          )}
        </p>
      </div>

      {drive && (
        <DriveConnectionCard
          drive={drive}
          problem={reason(UPLOAD_ERRORS, drive.last_error, language)}
          onConnect={() => setConnectOpen(true)}
          onRequestDisconnect={() => setDisconnectOpen(true)}
        />
      )}
      {driveQuery.isError && (
        <p role="alert" className="text-sm text-[#b91c1c] dark:text-[#f87171]">
          {apiErrorMessage(
            driveQuery.error,
            t("Couldn't check the Google Drive connection.", "تعذّر التحقق من ربط Google Drive."),
          )}
        </p>
      )}

      <RecordingsTable
        items={recordings}
        busyId={
          (stopMutation.isPending && stopMutation.variables) ||
          (retryMutation.isPending && retryMutation.variables) ||
          null
        }
        onRetryUpload={(id) => retryMutation.mutate(id)}
        onOpenInDrive={handleOpenInDrive}
        onStop={(id) => stopMutation.mutate(id)}
        onTranscript={setReading}
        onDelete={setDeleting}
      />

      {reading && orgId && (
        <TranscriptModal orgId={orgId} recording={reading} onClose={() => setReading(null)} />
      )}
      {deleting && (
        <ConfirmDeleteModal
          title={t(
            `Delete the recording of “${deleting.sessionTitle}”?`,
            `حذف تسجيل «${deleting.sessionTitle}»؟`,
          )}
          description={t(
            "It is deleted here and from Google Drive. This can't be undone.",
            "سيُحذف من هنا ومن Google Drive، ولا يمكن التراجع عن ذلك.",
          )}
          confirmLabel={t("Delete", "حذف")}
          isDeleting={deleteMutation.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => deleteMutation.mutate(deleting.id)}
        />
      )}

      {connectOpen && drive && (
        <ConnectDriveModal
          folder={drive.folder_name || "Cirvo Recordings"}
          isConnecting={connectMutation.isPending || connectMutation.isSuccess}
          onCancel={() => setConnectOpen(false)}
          onConfirm={(folder) => connectMutation.mutate(folder)}
        />
      )}
      <DisconnectDriveModal
        open={disconnectOpen}
        isDisconnecting={disconnectMutation.isPending}
        onCancel={() => setDisconnectOpen(false)}
        onConfirm={() => disconnectMutation.mutate()}
      />
    </section>
  );
}
