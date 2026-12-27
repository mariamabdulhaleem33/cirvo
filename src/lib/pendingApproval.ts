const PENDING_APPROVAL_KEY = "cirvo_pending_approval_by_phone";

type PendingApprovalMap = Record<string, string>;

function normalizePhone(phone: string): string {
  return phone.replace(/\s+/g, "").trim();
}

function readMap(): PendingApprovalMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(PENDING_APPROVAL_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as PendingApprovalMap)
      : {};
  } catch {
    return {};
  }
}

export function savePendingApprovalMessage(phone: string, message: string): void {
  if (typeof window === "undefined") return;
  const key = normalizePhone(phone);
  if (!key || !message) return;

  const map = readMap();
  map[key] = message;
  sessionStorage.setItem(PENDING_APPROVAL_KEY, JSON.stringify(map));
}

export function getPendingApprovalMessage(phone: string): string | null {
  const key = normalizePhone(phone);
  if (!key) return null;
  return readMap()[key] ?? null;
}

export function clearPendingApprovalMessage(phone: string): void {
  if (typeof window === "undefined") return;
  const key = normalizePhone(phone);
  if (!key) return;

  const map = readMap();
  delete map[key];
  sessionStorage.setItem(PENDING_APPROVAL_KEY, JSON.stringify(map));
}

export function isApprovalPendingMessage(message?: string): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return (
    lower.includes("approved") ||
    lower.includes("approval") ||
    lower.includes("pending") ||
    lower.includes("review") ||
    lower.includes("request sent")
  );
}
