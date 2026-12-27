export type Direction = "up" | "down" | "left" | "right";
export type PresenceStatus = "available" | "busy" | "away" | "break";

export interface Point {
  x: number;
  y: number;
}

export interface Rect extends Point {
  w: number;
  h: number;
}

export interface FurniturePiece extends Rect {
  kind: string;

  rotated: boolean;

  solid: boolean;
}

export interface OfficeMap {
  width: number;
  height: number;
  spawn: Point;

  obstacles: Rect[];
  theme: string;
  furniture: FurniturePiece[];
}

export interface OfficeRoom {
  id: string;
  name: string;
  privacy: "public" | "private";
  bounds: Rect;
  floor: string | null;

  canEnter: boolean;
}

export interface AvatarLook {
  color?: string | null;
  face?: string | null;
  skin?: string | null;
  hair?: string | null;
  hair_color?: string | null;
}

export interface Player extends Point {
  id: string;
  name: string;
  role: string;
  guest: boolean;
  avatar: AvatarLook | null;
  dir: Direction;
  status: PresenceStatus;
}
