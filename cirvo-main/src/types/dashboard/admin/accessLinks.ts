export type AccessLinkType = "Private space" | "Public guest" | "Member invite" | "Passwordless";

export type AccessLinkStatus = "active" | "used" | "expired" | "revoked";

export interface AccessLinkRecord {
  id: string;
  url: string;
  type: AccessLinkType;
  destination: string;
  expiresLabel: string;
  usageLabel: string;
  status: AccessLinkStatus;
}

export interface CreateAccessLinkPayload {
  type: AccessLinkType;
  destination: string;
  expiresIn: string;
  maxUses: number;
}