export interface OfficeRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface OfficeRoom {
  id: string;
  name: { en: string; ar: string };
  rect: OfficeRect;
  door: OfficeRect;
  accent: string;
}

export interface OfficeFurniture {
  id: string;
  kind: "desk" | "plant" | "sofa" | "whiteboard" | "table" | "rug" | "monument" | "shelf";
  rect: OfficeRect;
  roomId: string;
}

export type OfficeMemberRole = "admin" | "mentor" | "student" | "guest";

export interface OfficeOnlineMember {
  id: string;
  name: string;
  initials: string;
  role: OfficeMemberRole;
  /** Room the member is sitting in. Empty string = corridor. */
  roomId: string;
  avatarBg: string;
  avatarColor: string;
  isCurrentUser?: boolean;
  isSpeaking?: boolean;
  isHandRaised?: boolean;
  hasMicOn?: boolean;
  hasCameraOn?: boolean;
  /** Authoritative coordinates received from the world WebSocket. */
  worldX?: number;
  worldY?: number;
}

export interface LocalizedOfficeRoom extends OfficeRoom {
  label: string;
  isActive?: boolean;
}
