import { Container, Graphics, Sprite, Text, Texture } from "pixi.js";
import { AVATAR_HEIGHT, avatarMarkup, type AvatarView } from "../art/avatar";
import { TILE } from "../art/svg";
import { lookOf, type Look } from "../look";
import type { Direction, Player, Point } from "../types";
import { STEP_MS } from "../world/WorldClient";
import { createLabel } from "./labels";
import { ACCENT, STATUS_COLORS, VOICE } from "./palette";
import { svgTexture } from "./textures";

const ART_SCALE = 3;

const SPEED = TILE / (STEP_MS * 1.06);

const JUMP = TILE * 4;

const STANDING_MS = 250;

const NAME_MS = 90;

const HAND_HEIGHT = 25;

export interface Spot {
  index: number;
  count: number;
}

export const ALONE: Spot = { index: 0, count: 1 };

const VIEW: Record<Direction, AvatarView> = {
  down: "front",
  up: "back",
  left: "side",
  right: "side",
};

export interface PersonVoice {
  speaking: boolean;

  together: boolean;
  hand: boolean;
}

export interface NameBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export const SILENT: PersonVoice = { speaking: false, together: false, hand: false };

export function feetOn(tile: Point): Point {
  return { x: (tile.x + 0.5) * TILE, y: (tile.y + 1) * TILE - 9 };
}

export class PersonSprite {
  readonly body = new Container();
  readonly ring = new Graphics();
  readonly tag = new Container();
  position: Point;
  private readonly changed: () => void;
  private readonly isSelf: boolean;
  private readonly figure = new Sprite(Texture.EMPTY);
  private readonly feet = new Graphics();
  private look: Look;
  private lookKey = "";
  private view: AvatarView | null = null;
  private tagKey = "";
  private nameSize = { width: 0, height: 0, hand: 0 };

  private lift = 0;
  private ringKey = "";
  private stride = 0;
  private tile = "";
  private still = 0;

  constructor(player: Player, isSelf: boolean, changed: () => void) {
    this.isSelf = isSelf;
    this.changed = changed;
    this.look = lookOf(player.id, player.avatar);
    this.position = feetOn(player);
    this.figure.anchor.set(0.5, 1);
    const shadow = new Graphics().ellipse(0, 1, 15, 5.5).fill({ color: "#0b0d26", alpha: 0.24 });
    this.body.addChild(shadow, this.feet, this.figure);
    this.placeFeet(0);
  }

  standingOn(player: Player, ms: number): string | null {
    const tile = `${player.x},${player.y}`;
    this.still = tile === this.tile ? this.still + ms : 0;
    this.tile = tile;
    return this.still >= STANDING_MS ? tile : null;
  }

  update(player: Player, voice: PersonVoice, { index, count }: Spot, ms: number): boolean {
    const feet = feetOn(player);
    const gap = count > 1 ? Math.min(26, 60 / (count - 1)) : 0;
    feet.x += (index - (count - 1) / 2) * gap;
    const walking = this.walk(feet, ms);
    this.dress(player);
    this.setTag(player, voice);
    this.setRing(voice);
    this.body.position.copyFrom(this.position);
    this.body.zIndex = this.position.y + 8 + index / 100;
    this.ring.position.copyFrom(this.position);
    this.placeName();
    return walking;
  }

  private placeName(): void {
    this.tag.position.set(this.position.x, this.position.y - AVATAR_HEIGHT - 4 - this.lift);
  }

  nameBox(): NameBox {
    const { x, y } = this.position;
    const { width, height, hand } = this.nameSize;
    const scale = this.tag.scale.y;
    const middle = y - AVATAR_HEIGHT - 4;
    return {
      left: x - (width / 2) * scale,
      right: x + (width / 2) * scale,
      top: middle - (height / 2 + hand) * scale,
      bottom: middle + (height / 2) * scale,
    };
  }

  liftName(target: number, ms: number): boolean {
    const gap = target - this.lift;
    this.lift = Math.abs(gap) < 0.5 ? target : this.lift + gap * Math.min(1, ms / NAME_MS);
    this.placeName();
    return this.lift !== target;
  }

