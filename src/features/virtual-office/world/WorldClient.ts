import type {
  AvatarLook,
  Direction,
  OfficeMap,
  OfficeRoom,
  Player,
  Point,
  PresenceStatus,
} from "../types";
import { STEP, WalkGrid, roomAt } from "./grid";
import { parseServerMessage, type ClientMessage, type ServerMessage } from "./protocol";

export const STEP_MS = 110;

export const HEARING_TILES = 5;

const RETRY_SECONDS = [2, 4, 8, 16, 30];
const UNREACHABLE_AFTER = 2;

const STATUS_GAP_MS = 1100;

const SETTLED_MS = 1000;

export interface WorldTicket {
  token: string;
  url: string;
}

export interface OfficePlan {
  map: OfficeMap;
  rooms: OfficeRoom[];
  self: Player;
}

type WorldPhase = "connecting" | "online" | "alone" | "reconnecting" | "ended";
export type WorldEndReason = "other-tab" | "full" | "unavailable" | "refused";

export interface Person {
  id: string;
  name: string;
  role: string;
  guest: boolean;
  avatar: AvatarLook | null;
  status: PresenceStatus;

  roomId: string | null;
}

export interface WorldSnapshot {
  phase: WorldPhase;
  end: { reason: WorldEndReason; message?: string } | null;
  selfId: string | null;
  map: OfficeMap | null;
  rooms: readonly OfficeRoom[];
  people: readonly Person[];
  roomId: string | null;

  arriving: boolean;

  unreachable: boolean;
}

function socketAddress(serverUrl: string, workspaceId: string): string {
  const url = import.meta.env.DEV
    ? new URL("/world", window.location.origin)
    : new URL(serverUrl);
  if (import.meta.env.DEV) {
    url.protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  }
  url.searchParams.set("ws", workspaceId);
  return url.toString();
}

export class WorldClient {

  readonly players = new Map<string, Player>();

  goal: Point | null = null;

  private readonly workspaceId: string;
  private readonly getTicket: () => Promise<WorldTicket>;

  private readonly getPlan: (() => Promise<OfficePlan>) | null;

  private destination: string | null;
  private readonly listeners = new Set<() => void>();
  private readonly known = new Map<string, Person>();
  private snapshot: WorldSnapshot = {
    phase: "connecting",
    end: null,
    selfId: null,
    map: null,
    rooms: [],
    people: [],
    roomId: null,
    arriving: false,
    unreachable: false,
  };

  private visit = 0;
  private socket: WebSocket | null = null;
  private attempt = 0;
  private retries = 0;
  private refusals = 0;
  private retryTimer: number | undefined;

  private grid: WalkGrid | null = null;
  private held: Direction[] = [];
  private tapped: Direction | null = null;
  private route: Direction[] = [];
  private walkTimer: number | undefined;
  private steppedAt = 0;
  private confirmed: Point | null = null;

  private status: PresenceStatus = "available";
  private statusSentAt = 0;
  private statusTimer: number | undefined;

  constructor(
    workspaceId: string,
    getTicket: () => Promise<WorldTicket>,
    getPlan: (() => Promise<OfficePlan>) | null,
    destination: string | null = null,
  ) {
    this.workspaceId = workspaceId;
    this.getTicket = getTicket;
    this.getPlan = getPlan;
    this.destination = destination;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): WorldSnapshot => this.snapshot;

  get self(): Player | undefined {
    return this.players.get(this.snapshot.selfId ?? "");
  }

  connect(): void {
    window.addEventListener("online", this.retryNow);
    window.addEventListener("offline", this.dropped);
    this.visit++;
    this.retries = 0;
    this.refusals = 0;
    this.publish({ phase: "connecting", end: null, unreachable: false });
    void this.open();
  }

  disconnect(): void {
    window.removeEventListener("online", this.retryNow);
    window.removeEventListener("offline", this.dropped);
    this.visit++;
    this.release();
  }

  rejoin(): void {
    if (this.snapshot.phase === "alone") return void this.openAlone();
    this.release();
    this.publish({ phase: "reconnecting" });
    void this.open();
  }

