import type { UserRole } from "@/types/auth";

export type TrackKey = "Frontend" | "Backend" | "UI/UX";

export interface ChatChannel {
  id: string;
  name: string;
  kind: "general" | "track" | "mentors";
  track?: TrackKey;
  allowedRoles: UserRole[];
}

export interface DirectMessageThread {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  roleLabel: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderName: string;
  senderInitials: string;
  avatarBg: string;
  time: string;
  text: string;
  isOwn?: boolean;
}
