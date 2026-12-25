export type RecordingUploadStatus =
  | "recording"
  | "uploaded"
  | "uploading"
  | "retrying"
  | "failed"
  | "queued";

export interface RecordingItem {
  id: string;
  sessionTitle: string;
  dateLabel: string;
  host: string;
  duration: string;
  size: string;
  status: RecordingUploadStatus;
  progress?: number;
  statusNote?: string;
  driveUrl?: string;
}

export interface DriveConnectionState {
  connected: boolean;
  accountEmail: string;
  folderPath: string;
}