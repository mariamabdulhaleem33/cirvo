import type { Container } from "pixi.js";
import type { Point } from "../types";

const MAX_ZOOM = 2.5;

const CLICK_SLACK = 6;

export interface ViewportHandlers {

  grab?: (point: Point) => boolean;
  drag?: (point: Point) => void;

  drop?: (point: Point, cancelled: boolean) => void;
  tap?: (point: Point) => void;

  hover?: (point: Point | null) => void;

  panned?: () => void;
  changed: () => void;
}

export class Viewport {
  zoom = 1;
  private readonly element: HTMLElement;
  private readonly world: Container;
  private readonly handlers: ViewportHandlers;
  private readonly pointers = new Map<number, Point>();
  private readonly listening = new AbortController();
  private center: Point = { x: 0, y: 0 };
  private size = { w: 1, h: 1 };
  private bounds = { w: 1, h: 1 };
  private mode: "idle" | "press" | "pan" | "grab" | "pinch" = "idle";
  private start: Point = { x: 0, y: 0 };

  constructor(element: HTMLElement, world: Container, handlers: ViewportHandlers) {
    this.element = element;
    this.world = world;
    this.handlers = handlers;
    const { signal } = this.listening;
    element.addEventListener("pointerdown", this.down, { signal });
    element.addEventListener("pointermove", this.move, { signal });
    element.addEventListener("pointerup", this.up, { signal });
    element.addEventListener("pointercancel", this.cancel, { signal });
    element.addEventListener("pointerleave", () => handlers.hover?.(null), { signal });
    element.addEventListener("wheel", this.wheel, { signal, passive: false });
  }

  destroy(): void {
    this.listening.abort();
  }

  resize(w: number, h: number): void {
    this.size = { w: Math.max(1, w), h: Math.max(1, h) };
    this.apply();
  }

  setBounds(w: number, h: number): void {
    this.bounds = { w, h };
    this.apply();
  }

  follow(point: Point, ms: number, lower = 0): boolean {
    const target = this.clamp({ x: point.x, y: point.y - lower / this.zoom });
    const [dx, dy] = [target.x - this.center.x, target.y - this.center.y];
    if (Math.hypot(dx, dy) < 0.2) return false;
    const share = 1 - Math.exp(-ms / 140);
    this.center = { x: this.center.x + dx * share, y: this.center.y + dy * share };
    this.apply();
    return true;
  }

  centerOn(point: Point): void {
    this.center = { ...point };
    this.apply();
  }

  fit(maximum = 1.2): void {
    this.zoom = Math.min(this.fitting(), maximum);
    this.centerOn({ x: this.bounds.w / 2, y: this.bounds.h / 2 });
  }

  zoomBy(factor: number, around?: Point): void {
    const anchor = around ?? { x: this.size.w / 2, y: this.size.h / 2 };
    const before = this.toMap(anchor);
    const minimum = Math.min(0.5, this.fitting());
    this.zoom = Math.min(MAX_ZOOM, Math.max(minimum, this.zoom * factor));

    this.center = {
      x: before.x - (anchor.x - this.size.w / 2) / this.zoom,
      y: before.y - (anchor.y - this.size.h / 2) / this.zoom,
    };
    this.apply();
  }

  private fitting(): number {
    return Math.min(this.size.w / (this.bounds.w + 90), this.size.h / (this.bounds.h + 110));
  }

  private clamp(point: Point): Point {
    const axis = (value: number, view: number, map: number) => {
      const half = view / this.zoom / 2;
      const margin = 80;
      const [low, high] = [half - margin, map - half + margin];
      return low > high ? map / 2 : Math.min(high, Math.max(low, value));
    };
    return {
      x: axis(point.x, this.size.w, this.bounds.w),
      y: axis(point.y, this.size.h, this.bounds.h),
    };
  }

  private apply(): void {
    this.center = this.clamp(this.center);
    this.world.scale.set(this.zoom);
    this.world.position.set(
      Math.round(this.size.w / 2 - this.center.x * this.zoom),
      Math.round(this.size.h / 2 - this.center.y * this.zoom),
    );
    this.handlers.changed();
  }

  private toMap(screen: Point): Point {
    return {
      x: this.center.x + (screen.x - this.size.w / 2) / this.zoom,
      y: this.center.y + (screen.y - this.size.h / 2) / this.zoom,
    };
  }

  private local(event: MouseEvent): Point {
    const box = this.element.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  private down = (event: PointerEvent): void => {
    if (event.pointerType === "mouse" && event.button > 1) return;
    const point = this.local(event);
    this.pointers.set(event.pointerId, point);
    this.element.setPointerCapture(event.pointerId);
    if (this.pointers.size === 2) {
      if (this.mode === "grab") this.handlers.drop?.(this.toMap(point), true);
      this.mode = "pinch";
      return;
    }
    if (this.pointers.size > 2) return;
    this.start = point;

    const grabbed = event.button === 0 && this.handlers.grab?.(this.toMap(point));
    this.mode = grabbed ? "grab" : "press";
  };

  private move = (event: PointerEvent): void => {
    const point = this.local(event);
    const before = this.pointers.get(event.pointerId);
    if (!before) {
      if (event.pointerType === "mouse") this.handlers.hover?.(this.toMap(point));
      return;
    }
    if (this.mode === "pinch") return this.pinch(event.pointerId, before, point);
    this.pointers.set(event.pointerId, point);
    if (this.mode === "grab") return this.handlers.drag?.(this.toMap(point));
    if (this.mode === "press") {
      if (Math.hypot(point.x - this.start.x, point.y - this.start.y) < CLICK_SLACK) return;
      this.mode = "pan";
      this.handlers.hover?.(null);
    }
    if (this.mode !== "pan") return;
    this.panBy(point.x - before.x, point.y - before.y);
  };

  private panBy(dx: number, dy: number): void {
    this.center = { x: this.center.x - dx / this.zoom, y: this.center.y - dy / this.zoom };
    this.handlers.panned?.();
    this.apply();
  }

  private pinch(id: number, before: Point, now: Point): void {
    const other = [...this.pointers].find(([key]) => key !== id)?.[1];
    this.pointers.set(id, now);
    if (!other) return;
    const middle = { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 };
    const was = Math.hypot(before.x - other.x, before.y - other.y);
    const is = Math.hypot(now.x - other.x, now.y - other.y);
    this.panBy((now.x - before.x) / 2, (now.y - before.y) / 2);
    if (was > 0) this.zoomBy(is / was, middle);
  }

  private up = (event: PointerEvent): void => {
    if (!this.pointers.delete(event.pointerId)) return;
    const { mode } = this;
    const point = this.toMap(this.local(event));
    if (this.pointers.size > 0) return;
    this.mode = "idle";
    if (mode === "grab") this.handlers.drop?.(point, false);
    if (mode === "press" && event.button === 0) this.handlers.tap?.(point);
  };

  private cancel = (event: PointerEvent): void => {
    if (!this.pointers.delete(event.pointerId)) return;
    if (this.mode === "grab") this.handlers.drop?.(this.toMap(this.local(event)), true);
    if (this.pointers.size === 0) this.mode = "idle";
  };

  private wheel = (event: WheelEvent): void => {
    event.preventDefault();

    const delta = event.deltaY * (event.deltaMode === 1 ? 30 : 1);
    this.zoomBy(Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.0015)), this.local(event));
  };
}
