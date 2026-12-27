import { Container, Graphics, Sprite, Texture, TilingSprite } from "pixi.js";
import { FLOORS, PATTERN, floorMarkup, gridMarkup } from "../art/floors";
import { furnitureArt, type Facing } from "../art/furniture";
import { TILE, svgMarkup } from "../art/svg";
import type { FurniturePiece, OfficeMap, OfficeRoom, Rect } from "../types";
import { overlaps } from "../world/grid";
import { createLabel } from "./labels";
import { paletteOf, type Palette } from "./palette";
import { svgTexture } from "./textures";

const WALL = 26;
const ART_SCALE = 2;

const SEATS = new Set(["chair", "armchair", "sofa"]);
const FACED = new Set(["desk", "meeting_table", "coffee_table", "rug", "whiteboard"]);
const AHEAD: Record<Facing, readonly [number, number]> = {
  down: [0, 1],
  up: [0, -1],
  right: [1, 0],
  left: [-1, 0],
};

function facingOf(piece: FurniturePiece, all: readonly FurniturePiece[]): Facing {
  if (!SEATS.has(piece.kind)) return "down";
  const options: Facing[] =
    piece.w > piece.h ? ["down", "up"] : piece.h > piece.w ? ["right", "left"] : ["down", "up", "right", "left"];
  let best = options[0];
  let bestScore = 0;
  for (const option of options) {
    const [dx, dy] = AHEAD[option];
    for (let distance = 1; distance <= 3; distance++) {
      const ahead = { ...piece, x: piece.x + dx * distance, y: piece.y + dy * distance };
      const seen = all.find((other) => other !== piece && FACED.has(other.kind) && overlaps(ahead, other));
      if (!seen || overlaps(piece, seen)) continue;
      const score = 4 - distance;
      if (score > bestScore) [best, bestScore] = [option, score];
      break;
    }
  }
  return best;
}

export class MapLayer {
  readonly ground = new Container();
  readonly above = new Container();
  private readonly sorted: Container;
  private readonly changed: () => void;
  private standing: Container[] = [];
  private labels: Container[] = [];
  private labelScale = 1;
  private version = 0;

  constructor(sorted: Container, changed: () => void) {
    this.sorted = sorted;
    this.changed = changed;
  }

  draw(map: OfficeMap, rooms: readonly OfficeRoom[]): void {
    this.version++;
    for (const layer of [this.ground, this.above]) {
      for (const child of layer.removeChildren()) child.destroy({ children: true });
    }
    for (const child of this.standing) child.destroy({ children: true });
    this.standing = [];
    this.labels = [];

    const palette = paletteOf(map.theme);
    this.building(map);
    this.floor({ x: 0, y: 0, w: map.width, h: map.height }, gridMarkup(palette.floor, palette.floorLine));

    for (const room of [...rooms].reverse()) this.room(room, palette);
    this.walls(map, palette);
    for (const piece of map.furniture) this.furniture(piece, facingOf(piece, map.furniture));
    this.setLabelScale(this.labelScale);
    this.changed();
  }

  setLabelScale(scale: number): void {
    this.labelScale = scale;
    for (const label of this.labels) label.scale.set(scale);
  }

  private building(map: OfficeMap): void {
    const [w, h] = [map.width * TILE, map.height * TILE];
    this.ground.addChild(
      new Graphics()
        .roundRect(-14, -14, w + 28, h + 40, 22)
        .fill({ color: "#000000", alpha: 0.22 })
        .roundRect(-8, -8, w + 16, h + 16, 14)
        .fill({ color: "#ffffff", alpha: 0.5 }),
    );
  }

  private floor(area: Rect, markup: string): void {
    const sprite = new TilingSprite({
      texture: Texture.EMPTY,
      width: area.w * TILE,
      height: area.h * TILE,
    });
    sprite.position.set(area.x * TILE, area.y * TILE);
    sprite.tilePosition.set(-((area.x * TILE) % PATTERN), -((area.y * TILE) % PATTERN));
    this.ground.addChild(sprite);
    this.paint(sprite, markup);
  }

  private paint(sprite: Sprite | TilingSprite, markup: string): void {
    const { version } = this;
    void svgTexture(markup, ART_SCALE).then((texture) => {
      if (version !== this.version || sprite.destroyed) return;
      sprite.texture = texture;
      this.changed();
    });
  }

