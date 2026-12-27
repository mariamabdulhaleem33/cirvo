import { Container, Graphics, type Renderer } from "pixi.js";
import { TILE } from "../art/svg";
import type { MeetingClient } from "../media/MeetingClient";
import type { OfficeRoom, Point } from "../types";
import { HEARING_TILES, type WorldClient, type WorldSnapshot } from "../world/WorldClient";
import { roomAt } from "../world/grid";
import { MapLayer } from "./MapLayer";
import {
  ALONE,
  PersonSprite,
  SILENT,
  feetOn,
  type NameBox,
  type PersonVoice,
  type Spot,
} from "./PersonSprite";
import { paletteOf } from "./palette";
import { createRenderer } from "./renderer";
import { Viewport } from "./Viewport";

export interface SceneEvents {
  person: (id: string | null) => void;
  closedRoom: (room: OfficeRoom) => void;

  following: (following: boolean) => void;
}

const STRIP_HALF = 54;

const HIGHEST_NAME = 5;

export class OfficeScene {
  private readonly renderer: Renderer;
  private readonly host: HTMLElement;
  private readonly world: WorldClient;
  private readonly meeting: MeetingClient;
  private readonly events: SceneEvents;

  private readonly stage = new Container();
  private readonly camera = new Container();
  private readonly rings = new Container();
  private readonly marks = new Graphics();
  private readonly sorted = new Container();
  private readonly tags = new Container();
  private readonly layer: MapLayer;
  private readonly viewport: Viewport;
  private readonly people = new Map<string, PersonSprite>();
  private readonly resizing: ResizeObserver;
  private readonly unsubscribe: (() => void)[];

  private drawn: Pick<WorldSnapshot, "map" | "rooms"> = { map: null, rooms: [] };
  private voices = new Map<string, PersonVoice>();
  private lower = 0;
  private hovered: Point | null = null;
  private marksKey = "";
  private following = true;
  private dirty = true;
  private namesMoving = false;
  private frame = 0;
  private lastFrame = 0;

  static async create(
    host: HTMLElement,
    world: WorldClient,
    meeting: MeetingClient,
    events: SceneEvents,
  ): Promise<OfficeScene> {
    return new OfficeScene(await createRenderer(host), host, world, meeting, events);
  }

  private constructor(
    renderer: Renderer,
    host: HTMLElement,
    world: WorldClient,
    meeting: MeetingClient,
    events: SceneEvents,
  ) {
    this.renderer = renderer;
    this.host = host;
    this.world = world;
    this.meeting = meeting;
    this.events = events;

    this.sorted.sortableChildren = true;
    this.layer = new MapLayer(this.sorted, this.touch);
    this.camera.addChild(
      this.layer.ground,
      this.rings,
      this.marks,
      this.sorted,
      this.layer.above,
      this.tags,
    );
    this.stage.addChild(this.camera);

    const { canvas } = renderer;
    host.append(canvas);
    this.viewport = new Viewport(canvas, this.camera, {
      tap: (point) => this.pick(point),
      hover: (point) => this.hover(point),
      panned: () => this.setFollowing(false),
      changed: () => this.rescale(),
    });

    this.resizing = new ResizeObserver(() => this.resize());
    this.resizing.observe(host);
    this.unsubscribe = [world.subscribe(this.sync), meeting.subscribe(this.syncVoices)];
    this.resize();
    this.syncVoices();
    this.sync();
    this.frame = requestAnimationFrame(this.tick);
  }

  destroy(): void {
    cancelAnimationFrame(this.frame);
    this.resizing.disconnect();
    for (const unsubscribe of this.unsubscribe) unsubscribe();
    this.viewport.destroy();
    this.layer.destroy();
    this.stage.destroy({ children: true });
    this.renderer.canvas.remove();
    this.renderer.destroy();
  }

  zoomBy(factor: number): void {
    this.viewport.zoomBy(factor);
  }

  recenter(): void {
    this.setFollowing(true);
  }

  private setFollowing(following: boolean): void {
    if (this.following === following) return;
    this.following = following;
    this.touch();
    this.events.following(following);
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.host;
    this.renderer.resize(Math.max(1, clientWidth), Math.max(1, clientHeight));
    this.viewport.resize(clientWidth, clientHeight);

    this.draw();
  }

  private rescale(): void {
    const scale = 1 / Math.max(0.7, this.viewport?.zoom ?? 1);
    this.layer.setLabelScale(scale);
    for (const tag of this.tags.children) tag.scale.set(scale);
    this.touch();
  }

  private touch = (): void => {
    this.dirty = true;
  };

  private sync = (): void => {
    const { map, rooms } = this.world.getSnapshot();
    if (map && (map !== this.drawn.map || rooms !== this.drawn.rooms)) {
      const first = this.drawn.map === null;
      this.drawn = { map, rooms };
      this.renderer.background.color = paletteOf(map.theme).backdrop;
      this.layer.draw(map, rooms);
      this.viewport.setBounds(map.width * TILE, map.height * TILE);
      const { self } = this.world;
      if (first && self) this.viewport.centerOn(feetOn(self));
    }
    this.touch();
  };

  private syncVoices = (): void => {
    const { people } = this.meeting.getSnapshot();
    this.lower = people.some((person) => !person.local || person.camera) ? STRIP_HALF : 0;
    this.voices = new Map(
      people.map((person) => [
        person.id,
        {
          speaking: person.speaking,
          together: !person.local,
          hand: person.hand !== null,
        },
      ]),
    );
    this.touch();
  };

