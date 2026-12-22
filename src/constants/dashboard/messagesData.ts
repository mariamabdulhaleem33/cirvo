import type { UserRole } from "@/types/auth";
import type {
  ChatChannel,
  ChatMessage,
  DirectMessageThread,
  TrackKey,
} from "@/types/dashboard/messages";

export const CHAT_CHANNELS: ChatChannel[] = [
  {
    id: "ch-general",
    name: "general",
    kind: "general",
    allowedRoles: ["admin", "mentor", "student"],
  },
  {
    id: "ch-frontend",
    name: "Frontend",
    kind: "track",
    track: "Frontend",
    allowedRoles: ["admin", "mentor", "student"],
  },
  {
    id: "ch-backend",
    name: "Backend",
    kind: "track",
    track: "Backend",
    allowedRoles: ["admin", "mentor", "student"],
  },
  {
    id: "ch-mentors",
    name: "Mentors",
    kind: "mentors",
    allowedRoles: ["admin", "mentor"],
  },
];

export const DIRECT_THREADS: DirectMessageThread[] = [
  {
    id: "dm-laila",
    name: "Laila Mansour",
    initials: "LM",
    avatarBg: "#d97706",
    roleLabel: "Mentor",
  },
  {
    id: "dm-sara",
    name: "Sara Nabil",
    initials: "SN",
    avatarBg: "#2563eb",
    roleLabel: "Frontend",
  },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "m-1",
    threadId: "ch-general",
    senderName: "Omar Haddad",
    senderInitials: "OH",
    avatarBg: "#7c3aed",
    time: "18:01",
    text: "Good evening everyone, Studio A is open for the standup.",
  },
  {
    id: "m-2",
    threadId: "ch-general",
    senderName: "Sara Nabil",
    senderInitials: "SN",
    avatarBg: "#2563eb",
    time: "18:03",
    text: "On my way, walking over now 🚶",
  },
  {
    id: "m-3",
    threadId: "ch-general",
    senderName: "Laila Mansour",
    senderInitials: "HF",
    avatarBg: "#db2777",
    time: "18:10",
    text: "Backend office hours moved to the Lounge today.",
  },
  {
    id: "m-4",
    threadId: "ch-general",
    senderName: "You",
    senderInitials: "MA",
    avatarBg: "#2563eb",
    time: "18:12",
    text: "Okay, I'll come to you after the session",
    isOwn: true,
  },
];

export function getAllowedChannels(role: UserRole, userTrack?: TrackKey): ChatChannel[] {
  return CHAT_CHANNELS.filter((channel) => {
    if (!channel.allowedRoles.includes(role)) return false;
    if (role === "admin") return true;
    if (channel.kind === "track") {
      return userTrack ? channel.track === userTrack : true;
    }
    return true;
  });
}