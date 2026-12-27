import type { FurniturePiece, OfficeMap, Point, Rect } from "../types";
import { MAX_OFFICE_ROOMS } from "../lib/rooms";
import { contains, roomAt } from "../world/grid";
import {
  MIN_ROOM,
  addWall,
  createPiece,
  eraseAt,
  freeArea,
  freePlace,
  keepInside,
  mayArriveAt,
  moveContents,
  pieceAt,
  pieceFits,
  resizeFloor,
  spanOf,
  straightLine,
  turned,
  wallIn,
  type Layout,
  type RoomDraft,
} from "./layout";

export type Tool = "select" | "room" | "wall" | "erase" | "furniture" | "arrival";

export type Selection = { type: "room"; id: string } | { type: "piece"; piece: FurniturePiece };

export type Gesture =
  | { kind: "room" | "wall" | "furniture" | "arrival" | "erase"; from: Point; to: Point }
  | { kind: "move-piece"; piece: FurniturePiece; from: Point; to: Point }
  | { kind: "move-room" | "resize-room"; room: RoomDraft; from: Point; to: Point };

export interface EditorSnapshot {
  saved: Layout;
  draft: Layout;
  dirty: boolean;
  canUndo: boolean;
  canRedo: boolean;
  tool: Tool;

  kind: string;
  turned: boolean;
  selection: Selection | null;
  gesture: Gesture | null;

  hover: Point | null;

  newRoom: Rect | null;
}

export type EditorNotice = "in-the-way" | "no-space" | "small-room" | "room-limit" | "blocked-arrival";

const UNDO_STEPS = 100;

const isSame = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

export const areaAfterMove = ({ room, from, to }: Gesture & { room: RoomDraft }, map: OfficeMap) =>
  keepInside({ ...room.bounds, x: room.bounds.x + to.x - from.x, y: room.bounds.y + to.y - from.y }, map);

export function areaAfterResize({ room, to }: Gesture & { room: RoomDraft }): Rect {
  const { x, y } = room.bounds;
  return spanOf(
    { x, y },
    { x: Math.max(to.x, x + MIN_ROOM - 1), y: Math.max(to.y, y + MIN_ROOM - 1) },
  );
}

export const pieceAfterMove = ({ piece, from, to }: Gesture & { piece: FurniturePiece }): FurniturePiece => ({
  ...piece,
  x: piece.x + to.x - from.x,
  y: piece.y + to.y - from.y,
});

export class LayoutEditor {
  private snapshot: EditorSnapshot;
  private past: Layout[] = [];
  private future: Layout[] = [];

  private series: string | null = null;
  private readonly listeners = new Set<() => void>();
  private readonly noticeListeners = new Set<(notice: EditorNotice) => void>();

  constructor(layout: Layout) {
    this.snapshot = {
      saved: layout,
      draft: layout,
      dirty: false,
      canUndo: false,
      canRedo: false,
      tool: "select",
      kind: "desk",
      turned: false,
      selection: null,
      gesture: null,
      hover: null,
      newRoom: null,
    };
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): EditorSnapshot => this.snapshot;

  onNotice(listener: (notice: EditorNotice) => void): () => void {
    this.noticeListeners.add(listener);
    return () => this.noticeListeners.delete(listener);
  }

  private notify(notice: EditorNotice): void {
    for (const listener of this.noticeListeners) listener(notice);
  }

  private set(patch: Partial<EditorSnapshot>): void {
    const next = { ...this.snapshot, ...patch };
    next.canUndo = this.past.length > 0;
    next.canRedo = this.future.length > 0;
    if (patch.draft || patch.saved) next.dirty = !isSame(next.draft, next.saved);
    const { selection, draft } = next;
    const isGone =
      selection?.type === "room"
        ? !draft.rooms.some(({ id }) => id === selection.id)
        : selection && !draft.map.furniture.includes(selection.piece);
    if (isGone) next.selection = null;
    this.snapshot = next;
    for (const listener of this.listeners) listener();
  }

  private commit(
    change: Partial<Layout>,
    patch: Partial<EditorSnapshot> = {},
    series: string | null = null,
  ): void {
    const { draft } = this.snapshot;
    const next = { ...draft, ...change };
    if (isSame(next, draft)) return this.set(patch);
    const continues = series !== null && series === this.series;
    if (!continues) this.past = [...this.past, draft].slice(-UNDO_STEPS);
    this.future = [];
    this.series = series;
    this.set({ ...patch, draft: next });
  }

  undo = (): void => {
    const previous = this.past.at(-1);
    if (!previous) return;
    this.future = [this.snapshot.draft, ...this.future];
    this.past = this.past.slice(0, -1);
    this.series = null;
    this.set({ draft: previous, gesture: null });
  };

  redo = (): void => {
    const [next, ...rest] = this.future;
    if (!next) return;
    this.past = [...this.past, this.snapshot.draft];
    this.future = rest;
    this.series = null;
    this.set({ draft: next, gesture: null });
  };

