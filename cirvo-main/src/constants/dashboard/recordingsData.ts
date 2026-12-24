import type {
  DriveConnectionState,
  RecordingItem,
} from "@/types/dashboard/recordings";

export const INITIAL_DRIVE_STATE: DriveConnectionState = {
  connected: true,
  accountEmail: "ops@masar.academy",
  folderPath: "Cirvo Recordings / Masar Bootcamp / 2026 / 12",
};

export const DRIVE_FOLDER_OPTIONS = [
  "Cirvo Recordings / Masar Bootcamp / 2026 / 12",
  "Cirvo Recordings / Frontend Cohort / 2026 / 12",
  "Cirvo Recordings / Archive / 2026",
] as const;

export const INITIAL_RECORDINGS: RecordingItem[] = [
  {
    id: "rec-1",
    sessionTitle: "Frontend stand-up",
    dateLabel: "Dec 1",
    host: "Omar Haddad",
    duration: "48 min",
    size: "612 MB",
    status: "uploaded",
    driveUrl: "https://drive.google.com",
  },
  {
    id: "rec-2",
    sessionTitle: "Design critique",
    dateLabel: "Dec 1",
    host: "Layla Mansour",
    duration: "1h 12m",
    size: "1.1 GB",
    status: "uploading",
    progress: 64,
  },
  {
    id: "rec-3",
    sessionTitle: "Backend office hours",
    dateLabel: "Dec 1",
    host: "Hany Fathy",
    duration: "55 min",
    size: "720 MB",
    status: "retrying",
    progress: 24,
    statusNote: "Attempt 2 of 5, next in 30s",
  },
  {
    id: "rec-4",
    sessionTitle: "Evening track Q&A",
    dateLabel: "Dec 1",
    host: "Omar Haddad",
    duration: "1h 30m",
    size: "1.4 GB",
    status: "failed",
    statusNote: "Drive storage is full. Free up space, then retry.",
  },
  {
    id: "rec-5",
    sessionTitle: "UI/UX studio",
    dateLabel: "Dec 1",
    host: "Layla Mansour",
    duration: "2h 5m",
    size: "2.0 GB",
    status: "uploaded",
    driveUrl: "https://drive.google.com",
  },
  {
    id: "rec-6",
    sessionTitle: "Mentors meeting",
    dateLabel: "Dec 1",
    host: "Hany Fathy",
    duration: "25 min",
    size: "310 MB",
    status: "queued",
  },
];