  private room(room: OfficeRoom, palette: Palette): void {
    const { x, y, w, h } = room.bounds;
    const floor = FLOORS.find((kind) => kind === room.floor);
    this.floor(room.bounds, floor ? floorMarkup(floor) : gridMarkup(palette.room, palette.roomLine));
    this.ground.addChild(
      new Graphics()
        .roundRect(x * TILE + 1.5, y * TILE + 1.5, w * TILE - 3, h * TILE - 3, 8)
        .stroke({ width: 3, color: palette.roomEdge, alpha: 0.75 }),
    );
    if (!room.canEnter) {
      this.above.addChild(
        new Graphics()
          .roundRect(x * TILE, y * TILE - WALL, w * TILE, h * TILE + WALL, 8)
          .fill({ color: "#0b0d26", alpha: 0.5 }),
      );
    }
    const label = createLabel(room.name, {
      fill: room.canEnter ? "#1c2050" : "#8f1d2c",
      locked: room.privacy === "private" || !room.canEnter,
    });
    label.position.set((x + w / 2) * TILE, y * TILE + 2);
    this.labels.push(label);
    this.above.addChild(label);
  }

  private walls(map: OfficeMap, palette: Palette): void {
    const solid = new Uint8Array(map.width * map.height);
    for (const wall of map.obstacles) {
      for (let y = Math.max(0, wall.y); y < Math.min(map.height, wall.y + wall.h); y++) {
        for (let x = Math.max(0, wall.x); x < Math.min(map.width, wall.x + wall.w); x++) {
          solid[y * map.width + x] = 1;
        }
      }
    }
    const isWall = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < map.width && y < map.height && solid[y * map.width + x] === 1;

    const shadows = new Graphics();
    for (let y = 0; y < map.height; y++) {
      const strip = new Graphics();
      let used = false;
      for (let x = 0; x < map.width; x++) {
        if (!isWall(x, y)) continue;
        used = true;
        const [left, top] = [x * TILE, y * TILE - WALL];
        strip.rect(left, top, TILE, TILE).fill(palette.wallTop);
        if (!isWall(x, y + 1)) {
          strip
            .rect(left, top + TILE, TILE, WALL)
            .fill(palette.wallFront)
            .rect(left, top + TILE, TILE, 3)
            .fill({ color: "#ffffff", alpha: 0.35 })
            .rect(left, top + TILE + WALL - 4, TILE, 4)
            .fill({ color: "#0b0d26", alpha: 0.14 });
          shadows.rect(left, (y + 1) * TILE, TILE, 9).fill({ color: "#0b0d26", alpha: 0.13 });
        }
        const edge = { color: palette.wallFront, alpha: 0.55 };
        if (!isWall(x, y - 1)) strip.rect(left, top, TILE, 2).fill(edge);
        if (!isWall(x - 1, y)) strip.rect(left, top, 2, TILE).fill(edge);
        if (!isWall(x + 1, y)) strip.rect(left + TILE - 2, top, 2, TILE).fill(edge);
      }
      if (used) this.stand(strip, (y + 1) * TILE);
      else strip.destroy();
    }
    this.ground.addChild(shadows);
  }

  private furniture(piece: FurniturePiece, facing: Facing): void {
    const art = furnitureArt(piece, facing);
    const sprite = new Sprite(Texture.EMPTY);
    sprite.position.set(piece.x * TILE + art.offsetX, piece.y * TILE + art.offsetY);
    if (piece.kind === "rug") this.ground.addChild(sprite);
    else {
      const bottom = (piece.y + piece.h) * TILE;

      const behind = piece.kind === "chair" && facing !== "up";
      this.stand(sprite, behind ? bottom - TILE : bottom);
    }
    this.paint(sprite, svgMarkup(art.width, art.height, art.body, ART_SCALE));
  }

  private stand(child: Container, depth: number): void {
    child.zIndex = depth;
    this.standing.push(child);
    this.sorted.addChild(child);
  }

  destroy(): void {
    this.version++;
    this.ground.destroy({ children: true });
    this.above.destroy({ children: true });
  }
}
