import type { ApiRoom, ApiWorkspace } from "@/types/api";
import { FURNITURE } from "../art/furniture";
import type { FurniturePiece, OfficeMap, OfficeRoom, Point, Rect } from "../types";
import { WalkGrid, contains, overlaps } from "../world/grid";
import { parseMap, parseRoom } from "../world/protocol";

export const MIN_SIDE = 10;
export const MAX_SIDE = 200;

export const MIN_ROOM = 2;

export interface RoomDraft extends OfficeRoom {
  guestsAllowed: boolean;
  microphone: boolean;
  camera: boolean;
  screenShare: boolean;
  recording: boolean;

  members: { id: string; name: string }[];
}

export interface Layout {
  name: string;
  map: OfficeMap;
  rooms: RoomDraft[];
}

function roomDraft(raw: ApiRoom): RoomDraft | null {
  const room = parseRoom(raw);
  return (
    room && {
      ...room,
      guestsAllowed: raw.guests_allowed ?? false,
      microphone: raw.microphone_allowed ?? true,
      camera: raw.camera_allowed ?? true,
      screenShare: raw.screen_share_allowed ?? true,
      recording: raw.recording_allowed ?? false,
      members: (raw.members ?? []).flatMap(({ id, name }) => (id ? [{ id, name: name ?? "" }] : [])),
    }
  );
}

export function layoutOf(workspace: ApiWorkspace): Layout {
  return {
    name: workspace.name,
    map: parseMap(workspace.map),
    rooms: (workspace.rooms ?? []).map(roomDraft).filter((room) => room !== null),
  };
}

export function roomPayload(room: RoomDraft) {
  const isPrivate = room.privacy === "private";
  return {
    name: room.name.trim(),
    privacy: room.privacy,
    bounds: room.bounds,
    floor: room.floor,
    guests_allowed: !isPrivate && room.guestsAllowed,
    microphone_allowed: room.microphone,
    camera_allowed: room.camera,
    screen_share_allowed: room.screenShare,
    recording_allowed: room.recording,
    ...(isPrivate ? { member_ids: room.members.map(({ id }) => id) } : {}),
  };
}

export function spanOf(a: Point, b: Point): Rect {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(a.x - b.x) + 1,
    h: Math.abs(a.y - b.y) + 1,
  };
}

export function straightLine(from: Point, to: Point): Rect {
  const across = Math.abs(to.x - from.x) >= Math.abs(to.y - from.y);
  return spanOf(from, across ? { x: to.x, y: from.y } : { x: from.x, y: to.y });
}

const isWithin = (inner: Rect, outer: Rect) =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.w <= outer.x + outer.w &&
  inner.y + inner.h <= outer.y + outer.h;

const floorOf = (map: OfficeMap): Rect => ({ x: 0, y: 0, w: map.width, h: map.height });

export function keepInside(area: Rect, map: OfficeMap): Rect {
  const w = Math.min(area.w, map.width);
  const h = Math.min(area.h, map.height);
  return {
    x: Math.max(0, Math.min(map.width - w, area.x)),
    y: Math.max(0, Math.min(map.height - h, area.y)),
    w,
    h,
  };
}

const keyOf = (x: number, y: number) => y * MAX_SIDE + x;

function* tilesOf({ x, y, w, h }: Rect): Generator<Point> {
  for (let ty = y; ty < y + h; ty++) for (let tx = x; tx < x + w; tx++) yield { x: tx, y: ty };
}

function wallTiles(map: OfficeMap): Set<number> {
  const tiles = new Set<number>();
  for (const wall of map.obstacles) {
    for (const { x, y } of tilesOf(wall)) if (contains(floorOf(map), x, y)) tiles.add(keyOf(x, y));
  }
  return tiles;
}

