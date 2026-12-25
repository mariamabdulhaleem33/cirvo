export type AccessLinkType = "Private space" | "Public guest" | "Member invite" | "Passwordless";

export type AccessLinkStatus = "active" | "used" | "expired" | "revoked";

export interface AccessLinkRecord {
  id: string;
  /** Display text for the link column (label, or a generated fallback). */
  label: string;
  type: AccessLinkType;
  destination: string;
  expiresLabel: string;
  usageLabel: string;
  status: AccessLinkStatus;
}

export interface LinkPermissions {
  microphone: boolean;
  camera: boolean;
  screen_share: boolean;
  chat: boolean;
}

export interface CreateAccessLinkPayload {
  type: AccessLinkType;
  label: string;
  /** private/guest: destination room id. */
  roomId: string | null;
  /** guest/private expiry choice key. */
  expiresIn: string;
  /** guest: 1..100000, null = unlimited. */
  maxUses: number | null;
  /** guest: host approval before entering. */
  requiresApproval: boolean;
  /** guest: what guests may use. */
  permissions: LinkPermissions;
  /** invite: invitee phone (E.164). */
  phone: string;
  /** invite: organization role. */
  role: "admin" | "mentor" | "student";
  /** passwordless: membership id of the member. */
  membershipId: string | null;
}
