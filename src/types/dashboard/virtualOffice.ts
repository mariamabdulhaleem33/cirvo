export interface OfficeOnlineMember {
  id: string;
  name: string;
  initials: string;
  room: string;
  avatarBg: string;
  avatarColor: string;
  isCurrentUser?: boolean;
  isSpeaking?: boolean;
  isHandRaised:boolean;
}

export interface OfficeZone {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  depth: number;
  accent: string;
}