function joinWalls(tiles: ReadonlySet<number>): Rect[] {
  const left = new Set(tiles);
  const walls: Rect[] = [];
  for (const start of [...tiles].sort((a, b) => a - b)) {
    if (!left.has(start)) continue;
    const x = start % MAX_SIDE;
    let w = 1;
    while (x + w < MAX_SIDE && left.has(start + w)) w++;
    const isFull = (row: number) => {
      for (let i = 0; i < w; i++) if (!left.has(start + row * MAX_SIDE + i)) return false;
      return true;
    };
    let h = 1;
    while (isFull(h)) h++;
    const wall = { x, y: (start - x) / MAX_SIDE, w, h };
    for (const tile of tilesOf(wall)) left.delete(keyOf(tile.x, tile.y));
    walls.push(wall);
  }
  return walls;
}

const mayBeWall = (map: OfficeMap, { x, y }: Point) =>
  contains(floorOf(map), x, y) &&
  !(map.spawn.x === x && map.spawn.y === y) &&
  !map.furniture.some((piece) => piece.kind !== "rug" && contains(piece, x, y));

export function addWall(map: OfficeMap, area: Rect): OfficeMap {
  const tiles = wallTiles(map);
  for (const tile of tilesOf(area)) if (mayBeWall(map, tile)) tiles.add(keyOf(tile.x, tile.y));
  return { ...map, obstacles: joinWalls(tiles) };
}

export function wallIn(map: OfficeMap, { x, y, w, h }: Rect): OfficeMap {
  const [right, bottom] = [x + w - 1, y + h - 1];
  const sides = {
    top: y > 0 ? spanOf({ x, y }, { x: right, y }) : null,
    bottom: bottom < map.height - 1 ? spanOf({ x, y: bottom }, { x: right, y: bottom }) : null,
    left: x > 0 ? spanOf({ x, y }, { x, y: bottom }) : null,
    right: right < map.width - 1 ? spanOf({ x: right, y }, { x: right, y: bottom }) : null,
  };
  const facing = [
    ...(y + h / 2 < map.height / 2 ? (["bottom", "top"] as const) : (["top", "bottom"] as const)),
    ...(x + w / 2 < map.width / 2 ? (["right", "left"] as const) : (["left", "right"] as const)),
  ];
  const doorSide = facing.find((side) => Math.max(sides[side]?.w ?? 0, sides[side]?.h ?? 0) >= 4);
  const tiles = wallTiles(map);
  for (const [side, edge] of Object.entries(sides)) {
    if (!edge) continue;
    const middle = Math.floor(Math.max(edge.w, edge.h) / 2);
    [...tilesOf(edge)].forEach((tile, index) => {
      if (side === doorSide && (index === middle || index === middle - 1)) {
        tiles.delete(keyOf(tile.x, tile.y));
      } else if (mayBeWall(map, tile)) {
        tiles.add(keyOf(tile.x, tile.y));
      }
    });
  }
  return { ...map, obstacles: joinWalls(tiles) };
}

export function createPiece(kind: string, at: Point, turned: boolean): FurniturePiece {
  const known = FURNITURE.find((entry) => entry.kind === kind) ?? FURNITURE[0];
  const [w, h] = turned ? [known.h, known.w] : [known.w, known.h];
  return { kind: known.kind, x: at.x, y: at.y, w, h, rotated: turned, solid: known.solid };
}

export const turned = (piece: FurniturePiece): FurniturePiece => ({
  ...piece,
  w: piece.h,
  h: piece.w,
  rotated: !piece.rotated,
});

export function pieceFits(map: OfficeMap, piece: FurniturePiece, self?: FurniturePiece): boolean {
  if (!isWithin(piece, floorOf(map))) return false;
  if (piece.kind === "rug") return true;
  return (
    !(piece.solid && contains(piece, map.spawn.x, map.spawn.y)) &&
    !map.obstacles.some((wall) => overlaps(wall, piece)) &&
    !map.furniture.some((other) => other !== self && other.kind !== "rug" && overlaps(other, piece))
  );
}

export function pieceAt(map: OfficeMap, { x, y }: Point): FurniturePiece | undefined {
  const here = map.furniture.filter((piece) => contains(piece, x, y));
  return here.find((piece) => piece.kind !== "rug") ?? here[0];
}