  discard = (): void => this.commit(this.snapshot.saved, { selection: null });

  markSaved(layout: Layout): void {
    this.past = [];
    this.future = [];
    this.series = null;
    this.set({ saved: layout, draft: layout });
  }

  rebase(saved: Layout): void {
    this.set({ saved });
  }

  roomCreated = (draftId: string, id: string): void => {
    const rename = (layout: Layout): Layout => ({
      ...layout,
      rooms: layout.rooms.map((room) => (room.id === draftId ? { ...room, id } : room)),
    });
    this.past = this.past.map(rename);
    this.future = this.future.map(rename);
    const { saved, selection } = this.snapshot;
    const draft = rename(this.snapshot.draft);
    const created = draft.rooms.filter((room) => room.id === id);
    this.set({
      draft,
      saved: { ...saved, rooms: [...saved.rooms, ...created] },
      ...(selection?.type === "room" && selection.id === draftId ? { selection: { type: "room", id } } : {}),
    });
  };

  setTool = (tool: Tool): void => this.set({ tool, gesture: null, ...(tool === "select" ? {} : { selection: null }) });
  setKind = (kind: string): void => this.set({ kind });
  select = (selection: Selection | null): void => {
    this.series = null;
    this.set({ selection, tool: "select" });
  };
  rename = (name: string): void => this.commit({ name }, {}, "name");
  setTheme = (theme: string): void => this.commit({ map: { ...this.snapshot.draft.map, theme } });
  resize = (width: number, height: number): void =>
    this.commit(resizeFloor(this.snapshot.draft, width, height));

  selectedRoom(): RoomDraft | undefined {
    const { selection, draft } = this.snapshot;
    return selection?.type === "room" ? draft.rooms.find(({ id }) => id === selection.id) : undefined;
  }

  private selectedPiece(): FurniturePiece | undefined {
    const { selection } = this.snapshot;
    return selection?.type === "piece" ? selection.piece : undefined;
  }

  drawRoom = (area: Rect | null): void => {
    if (area && this.snapshot.draft.rooms.length >= MAX_OFFICE_ROOMS) return this.notify("room-limit");
    this.set({ newRoom: area });
  };

  drawRoomAnywhere = (): void => {
    const area = freeArea(this.snapshot.draft.map, this.snapshot.draft.rooms);
    if (area) this.drawRoom(area);
    else this.notify("no-space");
  };

  addRoom(room: RoomDraft, withWalls: boolean): void {
    const { map, rooms } = this.snapshot.draft;
    this.commit(
      { rooms: [...rooms, room], map: withWalls ? wallIn(map, room.bounds) : map },
      { newRoom: null, tool: "select", selection: { type: "room", id: room.id } },
    );
  }

  updateRoom(room: RoomDraft, series?: string): void {
    const { rooms } = this.snapshot.draft;
    this.commit({ rooms: rooms.map((other) => (other.id === room.id ? room : other)) }, {}, series);
  }

  resizeRoom(room: RoomDraft, w: number, h: number): void {
    const { map } = this.snapshot.draft;
    const { x, y } = room.bounds;
    const bounds = {
      x,
      y,
      w: Math.min(map.width - x, Math.max(MIN_ROOM, w)),
      h: Math.min(map.height - y, Math.max(MIN_ROOM, h)),
    };
    this.updateRoom({ ...room, bounds }, "size");
  }

  buildWalls = (room: RoomDraft): void => this.commit({ map: wallIn(this.snapshot.draft.map, room.bounds) });

  turn = (): void => {
    const { tool, draft } = this.snapshot;
    const piece = this.selectedPiece();
    if (tool === "furniture") return this.set({ turned: !this.snapshot.turned });
    if (piece) this.replacePiece(piece, turned(piece), draft.map);
  };

  removeSelected = (): void => {
    const { draft } = this.snapshot;
    const room = this.selectedRoom();
    const piece = this.selectedPiece();
    if (room) this.commit({ rooms: draft.rooms.filter((other) => other !== room) });
    if (piece) {
      const furniture = draft.map.furniture.filter((other) => other !== piece);
      this.commit({ map: { ...draft.map, furniture } });
    }
  };

  nudge(dx: number, dy: number): boolean {
    const room = this.selectedRoom();
    const piece = this.selectedPiece();
    const from = { x: 0, y: 0 };
    const to = { x: dx, y: dy };
    if (room) this.moveRoom({ kind: "move-room", room, from, to }, "nudge");
    else if (piece) {
      const { map } = this.snapshot.draft;
      this.replacePiece(piece, { ...piece, x: piece.x + dx, y: piece.y + dy }, map, "nudge");
    } else return false;
    return true;
  }

  placeInFreeSpot = (): void => {
    const { draft, kind, turned: isTurned } = this.snapshot;
    const piece = freePlace(draft.map, createPiece(kind, draft.map.spawn, isTurned), draft.map.spawn);
    if (!piece) return this.notify("no-space");
    this.commit(
      { map: { ...draft.map, furniture: [...draft.map.furniture, piece] } },
      { tool: "select", selection: { type: "piece", piece } },
    );
  };