  private release(): void {
    this.attempt++;
    window.clearTimeout(this.retryTimer);
    window.clearTimeout(this.statusTimer);
    this.stopWalking();
    const socket = this.socket;
    this.socket = null;
    socket?.close(1000);
  }

  retryNow = (): void => {
    const { phase } = this.snapshot;
    if (phase !== "reconnecting" && phase !== "alone") return;
    window.clearTimeout(this.retryTimer);
    this.publish({ unreachable: false });
    void this.open();
  };

  private dropped = (): void => {
    this.socket?.close();
  };

  private async open(): Promise<void> {
    const attempt = ++this.attempt;

    const previous = this.socket;
    this.socket = null;
    previous?.close();
    let ticket: WorldTicket;
    try {
      ticket = await this.getTicket();
    } catch (error) {
      if (attempt === this.attempt) this.ticketFailed(error);
      return;
    }
    if (attempt !== this.attempt) return;

    const socket = new WebSocket(socketAddress(ticket.url, this.workspaceId));
    this.socket = socket;
    socket.onopen = () => socket.send(JSON.stringify({ t: "auth", token: ticket.token }));
    socket.onmessage = (event: MessageEvent<unknown>) => {
      const message = parseServerMessage(String(event.data));
      if (message && this.socket === socket) this.receive(message);
    };
    socket.onclose = (event) => {
      if (this.socket === socket) this.closed(event.code);
    };
  }

  private ticketFailed(error: unknown): void {
    const { status = 0, message } = (error ?? {}) as { status?: number; message?: string };
    const temporary = status === 0 || status === 419 || status === 429 || status >= 500;
    if (temporary) this.retryLater();
    else this.finish(status === 404 ? "unavailable" : "refused", message);
  }

  private closed(code: number): void {
    this.socket = null;
    if (code === 4001) return this.finish("other-tab");
    if (code === 4003) return this.finish("full");
    if (code === 4404) return this.finish("unavailable");

    if (code === 4403 && ++this.refusals > 1) return this.finish("refused");
    this.retryLater();
  }

  private retryLater(): void {
    const seconds = RETRY_SECONDS[Math.min(this.retries++, RETRY_SECONDS.length - 1)];
    window.clearTimeout(this.retryTimer);
    this.retryTimer = window.setTimeout(() => void this.open(), seconds * 1000);

    const unreachable = this.retries >= UNREACHABLE_AFTER;
    if (this.snapshot.phase === "alone") return this.publish({ unreachable });
    this.stopWalking();
    this.publish({ phase: "reconnecting", unreachable });
    if (unreachable || !this.snapshot.map) void this.openAlone();
  }

  private async openAlone(): Promise<void> {
    const { visit } = this;
    const plan = await this.getPlan?.().catch(() => null);
    const { phase } = this.snapshot;
    if (!plan || visit !== this.visit || (phase !== "reconnecting" && phase !== "alone")) return;
    const before = this.self;
    const place = before && { x: before.x, y: before.y, dir: before.dir };
    this.players.clear();
    this.players.set(plan.self.id, { ...plan.self, status: this.status, ...place });
    this.grid = new WalkGrid(plan.map, plan.rooms);
    this.snapshot = { ...this.snapshot, selfId: plan.self.id };
    this.refresh({ phase: "alone", map: plan.map, rooms: plan.rooms });
    if (!before) this.findPlace();
  }

  private finish(reason: WorldEndReason, message?: string): void {
    this.release();
    this.players.clear();
    this.refresh({ phase: "ended", end: { reason, message }, arriving: false });
  }

  private send(message: ClientMessage): void {
    if (this.snapshot.phase !== "online" || this.socket?.readyState !== WebSocket.OPEN) return;
    this.socket.send(JSON.stringify(message));
  }

