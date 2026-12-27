export type RecordingUploadStatus =
  | "recording"
  | "processing"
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
  transcript?: "ready" | "working" | "failed";

  transcriptNote?: string;
  canStop?: boolean;
  canRetry?: boolean;
  canDelete?: boolean;
}