  private personAt(point: Point): string | null {

    for (const [id, sprite] of this.people) if (sprite.nameCovers(point)) return id;
    let found: string | null = null;
    let depth = -Infinity;
    for (const [id, sprite] of this.people) {
      if (sprite.position.y > depth && sprite.covers(point)) {
        found = id;
        depth = sprite.position.y;
      }
    }
    return found;
  }

  private pick(point: Point): void {
    const person = this.personAt(point);
    this.events.person(person);
    if (person) return;
    const tile = { x: Math.floor(point.x / TILE), y: Math.floor(point.y / TILE) };
    const room = roomAt(this.drawn.rooms, tile.x, tile.y);
    if (room && !room.canEnter) return this.events.closedRoom(room);
    this.world.walkTo(tile);
    this.setFollowing(true);
  }

  private hover(point: Point | null): void {
    const { map } = this.drawn;
    const tile = point && { x: Math.floor(point.x / TILE), y: Math.floor(point.y / TILE) };
    const inside = tile && map && tile.x >= 0 && tile.y >= 0 && tile.x < map.width && tile.y < map.height;
    this.hovered = inside ? tile : null;
    this.renderer.canvas.style.cursor = point && (inside || this.personAt(point)) ? "pointer" : "default";
    this.touch();
  }

  private tick = (now: number): void => {
    this.frame = requestAnimationFrame(this.tick);
    const ms = Math.min(100, now - (this.lastFrame || now));
    this.lastFrame = now;
    if (this.update(ms) || this.dirty) this.draw();
  };

  private draw(): void {
    this.dirty = false;
    this.renderer.render(this.stage);
  }

  private update(ms: number): boolean {
    const { players, self } = this.world;
    let moving = false;
    for (const [id, sprite] of this.people) {
      if (players.has(id)) continue;
      sprite.destroy();
      this.people.delete(id);
      moving = true;
    }
    for (const player of players.values()) {
      let sprite = this.people.get(player.id);
      if (!sprite) {
        sprite = new PersonSprite(player, player.id === self?.id, this.touch);
        this.people.set(player.id, sprite);
        this.rings.addChild(sprite.ring);
        this.sorted.addChild(sprite.body);
        this.tags.addChild(sprite.tag);
        this.rescale();
      }
    }
    const spots = this.spots(ms);
    for (const [id, sprite] of this.people) {
      const player = players.get(id)!;
      if (sprite.update(player, this.voices.get(id) ?? SILENT, spots.get(id) ?? ALONE, ms)) moving = true;
    }
    if (moving || this.dirty || this.namesMoving) this.namesMoving = this.placeNames(ms);
    const me = self && this.people.get(self.id);
    if (me && this.following && this.viewport.follow(me.position, ms, this.lower)) moving = true;
    this.drawMarks(me?.position);
    return moving || this.namesMoving;
  }

  private placeNames(ms: number): boolean {
    const placed: NameBox[] = [];
    let moving = false;

    const frontFirst = [...this.people].sort(
      ([a, one], [b, other]) =>
        other.position.y - one.position.y || one.position.x - other.position.x || (a < b ? -1 : 1),
    );
    for (const [, sprite] of frontFirst) {
      const { left, right, top, bottom } = sprite.nameBox();
      const highest = (bottom - top) * HIGHEST_NAME;
      const inTheWay = placed.filter((box) => box.left < right && box.right > left);
      let lift = 0;
      for (;;) {
        const box = inTheWay.find((other) => bottom - lift > other.top && top - lift < other.bottom);
        if (!box || lift >= highest) break;
        lift = bottom - box.top + 1;
      }
      placed.push({ left, right, top: top - lift, bottom: bottom - lift });
      if (sprite.liftName(lift, ms)) moving = true;
    }
    return moving;
  }

  private spots(ms: number): Map<string, Spot> {
    const tiles = new Map<string, string[]>();
    for (const [id, sprite] of this.people) {
      const tile = sprite.standingOn(this.world.players.get(id)!, ms);
      if (tile) tiles.set(tile, [...(tiles.get(tile) ?? []), id]);
    }
    const spots = new Map<string, Spot>();
    for (const ids of tiles.values()) {
      if (ids.length < 2) continue;
      ids.sort().forEach((id, index) => spots.set(id, { index, count: ids.length }));
    }
    return spots;
  }

  private drawMarks(me: Point | undefined): void {
    const { goal } = this.world;
    const open = this.world.getSnapshot().roomId === null && this.meeting.getSnapshot().phase === "live";
    const key = JSON.stringify([open && me, goal, this.hovered]);
    if (key === this.marksKey) return;
    this.marksKey = key;
    this.marks.clear();
    if (open && me) {
      this.marks
        .circle(me.x, me.y - TILE / 2 + 9, (HEARING_TILES + 0.5) * TILE)
        .fill({ color: "#7e68ff", alpha: 0.07 })
        .stroke({ width: 2, color: "#7e68ff", alpha: 0.35 });
    }
    if (this.hovered && !goal) {
      this.marks
        .roundRect(this.hovered.x * TILE + 3, this.hovered.y * TILE + 3, TILE - 6, TILE - 6, 8)
        .stroke({ width: 2, color: "#4f3fe3", alpha: 0.5 });
    }
    if (goal) {
      const { x, y } = feetOn(goal);
      this.marks
        .ellipse(x, y, 15, 7)
        .fill({ color: "#4f3fe3", alpha: 0.25 })
        .stroke({ width: 2.5, color: "#4f3fe3" });
    }
    this.touch();
  }
}
