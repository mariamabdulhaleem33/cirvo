import {
  OFFICE_CORRIDOR,
  OFFICE_ENTRANCE,
  OFFICE_FURNITURE,
  OFFICE_ROOMS,
  INITIAL_USER_POS,
} from "@/constants/dashboard/virtualOfficeScene";
import type { OfficeRect } from "@/types/dashboard/virtualOffice";

export const PLAYER_RADIUS = 14;

export function pointInRect(x: number, y: number, r: OfficeRect) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function rectInflated(r: OfficeRect, by: number): OfficeRect {
  return { x: r.x - by, y: r.y - by, w: r.w + by * 2, h: r.h + by * 2 };
}

const OBSTACLES = OFFICE_FURNITURE.filter(
  (f) => f.kind !== "whiteboard" && f.kind !== "rug",
);

/** Can a character of `radius` stand at (x, y)? Walls, furniture and the monument block. */
export function isWalkable(x: number, y: number, radius: number) {
  const corners = [
    [x - radius, y - radius],
    [x + radius, y - radius],
    [x - radius, y + radius],
    [x + radius, y + radius],
  ] as const;

  for (const [cx, cy] of corners) {
    const inSpace =
      pointInRect(cx, cy, OFFICE_CORRIDOR) ||
      pointInRect(cx, cy, OFFICE_ENTRANCE) ||
      OFFICE_ROOMS.some((room) => pointInRect(cx, cy, room.rect)) ||
      OFFICE_ROOMS.some((room) => pointInRect(cx, cy, room.door));
    if (!inSpace) return false;
  }

  for (const ob of OBSTACLES) {
    const inflated = rectInflated(ob.rect, radius);
    if (corners.some(([cx, cy]) => pointInRect(cx, cy, inflated))) {
      return false;
    }
  }

  return true;
}

export function roomAt(x: number, y: number): string | null {
  for (const room of OFFICE_ROOMS) {
    if (pointInRect(x, y, room.rect)) return room.id;
  }
  return null;
}

export function roomCenter(roomId: string) {
  const room = OFFICE_ROOMS.find((r) => r.id === roomId);
  if (!room) return { ...INITIAL_USER_POS };
  return {
    x: room.rect.x + room.rect.w / 2,
    y: room.rect.y + room.rect.h / 2,
  };
}

export function doorAnchor(roomId: string): { x: number; y: number } | null {
  const room = OFFICE_ROOMS.find((r) => r.id === roomId);
  if (!room) return null;
  return {
    x: room.door.x + room.door.w / 2,
    y: room.door.y + room.door.h / 2,
  };
}

export function randomPointInRoom(roomId: string): { x: number; y: number } {
  const room = OFFICE_ROOMS.find((r) => r.id === roomId) ?? OFFICE_ROOMS[0];
  for (let i = 0; i < 12; i++) {
    const x = room.rect.x + 70 + Math.random() * Math.max(40, room.rect.w - 140);
    const y = room.rect.y + 76 + Math.random() * Math.max(40, room.rect.h - 150);
    if (isWalkable(x, y, PLAYER_RADIUS)) return { x, y };
  }
  return roomCenter(room.id);
}