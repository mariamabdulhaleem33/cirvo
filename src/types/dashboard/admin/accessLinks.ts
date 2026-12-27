export type AccessLinkType = "Private space" | "Public guest" | "Member invite" | "Passwordless";

export type AccessLinkStatus = "active" | "used" | "expired" | "revoked";

export interface AccessLinkRecord {
  id: string;

  label: string;
  type: AccessLinkType;
  destination: string;
  expiresLabel: string;
  usageLabel: string;
  status: AccessLinkStatus;
}

interface LinkPermissions {
  microphone: boolean;
  camera: boolean;
  screen_share: boolean;
  chat: boolean;
}

export interface CreateAccessLinkPayload {
  type: AccessLinkType;
  label: string;

  roomId: string | null;

  expiresIn: string;

  maxUses: number | null;

  requiresApproval: boolean;

  permissions: LinkPermissions;

  phone: string;

  role: "admin" | "mentor" | "student";

  membershipId: string | null;
}
