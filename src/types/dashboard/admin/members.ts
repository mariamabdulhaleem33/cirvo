export type MemberRole = "Admin" | "Mentor" | "Student";

export type MemberFilterTab = "all" | "mentors" | "students" | "pending";

export type MemberPresence = "online" | "away" | "offline" | "in_meeting";

type MembershipState = "active" | "invite_pending" | "suspended";

export interface MemberRecord {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  track: string;
  mobile: string;
  role: MemberRole;
  team: string;
  presence: MemberPresence;
  membership: MembershipState;
  sessionsRevoked?: boolean;
}
