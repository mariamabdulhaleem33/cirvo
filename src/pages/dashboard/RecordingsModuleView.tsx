import { useState } from "react";
import DisconnectDriveModal from "@/components/dashboard/recordings/DisconnectDriveModal";
import DriveConnectionCard from "@/components/dashboard/recordings/DriveConnectionCard";
import RecordingsTable from "@/components/dashboard/recordings/RecordingsTable";
import {
  DRIVE_FOLDER_OPTIONS,
  INITIAL_DRIVE_STATE,
  INITIAL_RECORDINGS,
} from "@/constants/dashboard/recordingsData";
import type {
  DriveConnectionState,
  RecordingItem,
} from "@/types/dashboard/recordings";

export default function RecordingsModuleView() {
  const [drive, setDrive] = useState<DriveConnectionState>(INITIAL_DRIVE_STATE);
  const [recordings, setRecordings] =
    useState<RecordingItem[]>(INITIAL_RECORDINGS);
  const [disconnectOpen, setDisconnectOpen] = useState(false);

  const handleChangeFolder = () => {
    const currentIdx = DRIVE_FOLDER_OPTIONS.indexOf(
      drive.folderPath as (typeof DRIVE_FOLDER_OPTIONS)[number]
    );
    const nextFolder =
      DRIVE_FOLDER_OPTIONS[(currentIdx + 1) % DRIVE_FOLDER_OPTIONS.length];
    setDrive((prev) => ({ ...prev, folderPath: nextFolder }));
  };

  const handleRetryUpload = (id: string) => {
    setRecordings((prev) =>
      prev.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              status: "uploading",
              progress: 15,
              statusNote: "15%",
            }
          : rec
      )
    );
  };

  const handleOpenInDrive = (item: RecordingItem) => {
    if (item.driveUrl) {
      window.open(item.driveUrl, "_blank", "noopener,noreferrer");
    }
  };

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
        onReconnect={() => setDrive((prev) => ({ ...prev, connected: true }))}
      />

      <RecordingsTable
        items={recordings}
        onRetryUpload={handleRetryUpload}
        onOpenInDrive={handleOpenInDrive}
      />

      <DisconnectDriveModal
        open={disconnectOpen}
        onCancel={() => setDisconnectOpen(false)}
        onConfirm={() => {
          setDrive((prev) => ({ ...prev, connected: false }));
          setDisconnectOpen(false);
        }}
      />
    </section>
  );
}