  private receive(message: ServerMessage): void {
    switch (message.t) {
      case "welcome": {
        const before = this.self && { x: this.self.x, y: this.self.y };
        this.stopWalking();
        this.retries = 0;
        this.refusals = 0;
        this.players.clear();
        for (const player of message.players) this.players.set(player.id, player);
        this.grid = new WalkGrid(message.map, message.rooms);
        this.confirmed = null;
        this.snapshot = { ...this.snapshot, selfId: message.self };
        this.refresh({
          phase: "online",
          map: message.map,
          rooms: message.rooms,
          arriving: true,
          unreachable: false,
        });

        if (before) this.walkTo(before);
        else this.findPlace();
        if (this.walkTimer === undefined) this.publish({ arriving: false });
        if (this.status !== "available") this.sendStatus();
        return;
      }
      case "layout":
        this.grid = new WalkGrid(message.map, message.rooms);
        this.stopWalking();
        return this.refresh({ map: message.map, rooms: message.rooms });
      case "join":
        if (message.player.id !== this.snapshot.selfId) {
          this.players.set(message.player.id, message.player);
        }
        return this.refresh();
      case "leave":
        this.players.delete(message.id);
        return this.refresh();
      case "status": {
        const player = this.players.get(message.id);
        if (player && message.id !== this.snapshot.selfId) player.status = message.status;
        return this.refresh();
      }
      case "correct": {
        const self = this.self;
        if (!self) return;
        this.confirmed = { x: message.x, y: message.y };
        if (self.x === message.x && self.y === message.y) return;
        self.x = message.x;
        self.y = message.y;
        this.stopWalking();
        return this.refresh();
      }
      case "state":
        for (const move of message.moves) {
          if (move.id === this.snapshot.selfId) this.confirmed = { x: move.x, y: move.y };
          const player = this.players.get(move.id);
          if (!player || move.id === this.snapshot.selfId) continue;
          player.x = move.x;
          player.y = move.y;
          player.dir = move.dir;
        }
        this.settle();
        return this.refresh();
    }
  }

  private settle(): void {
    const { self, confirmed } = this;
    if (!self || !confirmed || this.walkTimer !== undefined) return;
    if (performance.now() - this.steppedAt < SETTLED_MS) return;
    self.x = confirmed.x;
    self.y = confirmed.y;
  }

  hold(direction: Direction): void {
    if (this.held.at(-1) === direction) return;
    this.held = [...this.held.filter((other) => other !== direction), direction];

    this.tapped = direction;
    this.route = [];
    this.goal = null;
    if (this.snapshot.arriving) this.publish({ arriving: false });
    this.startWalking();
  }

  letGo(direction?: Direction): void {
    this.held = direction ? this.held.filter((other) => other !== direction) : [];
  }

  walkTo(goal: Point, accept?: (x: number, y: number) => boolean): boolean {
    const { self, grid } = this;
    if (!self || !grid) return false;
    return this.follow(grid.path(self, goal, accept)) || !accept || accept(self.x, self.y);
  }

  private follow(route: Direction[]): boolean {
    const { self } = this;
    if (!self || route.length === 0) return false;
    this.route = route;
    const goal = { x: self.x, y: self.y };
    for (const direction of route) {
      goal.x += STEP[direction][0];
      goal.y += STEP[direction][1];
    }
    this.goal = goal;
    this.startWalking();
    return true;
  }

  enterRoom(roomId: string): boolean {
    const { rooms } = this.snapshot;
    const room = rooms.find((candidate) => candidate.id === roomId);
    if (!room?.canEnter) return false;
    if (this.snapshot.roomId === roomId) return true;
    const { x, y, w, h } = room.bounds;
    return this.walkTo(
      { x: x + (w >> 1), y: y + (h >> 1) },
      (tx, ty) => roomAt(rooms, tx, ty)?.id === roomId && this.isFree(tx, ty),
    );
  }

  leaveRoom(): boolean {
    const { self, grid } = this;
    if (!self || !grid) return false;
    const { rooms } = this.snapshot;
    return this.follow(
      grid.nearest(self, (x, y) => !roomAt(rooms, x, y) && this.isFree(x, y)),
    );
  }

