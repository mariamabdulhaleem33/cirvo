export interface AuditLogDiff {
  from: string;
  to: string;
  strikethroughFrom?: boolean;
}

export interface AuditLogEntry {
  id: string;
  message: string;
  timestamp: string;
  reason?: string;
  diff?: AuditLogDiff;
}