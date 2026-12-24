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

const STATUS_MAP: Record<string, RecordingUploadStatus> = {
  uploaded: "uploaded",
  uploading: "uploading",
  retrying: "retrying",
  failed: "failed",
  queued: "queued",
  pending: "queued",
  processing: "uploading",
};

function formatBytes(bytes: number | undefined): string {
  if (!bytes) return "—";
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(1)} GB`;
  if (bytes >= 1e6) return `${Math.round(bytes / 1e6)} MB`;
  return `${Math.round(bytes / 1e3)} KB`;
}

export default function RecordingsModuleView() {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const orgId = getSavedOrgId();

  const recordingsQuery = useRecordingsQuery();
  const driveQuery = useQuery({
    queryKey: ["drive", orgId],
    queryFn: () => integrationsService.getDrive(orgId!),
    enabled: !!orgId,
  });
  const [disconnectOpen, setDisconnectOpen] = useState(false);

  const drive = useMemo<DriveConnectionState>(() => {
    const d = (driveQuery.data?.data ?? {}) as {
      state?: string;
      email?: string;
      account_email?: string;
      folder_name?: string;
      folder?: string;
    };
    return {
      connected: d.state === "connected",
      accountEmail: d.email ?? d.account_email ?? "—",
      folderPath: d.folder_name ?? d.folder ?? "—",
    };
  }, [driveQuery.data]);

  const recordings = useMemo<RecordingItem[]>(() => {
    return (recordingsQuery.data?.data ?? []).map((r) => {
      const raw = r as Record<string, unknown>;
      const statusKey = (r.upload_status ?? r.status ?? "queued") as string;
      const durationSec = (raw.duration_seconds ?? raw.duration_secs) as number | undefined;
      const durMin = durationSec ? Math.round(durationSec / 60) : 0;
      const dateIso = (raw.recorded_at ?? raw.created_at) as string | undefined;
      return {
        id: r.id,
        sessionTitle:
          r.room?.name ??
          (raw.session_title as string | undefined) ??
          (raw.title as string | undefined) ??
          "Recording",
        dateLabel: dateIso
          ? new Date(dateIso).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", {
              month: "short",
              day: "numeric",
            })
          : "—",
        host:
          ((raw.host as { name?: string } | undefined)?.name ??
            (raw.created_by as { name?: string } | undefined)?.name) ??
          "—",
        duration: durMin > 0 ? (language === "ar" ? `${durMin} د` : `${durMin} min`) : "—",
        size: formatBytes((raw.size_bytes ?? raw.file_size_bytes) as number | undefined),
        status: STATUS_MAP[statusKey] ?? "queued",
        progress: (raw.upload_progress as number | undefined) ?? undefined,
        statusNote: (raw.status_note as string | undefined) ?? undefined,
        driveUrl: (raw.drive_url ?? raw.drive_file_url) as string | undefined,
      };
    });
  }, [recordingsQuery.data, language]);

  const connectMutation = useMutation({
    mutationFn: () =>
      integrationsService.connectDrive(orgId!, {
        return_path: window.location.pathname,
      }),
    onSuccess: (res) => {
      const url = (res.data as { redirect_url?: string }).redirect_url;
      if (url) window.location.href = url;
    },
    onError: () => toast.error(t("Couldn't start Google Drive connection.", "تعذّر بدء ربط Google Drive.")),
  });

  const disconnectMutation = useMutation({
    mutationFn: () => integrationsService.disconnectDrive(orgId!),
    onSuccess: () => {
      toast.success(t("Google Drive disconnected", "اتفصل Google Drive"));
      queryClient.invalidateQueries({ queryKey: ["drive"] });
    },
    onError: () => toast.error(t("Couldn't disconnect Drive.", "تعذّر فصل Drive.")),
  });

  const retryMutation = useMutation({
    mutationFn: (id: string) => recordingsService.retry(orgId!, id),
    onSuccess: () => {
      toast.success(t("Upload retried", "اتعادت محاولة الرفع"));
      queryClient.invalidateQueries({ queryKey: ["recordings"] });
    },
    onError: () => toast.error(t("Couldn't retry the upload.", "تعذّر إعادة الرفع.")),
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

      <DriveConnectionCard
        drive={drive}
        onChangeFolder={handleChangeFolder}
        onRequestDisconnect={() => setDisconnectOpen(true)}
        onReconnect={() => connectMutation.mutate()}
      />

      <RecordingsTable
        items={recordings}
        onRetryUpload={(id) => retryMutation.mutate(id)}
        onOpenInDrive={handleOpenInDrive}
      />

      <DisconnectDriveModal
        open={disconnectOpen}
        onCancel={() => setDisconnectOpen(false)}
        onConfirm={() => {
          disconnectMutation.mutate();
          setDisconnectOpen(false);
        }}
      />
    </section>
  );
}