  private findPlace(): void {
    const { destination } = this;
    this.destination = null;
    if (destination && this.enterRoom(destination)) return;

    const { rooms, roomId } = this.snapshot;
    if (rooms.some((room) => room.id === roomId && !room.canEnter)) this.leaveRoom();
  }

  approach(personId: string): boolean {
    const person = this.players.get(personId);
    if (!person) return false;
    const { rooms } = this.snapshot;
    const place = roomAt(rooms, person.x, person.y)?.id;
    return this.walkTo(
      person,
      (x, y) => roomAt(rooms, x, y)?.id === place && this.isFree(x, y),
    );
  }

  private isFree(x: number, y: number): boolean {
    for (const player of this.players.values()) {
      if (player.x === x && player.y === y && player.id !== this.snapshot.selfId) return false;
    }
    return true;
  }

  private startWalking(): void {
    if (this.walkTimer !== undefined) return;
    this.walkTimer = window.setInterval(() => this.walk(), STEP_MS);
    this.walk();
  }

  private stopWalking(): void {
    window.clearInterval(this.walkTimer);
    this.walkTimer = undefined;
    this.held = [];
    this.tapped = null;
    this.route = [];
    this.goal = null;
    if (this.snapshot.arriving) this.publish({ arriving: false });
  }

  private walk(): void {
    const direction = this.held.at(-1) ?? this.tapped ?? this.route.shift();
    this.tapped = null;
    if (direction) this.step(direction);
    else this.stopWalking();
  }

  private step(direction: Direction): void {
    const self = this.self;
    if (!self || !this.grid || this.snapshot.phase === "reconnecting") return;
    const x = self.x + STEP[direction][0];
    const y = self.y + STEP[direction][1];
    const open = this.grid.canStep(self, x, y);

    if (!open && self.dir === direction) return;
    self.dir = direction;
    if (open) {
      self.x = x;
      self.y = y;
    }
    this.steppedAt = performance.now();
    this.send({ t: "move", dir: direction });
    this.refresh();
  }

  earshot(): Map<string, number> {
    const near = new Map<string, number>();
    const { self } = this;
    if (!self || this.snapshot.roomId !== null) return near;
    for (const player of this.players.values()) {
      if (player.id === self.id || roomAt(this.snapshot.rooms, player.x, player.y)) continue;
      const distance = Math.hypot(player.x - self.x, player.y - self.y);
      if (distance <= HEARING_TILES) near.set(player.id, distance);
    }
    return near;
  }

  setStatus(status: PresenceStatus): void {
    this.status = status;
    if (this.self) this.self.status = status;
    this.refresh();
    this.sendStatus();
  }

  private sendStatus(): void {
    window.clearTimeout(this.statusTimer);
    if (this.self) this.self.status = this.status;
    const wait = this.statusSentAt + STATUS_GAP_MS - performance.now();
    this.statusTimer = window.setTimeout(
      () => {
        this.statusSentAt = performance.now();
        this.send({ t: "status", status: this.status });
      },
      Math.max(0, wait),
    );
  }

  private publish(patch: Partial<WorldSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) listener();
  }

  private refresh(patch: Partial<WorldSnapshot> = {}): void {
    const rooms = patch.rooms ?? this.snapshot.rooms;
    let changed = Object.keys(patch).length > 0;
    for (const player of this.players.values()) {
      const roomId = roomAt(rooms, player.x, player.y)?.id ?? null;
      const before = this.known.get(player.id);
      if (
        before &&
        before.roomId === roomId &&
        before.status === player.status &&
        before.name === player.name &&
        before.avatar === player.avatar
      ) {
        continue;
      }
      const { id, name, role, guest, avatar, status } = player;
      this.known.set(id, { id, name, role, guest, avatar, status, roomId });
      changed = true;
    }
    for (const id of this.known.keys()) {
      if (this.players.has(id)) continue;
      this.known.delete(id);
      changed = true;
    }
    if (!changed) return;
    this.publish({
      ...patch,
      people: [...this.known.values()],
      roomId: this.known.get(this.snapshot.selfId ?? "")?.roomId ?? null,
    });
  }
}
