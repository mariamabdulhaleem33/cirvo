import type {
  AvatarLook,
  Direction,
  FurniturePiece,
  OfficeMap,
  OfficeRoom,
  Player,
  Point,
  PresenceStatus,
  Rect,
} from "../types";

export type ClientMessage =
  | { t: "auth"; token: string }
  | { t: "move"; dir: Direction }
  | { t: "status"; status: PresenceStatus };

export type ServerMessage =
  | { t: "welcome"; self: string; map: OfficeMap; rooms: OfficeRoom[]; players: Player[] }
  | { t: "layout"; map: OfficeMap; rooms: OfficeRoom[] }
  | { t: "join"; player: Player }
  | { t: "leave"; id: string }
  | { t: "status"; id: string; status: PresenceStatus }
  | { t: "correct"; x: number; y: number }
  | { t: "state"; moves: { id: string; x: number; y: number; dir: Direction }[] };

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const int = (value: unknown, fallback = 0): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.round(parsed) : fallback;
};

const text = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value : typeof value === "number" ? String(value) : fallback;

function direction(value: unknown): Direction {
  return value === "up" || value === "left" || value === "right" ? value : "down";
}

function status(value: unknown): PresenceStatus {
  return value === "busy" || value === "away" || value === "break" ? value : "available";
}

function rect(value: unknown): Rect | null {
  if (!isObject(value)) return null;
  const parsed = { x: int(value.x), y: int(value.y), w: int(value.w, 1), h: int(value.h, 1) };
  return parsed.w > 0 && parsed.h > 0 ? parsed : null;
}

function furniture(value: unknown): FurniturePiece | null {
  const bounds = rect(value);
  if (!bounds || !isObject(value)) return null;
  return {
    ...bounds,
    kind: text(value.kind, "desk"),
    rotated: value.rotated === true,
    solid: value.solid !== false,
  };
}

const present = <T>(value: T | null): value is T => value !== null;

export function parseMap(value: unknown): OfficeMap {
  const raw = isObject(value) ? value : {};
  const width = Math.max(1, int(raw.width, 20));
  const height = Math.max(1, int(raw.height, 16));
  const spawn: Point = isObject(raw.spawn)
    ? { x: int(raw.spawn.x), y: int(raw.spawn.y) }
    : { x: width >> 1, y: height >> 1 };
  return {
    width,
    height,
    spawn,
    obstacles: list(raw.obstacles).map(rect).filter(present),
    theme: text(raw.theme, "midnight"),
    furniture: list(raw.furniture).map(furniture).filter(present),
  };
}

export function parseRoom(value: unknown): OfficeRoom | null {
  if (!isObject(value)) return null;
  const bounds = rect(value.bounds);
  if (!bounds) return null;
  return {
    id: text(value.id),
    name: text(value.name, "Room"),
    privacy: value.privacy === "private" ? "private" : "public",
    bounds,
    floor: text(value.floor) || null,

    canEnter: value.can_enter !== false,
  };
}

function parsePlayer(value: unknown): Player | null {
  if (!isObject(value) || !text(value.id)) return null;
  return {
    id: text(value.id),
    name: text(value.name, "Member"),
    role: text(value.role, "student"),
    guest: value.guest === true,
    avatar: isObject(value.avatar) ? (value.avatar as AvatarLook) : null,
    x: int(value.x),
    y: int(value.y),
    dir: direction(value.dir),
    status: status(value.status),
  };
}

const parseRooms = (value: unknown) => list(value).map(parseRoom).filter(present);

export function parseServerMessage(data: string): ServerMessage | null {
  let raw: unknown;
  try {
    raw = JSON.parse(data);
  } catch {
    return null;
  }
  if (!isObject(raw)) return null;
  switch (raw.t) {
    case "welcome":
      return {
        t: "welcome",
        self: text(raw.self),
        map: parseMap(raw.map),
        rooms: parseRooms(raw.rooms),
        players: list(raw.players).map(parsePlayer).filter(present),
      };
    case "layout":
      return { t: "layout", map: parseMap(raw.map), rooms: parseRooms(raw.rooms) };
    case "join": {
      const player = parsePlayer(raw.player);
      return player && { t: "join", player };
    }
    case "leave":
      return { t: "leave", id: text(raw.id) };
    case "status":
      return { t: "status", id: text(raw.id), status: status(raw.status) };
    case "correct":
      return { t: "correct", x: int(raw.x), y: int(raw.y) };
    case "state":

      return {
        t: "state",
        moves: list(raw.moves)
          .filter((move): move is unknown[] => Array.isArray(move) && move.length >= 3)
          .map(([id, x, y, dir]) => ({
            id: text(id),
            x: int(x),
            y: int(y),
            dir: direction(dir),
          })),
      };
    default:
      return null;
  }
}