  private replacePiece(old: FurniturePiece, piece: FurniturePiece, map: OfficeMap, series?: string): void {
    if (!pieceFits(map, piece, old)) return this.notify("in-the-way");
    const furniture = map.furniture.map((other) => (other === old ? piece : other));
    this.commit({ map: { ...map, furniture } }, { selection: { type: "piece", piece } }, series);
  }

  private moveRoom(gesture: Gesture & { room: RoomDraft }, series?: string): void {
    const { map, rooms } = this.snapshot.draft;
    const { room } = gesture;
    const bounds = areaAfterMove(gesture, map);
    const [dx, dy] = [bounds.x - room.bounds.x, bounds.y - room.bounds.y];
    if (dx === 0 && dy === 0) return;
    const moved = moveContents(map, room.bounds, dx, dy);
    if (!moved) return this.notify("in-the-way");
    this.commit(
      { map: moved, rooms: rooms.map((other) => (other === room ? { ...room, bounds } : other)) },
      {},
      series,
    );
  }

  hover = (tile: Point | null): void => {
    const { hover, tool } = this.snapshot;
    if (tool === "select" && hover === null) return;
    if (!isSame(hover, tile)) this.set({ hover: tool === "select" ? null : tile });
  };

  grab = (tile: Point): boolean => {
    const { tool, draft } = this.snapshot;
    const { map } = draft;
    if (!contains({ x: 0, y: 0, w: map.width, h: map.height }, tile.x, tile.y)) return false;
    const points = { from: tile, to: tile };
    if (tool !== "select") {
      this.series = null;
      this.set({ gesture: { kind: tool, ...points } });
      if (tool === "erase") this.erase(tile);
      return true;
    }
    const room = this.selectedRoom();
    if (room) {
      const { x, y, w, h } = room.bounds;
      if (tile.x === x + w - 1 && tile.y === y + h - 1) {
        this.set({ gesture: { kind: "resize-room", room, ...points } });
        return true;
      }
    }
    const piece = pieceAt(map, tile);
    if (piece) {
      this.set({ selection: { type: "piece", piece }, gesture: { kind: "move-piece", piece, ...points } });
      return true;
    }

    if (!room || !contains(room.bounds, tile.x, tile.y)) return false;
    this.set({ gesture: { kind: "move-room", room, ...points } });
    return true;
  };

  drag = (tile: Point): void => {
    const { gesture, draft } = this.snapshot;
    if (!gesture) return;
    const to = {
      x: Math.max(0, Math.min(draft.map.width - 1, tile.x)),
      y: Math.max(0, Math.min(draft.map.height - 1, tile.y)),
    };
    if (isSame(to, gesture.to)) return;
    this.set({ gesture: { ...gesture, to }, hover: null });
    if (gesture.kind === "erase") this.erase(to);
  };

  tap = (tile: Point): void => {
    if (this.snapshot.tool === "select") this.selectRoomAt(tile);
  };

  drop = (cancelled: boolean): void => {
    const { gesture, draft, kind, turned: isTurned } = this.snapshot;
    if (!gesture) return;
    this.set({ gesture: null });
    if (cancelled || gesture.kind === "erase") return;
    const { from, to } = gesture;
    const { map } = draft;
    const stayed = isSame(from, to);
    switch (gesture.kind) {
      case "room": {
        const area = spanOf(from, to);
        if (area.w >= MIN_ROOM && area.h >= MIN_ROOM) this.drawRoom(area);
        else this.notify("small-room");
        return;
      }
      case "wall":
        return this.commit({ map: addWall(map, straightLine(from, to)) });
      case "arrival":
        if (mayArriveAt(map, to)) this.commit({ map: { ...map, spawn: to } });
        else this.notify("blocked-arrival");
        return;
      case "furniture": {
        const piece = createPiece(kind, to, isTurned);
        if (!pieceFits(map, piece)) return this.notify("in-the-way");
        return this.commit({ map: { ...map, furniture: [...map.furniture, piece] } });
      }
      case "move-piece":
        if (!stayed) this.replacePiece(gesture.piece, pieceAfterMove(gesture), map);
        return;
      case "move-room":

        if (stayed) this.selectRoomAt(to);
        else this.moveRoom(gesture);
        return;
      case "resize-room":
        if (!stayed) this.updateRoom({ ...gesture.room, bounds: areaAfterResize(gesture) });
    }
  };

  private selectRoomAt(tile: Point): void {
    const room = roomAt(this.snapshot.draft.rooms, tile.x, tile.y);
    this.select(room ? { type: "room", id: room.id } : null);
  }

  private erase(tile: Point): void {
    this.commit({ map: eraseAt(this.snapshot.draft.map, tile) }, {}, "erase");
  }
}
