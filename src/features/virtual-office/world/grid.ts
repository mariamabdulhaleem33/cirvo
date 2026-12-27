import type { Direction, OfficeMap, OfficeRoom, Point, Rect } from "../types";

export const STEP: Record<Direction, readonly [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

const DIRECTIONS = Object.keys(STEP) as Direction[];

export function contains(rect: Rect, x: number, y: number): boolean {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

export function roomAt<T extends { bounds: Rect }>(
  rooms: readonly T[],
  x: number,
  y: number,
): T | undefined {
  return rooms.find((room) => contains(room.bounds, x, y));
}

const OPEN = 0;

const CLOSED = 1;

const SOLID = 2;

export class WalkGrid {
  readonly width: number;
  readonly height: number;
  private readonly tiles: Uint8Array;
  private readonly closed: Rect[];

  constructor(map: OfficeMap, rooms: readonly OfficeRoom[]) {
    this.width = map.width;
    this.height = map.height;
    this.tiles = new Uint8Array(map.width * map.height);
    this.closed = rooms.filter((room) => !room.canEnter).map((room) => room.bounds);
    for (const bounds of this.closed) this.fill(bounds, CLOSED);
    for (const wall of map.obstacles) this.fill(wall, SOLID);
    for (const piece of map.furniture) if (piece.solid) this.fill(piece, SOLID);
  }

  isOpen(x: number, y: number): boolean {
    return this.isInside(x, y) && this.tiles[y * this.width + x] === OPEN;
  }

  canStep(from: Point, x: number, y: number): boolean {
    if (!this.isInside(x, y)) return false;
    const tile = this.tiles[y * this.width + x];
    return (
      tile === OPEN ||
      (tile === CLOSED &&
        this.closed.every((room) => !contains(room, x, y) || contains(room, from.x, from.y)))
    );
  }

  private isInside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  path(from: Point, goal: Point, accept?: (x: number, y: number) => boolean): Direction[] {
    return this.route(from, (x, y) => Math.hypot(x - goal.x, y - goal.y), accept);
  }

  nearest(from: Point, accept: (x: number, y: number) => boolean): Direction[] {
    return this.route(from, () => 0, accept);
  }

  private route(
    from: Point,
    cost: (x: number, y: number) => number,
    accept?: (x: number, y: number) => boolean,
  ): Direction[] {
    const distance = this.distancesFrom(from);
    let best = -1;
    let bestCost = Infinity;
    for (let index = 0; index < distance.length; index++) {
      if (distance[index] < 0) continue;

      if (distance[index] > 0 && this.tiles[index] === CLOSED) continue;
      const x = index % this.width;
      const y = (index - x) / this.width;
      if (accept && !accept(x, y)) continue;
      const price = cost(x, y);
      if (price < bestCost || (price === bestCost && distance[index] < distance[best])) {
        best = index;
        bestCost = price;
      }
    }
    return best < 0 ? [] : this.trace(distance, best);
  }

  private trace(distance: Int32Array, end: number): Direction[] {
    const steps: Direction[] = [];
    let x = end % this.width;
    let y = (end - x) / this.width;
    let heading: Direction | null = null;
    while (distance[y * this.width + x] > 0) {
      const left = distance[y * this.width + x];
      const cameFrom = (direction: Direction) => {
        const before = { x: x - STEP[direction][0], y: y - STEP[direction][1] };
        return (
          this.isInside(before.x, before.y) &&
          distance[before.y * this.width + before.x] === left - 1 &&
          this.canStep(before, x, y)
        );
      };
      const step: Direction =
        heading && cameFrom(heading) ? heading : DIRECTIONS.find(cameFrom)!;
      steps.push(step);
      heading = step;
      x -= STEP[step][0];
      y -= STEP[step][1];
    }
    return steps.reverse();
  }

  reachableFrom(from: Point): (x: number, y: number) => boolean {
    const distance = this.distancesFrom(from);
    return (x, y) => distance[y * this.width + x] >= 0;
  }

  private distancesFrom(from: Point): Int32Array {
    const distance = new Int32Array(this.width * this.height).fill(-1);
    if (!this.isInside(from.x, from.y)) return distance;
    const queue = [from.y * this.width + from.x];
    distance[queue[0]] = 0;
    for (let head = 0; head < queue.length; head++) {
      const index = queue[head];
      const x = index % this.width;
      const y = (index - x) / this.width;
      for (const direction of DIRECTIONS) {
        const nx = x + STEP[direction][0];
        const ny = y + STEP[direction][1];
        if (!this.canStep({ x, y }, nx, ny)) continue;
        const next = ny * this.width + nx;
        if (distance[next] >= 0) continue;
        distance[next] = distance[index] + 1;
        queue.push(next);
      }
    }
    return distance;
  }

  private fill(rect: Rect, kind: number) {
    const right = Math.min(this.width, rect.x + rect.w);
    const bottom = Math.min(this.height, rect.y + rect.h);
    for (let y = Math.max(0, rect.y); y < bottom; y++) {
      for (let x = Math.max(0, rect.x); x < right; x++) {
        this.tiles[y * this.width + x] = kind;
      }
    }
  }
}