  private walk(target: Point, ms: number): boolean {
    const [dx, dy] = [target.x - this.position.x, target.y - this.position.y];
    const distance = Math.hypot(dx, dy);
    if (distance === 0) {
      if (this.stride !== 0) this.placeFeet(0);
      return false;
    }

    const travel = SPEED * ms * (distance > TILE * 1.5 ? 1.6 : 1);
    if (distance <= travel || distance > JUMP) this.position = target;
    else {
      this.position = {
        x: this.position.x + (dx / distance) * travel,
        y: this.position.y + (dy / distance) * travel,
      };
    }
    this.placeFeet(this.stride + ms / 62);
    return true;
  }

  private placeFeet(stride: number): void {
    this.stride = stride;
    const swing = Math.sin(stride);
    this.feet.clear();
    for (const [x, lift] of [
      [-5.4, Math.max(0, swing)],
      [5.4, Math.max(0, -swing)],
    ]) {
      this.feet.ellipse(x, -3 - lift * 5, 5, 3.1).fill("#2b2540");
    }
    this.figure.y = 3.4 - Math.abs(swing) * 2.4;
  }

  private dress(player: Player): void {
    const key = JSON.stringify(player.avatar);
    const view = VIEW[player.dir];
    this.figure.scale.x = player.dir === "left" ? -1 : 1;
    if (key === this.lookKey && view === this.view) return;
    if (key !== this.lookKey) this.look = lookOf(player.id, player.avatar);
    this.lookKey = key;
    this.view = view;
    void svgTexture(avatarMarkup(this.look, view, ART_SCALE), ART_SCALE).then((texture) => {
      if (this.view !== view || this.lookKey !== key || this.figure.destroyed) return;
      this.figure.texture = texture;
      this.changed();
    });
  }

  private setTag(player: Player, voice: PersonVoice): void {
    const key = `${player.name}|${player.status}|${voice.speaking}|${voice.hand}`;
    if (key === this.tagKey) return;
    this.tagKey = key;
    for (const child of this.tag.removeChildren()) child.destroy({ children: true });
    const label = createLabel(player.name, {
      fill: voice.speaking ? "#0f7a4a" : this.isSelf ? ACCENT : "#1c2050",
      dot: STATUS_COLORS[player.status],
      size: 11.5,
    });
    this.tag.addChild(label);
    this.nameSize = { width: label.width + 4, height: label.height + 2, hand: voice.hand ? HAND_HEIGHT : 0 };
    if (voice.hand) {
      const hand = new Text({ text: "✋", style: { fontSize: 20 }, resolution: 3 });
      hand.anchor.set(0.5, 1);
      hand.position.set(0, -13);
      this.tag.addChild(hand);
    }
    this.changed();
  }

  private setRing(voice: PersonVoice): void {
    const key = `${voice.together}|${voice.speaking}`;
    if (key === this.ringKey) return;
    this.ringKey = key;
    this.ring.clear();
    if (voice.speaking) {
      this.ring
        .ellipse(0, 0, 27, 13)
        .fill({ color: VOICE, alpha: 0.28 })
        .ellipse(0, 0, 21, 9.5)
        .stroke({ width: 3, color: VOICE });
    } else if (voice.together) {
      this.ring
        .ellipse(0, 0, 21, 9.5)
        .fill({ color: "#7e68ff", alpha: 0.18 })
        .stroke({ width: 2.5, color: "#7e68ff", alpha: 0.85 });
    }
    this.changed();
  }

  nameCovers(point: Point): boolean {
    const { left, right, top, bottom } = this.nameBox();
    const y = point.y + this.lift;
    return point.x > left && point.x < right && y > top && y < bottom;
  }

  covers(point: Point): boolean {
    return (
      Math.abs(point.x - this.position.x) < 17 &&
      point.y < this.position.y + 5 &&
      point.y > this.position.y - AVATAR_HEIGHT
    );
  }

  destroy(): void {
    this.body.destroy({ children: true });
    this.ring.destroy();
    this.tag.destroy({ children: true });
  }
}
