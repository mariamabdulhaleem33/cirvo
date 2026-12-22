import type { OfficeOnlineMember, OfficeZone } from "@/types/dashboard/virtualOffice";

export const MOCK_ONLINE_MEMBERS: OfficeOnlineMember[] = [
  {
    id: "u-1",
    name: "Mariam Abdulhaleem",
    initials: "MA",
    room: "Lobby",
    avatarBg: "#14b8a6",
    avatarColor: "#042f2e",
    isCurrentUser: true,
    isSpeaking: true,
    isHandRaised:false,
  },
  {
    id: "u-2",
    name: "Tamer Gad",
    initials: "TG",
    room: "Lobby",
    avatarBg: "#10b981",
    avatarColor: "#052e16",
    isSpeaking: false,
    isHandRaised:false,

  },
  {
    id: "u-3",
    name: "Omar Haddad",
    initials: "OH",
    room: "Studio A",
    avatarBg: "#6366f1",
    avatarColor: "#ffffff",
    isHandRaised:false,

    
  },
  {
    id: "u-4",
    name: "Laila Mansour",
    initials: "LM",
    room: "Studio A",
    avatarBg: "#92400e",
    avatarColor: "#ffffff",
    isHandRaised:false,
  },
];

export const OFFICE_ZONES: OfficeZone[] = [
  { id: "lobby", name: "Lobby", x: -160, y: -120, width: 220, depth: 220, accent: "#38bdf8" },
  { id: "studio-a", name: "Studio A", x: 110, y: -120, width: 220, depth: 220, accent: "#818cf8" },
  { id: "focus", name: "Focus Room", x: -160, y: 140, width: 200, depth: 180, accent: "#34d399" },
  { id: "lounge", name: "Lounge", x: 110, y: 140, width: 200, depth: 180, accent: "#f59e0b" },
];

export const INITIAL_USER_POS = { x: -50, y: -10 };