import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import DisconnectDriveModal from "@/components/dashboard/recordings/DisconnectDriveModal";
import DriveConnectionCard from "@/components/dashboard/recordings/DriveConnectionCard";
import RecordingsTable from "@/components/dashboard/recordings/RecordingsTable";
import type {
  DriveConnectionState,
  RecordingItem,
  RecordingUploadStatus,
} from "@/types/dashboard/recordings";
import { useRecordingsQuery } from "@/hooks/queries/useOrgQueries";
import { integrationsService } from "@/services/billing.service";
import { recordingsService } from "@/services/officeExtras.service";
import { getSavedOrgId } from "@/lib/auth";
import { useSettings } from "@/context/SettingsContext";
import { ListPageSkeleton } from "@/components/dashboard/skeletons";
import type { ApiRecording } from "@/types/api";

interface RecordingsModuleViewProps {
  role: "admin" | "mentor" | "student";
}

/** upload_status (pending|uploading|uploaded|retrying|failed) → badge status. */
const UPLOAD_STATUS_MAP: Record<string, RecordingUploadStatus> = {
  uploaded: "uploaded",
  uploading: "uploading",
  retrying: "retrying",
  failed: "failed",
  pending: "queued",
  queued: "queued",
  processing: "uploading",
};

function formatBytes(bytes: number | null | undefined): string {
  if (!bytes) return "—";
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`;
  if (bytes >= 1e6) return `${Math.round(bytes / 1e6)} MB`;
  return `${Math.round(bytes / 1e3)} KB`;
}

function mapRecording(r: ApiRecording, language: string): RecordingItem {
  // status: recording | ready | failed — upload_status: pending | uploading |
  // uploaded | retrying | failed (null while recording or when no file).
  const status: RecordingUploadStatus =
    r.status === "recording"
      ? "recording"
      : r.status === "failed" && !r.upload_status
        ? "failed"
        : UPLOAD_STATUS_MAP[r.upload_status ?? ""] ??
          (r.status === "failed" ? "failed" : "queued");

  const durationSec = r.duration_seconds ?? undefined;
  const durMin = durationSec ? Math.round(durationSec / 60) : 0;

  // upload_progress is BYTES confirmed by Drive — convert to a percentage.
  const sizeBytes = r.size_bytes ?? 0;
  const progressBytes = r.upload_progress ?? 0;
  const progress =
    sizeBytes > 0 && progressBytes > 0
      ? Math.min(100, Math.round((progressBytes / sizeBytes) * 100))
      : undefined;

  return {
    id: r.id,
    sessionTitle: r.room_name || "Recording",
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
    statusNote: r.last_error ?? undefined,
    driveUrl: r.drive_url ?? undefined,
  };
}

export default function RecordingsModuleView({ role }: RecordingsModuleViewProps) {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const orgId = getSavedOrgId();
  const isAdmin = role === "admin";

  const recordingsQuery = useRecordingsQuery();

  // Drive connection is admin-only on the API (403 for mentors/students).
  const driveQuery = useQuery({
    queryKey: ["drive", orgId],
    queryFn: () => integrationsService.getDrive(orgId!),
    enabled: isAdmin && !!orgId,
  });
  const [disconnectOpen, setDisconnectOpen] = useState(false);

  const drive = useMemo<DriveConnectionState>(() => {
    const d = (driveQuery.data?.data ?? {}) as {
      state?: string;
      account_email?: string;
      folder_name?: string;
    };
    return {
      connected: d.state === "connected",
      accountEmail: d.account_email ?? "—",
      folderPath: d.folder_name ?? "—",
    };
  }, [driveQuery.data]);

  const recordings = useMemo<RecordingItem[]>(() => {
    return (recordingsQuery.data?.data ?? []).map((r) =>
      mapRecording(r, language),
    );
  }, [recordingsQuery.data, language]);

  const connectMutation = useMutation({
    mutationFn: () =>
      integrationsService.connectDrive(orgId!, {
        return_path: window.location.pathname,
      }),
    onSuccess: (res) => {
      // The API answers { authorization_url } — send the browser to Google.
      const url = (res.data as { authorization_url?: string }).authorization_url;
      if (url) {
        window.location.href = url;
      } else {
        toast.error(t("Couldn't start Google Drive connection.", "تعذّر بدء ربط Google Drive."));
      }
    },
    onError: (err: unknown) => {
      const serverMsg = (
        err as { response?: { data?: { message?: string } } }
      )?.response?.data?.message;
      toast.error(
        serverMsg ??
          t("Couldn't start Google Drive connection.", "تعذّر بدء ربط Google Drive."),
      );
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: () => integrationsService.disconnectDrive(orgId!),
    onSuccess: () => {
      toast.success(t("Google Drive disconnected", "تم قطع الاتصال بـ Google Drive"));
      queryClient.invalidateQueries({ queryKey: ["drive"] });
    },
    onError: (err: unknown) => {
      const serverMsg = (
        err as { response?: { data?: { message?: string } } }
      )?.response?.data?.message;
      toast.error(serverMsg ?? t("Couldn't disconnect Drive.", "تعذّر قطع الاتصال بـ Drive."));
    },
  });

  const retryMutation = useMutation({
    mutationFn: (id: string) => recordingsService.retry(orgId!, id),
    onSuccess: () => {
      toast.success(t("Upload retried", "تمت إعادة محاولة الرفع"));
      queryClient.invalidateQueries({ queryKey: ["recordings"] });
    },
    onError: (err: unknown) => {
      const serverMsg = (
        err as { response?: { data?: { message?: string } } }
      )?.response?.data?.message;
      toast.error(serverMsg ?? t("Couldn't retry the upload.", "تعذّر إعادة الرفع."));
    },
  });

  const handleChangeFolder = () => {
    // Folder changes go through the Drive reconnect flow.
    connectMutation.mutate();
  };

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
          Recordings
        </h1>
        <p className="text-sm text-text-sub">
          Finished recordings upload to Google Drive automatically.
        </p>
      </div>

      {isAdmin && (
        <DriveConnectionCard
          drive={drive}
          onChangeFolder={handleChangeFolder}
          onRequestDisconnect={() => setDisconnectOpen(true)}
          onReconnect={() => connectMutation.mutate()}
        />
      )}

      <RecordingsTable
        items={recordings}
        canManage={isAdmin}
        onRetryUpload={(id) => retryMutation.mutate(id)}
        onOpenInDrive={handleOpenInDrive}
      />

      {isAdmin && (
        <DisconnectDriveModal
          open={disconnectOpen}
          onCancel={() => setDisconnectOpen(false)}
          onConfirm={() => {
            disconnectMutation.mutate();
            setDisconnectOpen(false);
          }}
        />
      )}
    </section>
  );
}