export function freePlace(map: OfficeMap, piece: FurniturePiece, near: Point): FurniturePiece | null {
  let best: FurniturePiece | null = null;
  let closest = Infinity;
  for (const at of tilesOf(floorOf(map))) {
    const distance = Math.hypot(at.x - near.x, at.y - near.y);
    if (distance >= closest) continue;
    const placed = { ...piece, ...at };
    const covered = map.furniture.some((other) => overlaps(other, placed));
    if (covered || !pieceFits(map, placed)) continue;
    [best, closest] = [placed, distance];
  }
  return best;
}

export function eraseAt(map: OfficeMap, tile: Point): OfficeMap {
  const tiles = wallTiles(map);
  if (tiles.delete(keyOf(tile.x, tile.y))) return { ...map, obstacles: joinWalls(tiles) };
  const piece = pieceAt(map, tile);
  return piece ? { ...map, furniture: map.furniture.filter((other) => other !== piece) } : map;
}

export function mayArriveAt(map: OfficeMap, { x, y }: Point): boolean {
  return new WalkGrid(map, []).isOpen(x, y);
}

export function moveContents(map: OfficeMap, area: Rect, dx: number, dy: number): OfficeMap | null {
  const moving = map.furniture.filter((piece) => isWithin(piece, area));
  const staying = { ...map, furniture: map.furniture.filter((piece) => !isWithin(piece, area)) };
  const tiles = wallTiles(map);
  const carried: Point[] = [];
  for (const { x, y } of tilesOf(area)) {
    if (tiles.delete(keyOf(x, y))) carried.push({ x: x + dx, y: y + dy });
  }
  staying.obstacles = joinWalls(tiles);
  const moved = moving.map((piece) => ({ ...piece, x: piece.x + dx, y: piece.y + dy }));
  if (!carried.every((tile) => mayBeWall(staying, tile))) return null;
  if (!moved.every((piece) => pieceFits(staying, piece))) return null;
  for (const { x, y } of carried) tiles.add(keyOf(x, y));
  return { ...map, obstacles: joinWalls(tiles), furniture: [...staying.furniture, ...moved] };
}

export const mayHaveWalls = ({ w, h }: Rect) => Math.min(w, h) >= 4;

export function resizeFloor({ name, map, rooms }: Layout, width: number, height: number): Layout {
  const resized = { ...map, width, height };
  const floor = floorOf(resized);
  resized.obstacles = joinWalls(wallTiles(resized));
  resized.furniture = map.furniture.filter((piece) => isWithin(piece, floor));
  const { x, y } = map.spawn;
  const grid = new WalkGrid(resized, []);
  if (!grid.isOpen(x, y)) {
    let closest = Infinity;
    for (const tile of tilesOf(floor)) {
      const distance = Math.hypot(tile.x - x, tile.y - y);
      if (distance < closest && grid.isOpen(tile.x, tile.y)) [resized.spawn, closest] = [tile, distance];
    }
  }
  return {
    name,
    map: resized,
    rooms: rooms.map((room) => ({ ...room, bounds: keepInside(room.bounds, resized) })),
  };
}

export function freeArea(map: OfficeMap, rooms: readonly RoomDraft[]): Rect | null {
  const taken = [
    ...rooms.map(({ bounds }) => bounds),
    ...map.obstacles,
    ...map.furniture,
    { ...map.spawn, w: 1, h: 1 },
  ];
  for (const [w, h] of [[6, 5], [5, 4], [4, 4], [3, 3]]) {
    for (let y = 0; y + h <= map.height; y++) {
      for (let x = 0; x + w <= map.width; x++) {
        const area = { x, y, w, h };
        if (!taken.some((other) => overlaps(other, area))) return area;
      }
    }
  }
  return null;
}

export function closedOffRooms({ map, rooms }: Layout): RoomDraft[] {
  const canReach = new WalkGrid(map, []).reachableFrom(map.spawn);
  return rooms.filter(({ bounds }) => ![...tilesOf(bounds)].some(({ x, y }) => canReach(x, y)));
}
