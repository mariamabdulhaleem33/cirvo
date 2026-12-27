export type RoomPrivacy = "public" | "private_invite" | "members_only" | "guests_allowed";

export type RoomTheme = "blue" | "purple" | "coral" | "cyan" | "amber" | "mint";

interface RoomOccupant {
  initials: string;
  bg: string;
}

export interface RoomAccessRules {
  privateRoom: boolean;
  allowGuests: boolean;
  microphone: boolean;
  camera: boolean;
  screenShare: boolean;
  recordingAllowed: boolean;
}

export interface RoomMember {
  id: string;
  name: string;
}

export interface WorkspaceRoom {
  id: string;
  name: string;
  privacy: RoomPrivacy;
  theme: RoomTheme;
  occupantsCount: number;
  occupants: RoomOccupant[];
  rules: RoomAccessRules;
  members: RoomMember[];
}
