import type { AuditLogEntry } from "@/types/dashboard/admin/auditLog";

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "aud-1",
    message: "Mona Adel edited Youssef Kamal's attendance",
    timestamp: "6:42 PM",
    reason: "Reason: internet outage, ticket #4471",
    diff: {
      from: "Late",
      to: "Excused",
    },
  },
  {
    id: "aud-2",
    message: "Hany Fathy started a recording in Studio A",
    timestamp: "5:10 PM",
  },
  {
    id: "aud-3",
    message: "Mona Adel changed the Frontend schedule",
    timestamp: "3:03 PM",
    diff: {
      from: "18:00–22:00",
      to: "17:30–21:30",
      strikethroughFrom: true,
    },
  },
  {
    id: "aud-4",
    message: "Mona Adel reconnected Google Drive",
    timestamp: "12:20 PM",
  },
  {
    id: "aud-5",
    message: "Layla Mansour was promoted to mentor",
    timestamp: "9:01 AM",
    diff: {
      from: "Student",
      to: "Mentor",
    },
  },
  {
    id: "aud-6",
    message: "Guest link cirvo.app/g/nov-demo expired",
    timestamp: "Yesterday",
  },
  {
    id: "aud-7",
    message: "Mona Adel revoked Ziad Morsy's sessions on all devices",
    timestamp: "Yesterday",
    reason: "Reason: phone changed",
  },
];