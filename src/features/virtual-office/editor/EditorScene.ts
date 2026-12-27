import { Container, Graphics, Sprite, Texture, type Renderer } from "pixi.js";
import { furnitureArt } from "../art/furniture";
import { TILE, svgMarkup } from "../art/svg";
import { MapLayer } from "../scene/MapLayer";
import { Viewport } from "../scene/Viewport";
import { createLabel } from "../scene/labels";
import { ACCENT, paletteOf } from "../scene/palette";
import { createRenderer } from "../scene/renderer";
import { svgTexture } from "../scene/textures";
import type { FurniturePiece, Point, Rect } from "../types";
import {
  areaAfterMove,
  areaAfterResize,
  pieceAfterMove,
  type EditorSnapshot,
  type LayoutEditor,
} from "./LayoutEditor";
import { createPiece, mayArriveAt, pieceFits, spanOf, straightLine, type Layout } from "./layout";

const GOOD = "#12935a";
const BAD = "#d92d3a";
const ART_SCALE = 2;

const tileOf = ({ x, y }: Point): Point => ({ x: Math.floor(x / TILE), y: Math.floor(y / TILE) });

export class EditorScene {
  private readonly renderer: Renderer;
  private readonly host: HTMLElement;
  private readonly editor: LayoutEditor;
  private readonly stage = new Container();
  private readonly camera = new Container();
  private readonly sorted = new Container();
  private readonly arrival = new Container();
  private readonly arrivalTag: Container;
  private readonly marks = new Graphics();
  private readonly ghost = new Sprite(Texture.EMPTY);
  private readonly layer: MapLayer;
  private readonly viewport: Viewport;
  private readonly resizing: ResizeObserver;
  private readonly unsubscribe: () => void;
  private drawn: Layout | null = null;
  private ghostKey = "";
  private fitted = false;
  private dirty = true;
  private frame = 0;

  static async create(host: HTMLElement, editor: LayoutEditor, arrivalLabel: string): Promise<EditorScene> {
    return new EditorScene(await createRenderer(host), host, editor, arrivalLabel);
  }

  private constructor(renderer: Renderer, host: HTMLElement, editor: LayoutEditor, arrivalLabel: string) {
    this.renderer = renderer;
    this.host = host;
    this.editor = editor;
    this.arrivalTag = createLabel(arrivalLabel, { fill: GOOD, size: 11.5 });
    this.arrivalTag.position.set(0, -16);
    this.arrivalTag.pivot.set(0, 10);
    this.arrival.addChild(
      new Graphics()
        .ellipse(0, 0, 17, 9)
        .fill({ color: GOOD, alpha: 0.35 })
        .stroke({ width: 3, color: GOOD })
        .poly([-6, -14, 6, -14, 0, -4])
        .fill(GOOD),
      this.arrivalTag,
    );
    this.sorted.sortableChildren = true;
    this.ghost.alpha = 0.8;
    this.layer = new MapLayer(this.sorted, this.touch);
    this.camera.addChild(
      this.layer.ground,
      this.arrival,
      this.sorted,
      this.layer.above,
      this.ghost,
      this.marks,
    );
    this.stage.addChild(this.camera);
    host.append(renderer.canvas);
    this.viewport = new Viewport(renderer.canvas, this.camera, {
      grab: (point) => editor.grab(tileOf(point)),
      drag: (point) => editor.drag(tileOf(point)),
      drop: (_point, cancelled) => editor.drop(cancelled),
      tap: (point) => editor.tap(tileOf(point)),
      hover: (point) => editor.hover(point && tileOf(point)),
      changed: () => {
        const scale = 1 / Math.max(0.35, this.viewport?.zoom ?? 1);
        this.layer?.setLabelScale(scale);
        this.arrivalTag.scale.set(scale);
        this.touch();
      },
    });
    this.resizing = new ResizeObserver(this.resize);
    this.resizing.observe(host);
    this.unsubscribe = editor.subscribe(this.sync);
    this.sync();
    this.resize();
    this.frame = requestAnimationFrame(this.tick);
  }

  destroy(): void {
    cancelAnimationFrame(this.frame);
    this.resizing.disconnect();
    this.unsubscribe();
    this.viewport.destroy();
    this.layer.destroy();
    this.stage.destroy({ children: true });
    this.renderer.canvas.remove();
    this.renderer.destroy();
  }

  zoomBy(factor: number): void {
    this.viewport.zoomBy(factor);
  }

  fit(): void {
    this.viewport.fit();
  }

  private resize = (): void => {
    const { clientWidth, clientHeight } = this.host;
    if (clientWidth === 0 || clientHeight === 0) return;
    this.renderer.resize(clientWidth, clientHeight);
    this.viewport.resize(clientWidth, clientHeight);
    if (!this.fitted) this.fit();
    this.fitted = true;

    this.draw();
  };

  private touch = (): void => {
    this.dirty = true;
  };

  private tick = (): void => {
    this.frame = requestAnimationFrame(this.tick);
    if (this.dirty) this.draw();
  };

  private draw(): void {
    this.dirty = false;
    this.renderer.render(this.stage);
  }

  private sync = (): void => {
    const snapshot = this.editor.getSnapshot();
    const { map, rooms } = snapshot.draft;
    if (this.drawn?.map !== map || this.drawn.rooms !== rooms) {
      const resized = this.drawn && (this.drawn.map.width !== map.width || this.drawn.map.height !== map.height);
      this.drawn = snapshot.draft;
      this.renderer.background.color = paletteOf(map.theme).backdrop;
      this.layer.draw(map, rooms);
      this.arrival.position.set((map.spawn.x + 0.5) * TILE, (map.spawn.y + 0.68) * TILE);
      this.viewport.setBounds(map.width * TILE, map.height * TILE);
      if (resized) this.fit();
    }
    this.drawMarks(snapshot);
    this.renderer.canvas.style.cursor =
      snapshot.tool !== "select" ? "crosshair" : snapshot.gesture ? "grabbing" : "default";
    this.touch();
  };

  private box({ x, y, w, h }: Rect, color: string, fill = 0): void {
    this.marks.rect(x * TILE + 1.5, y * TILE + 1.5, w * TILE - 3, h * TILE - 3);
    if (fill > 0) this.marks.fill({ color, alpha: fill });
    this.marks.stroke({ width: 3, color });
  }

  private drawMarks({ draft, tool, kind, turned, selection, gesture, hover, newRoom }: EditorSnapshot): void {
    const { map, rooms } = draft;
    this.marks.clear();
    let ghost: { piece: FurniturePiece; fits: boolean } | null = null;

    if (newRoom) this.box(newRoom, ACCENT, 0.25);
    if (selection?.type === "piece" && !gesture) this.box(selection.piece, ACCENT, 0.12);
    const room = selection?.type === "room" && rooms.find(({ id }) => id === selection.id);
    if (room && !gesture) {
      const { x, y, w, h } = room.bounds;
      this.box(room.bounds, ACCENT, 0.1);
      this.marks
        .roundRect((x + w) * TILE - 26, (y + h) * TILE - 26, 22, 22, 6)
        .fill(ACCENT)
        .moveTo((x + w) * TILE - 20, (y + h) * TILE - 9)
        .lineTo((x + w) * TILE - 9, (y + h) * TILE - 20)
        .stroke({ width: 3, color: "#ffffff" });
    }

    const at = gesture?.to ?? hover;
    if (gesture?.kind === "move-piece") {
      const piece = pieceAfterMove(gesture);
      ghost = { piece, fits: pieceFits(map, piece, gesture.piece) };
    } else if (gesture?.kind === "move-room") {
      this.box(areaAfterMove(gesture, map), ACCENT, 0.25);
    } else if (gesture?.kind === "resize-room") {
      this.box(areaAfterResize(gesture), ACCENT, 0.25);
    } else if (gesture?.kind === "room") {
      this.box(spanOf(gesture.from, gesture.to), ACCENT, 0.25);
    } else if (gesture?.kind === "wall") {
      this.box(straightLine(gesture.from, gesture.to), "#1c2050", 0.45);
    } else if (at && tool === "furniture") {
      const piece = createPiece(kind, at, turned);
      ghost = { piece, fits: pieceFits(map, piece) };
    } else if (at && tool !== "select") {
      const color =
        tool === "erase" ? BAD : tool === "arrival" ? (mayArriveAt(map, at) ? GOOD : BAD) : ACCENT;
      this.box({ ...at, w: 1, h: 1 }, color, 0.25);
    }

    if (ghost) this.box(ghost.piece, ghost.fits ? GOOD : BAD, 0.25);
    this.showGhost(ghost?.piece ?? null);
  }

  private showGhost(piece: FurniturePiece | null): void {
    this.ghost.visible = piece !== null;
    if (!piece) return;
    const art = furnitureArt(piece);
    this.ghost.position.set(piece.x * TILE + art.offsetX, piece.y * TILE + art.offsetY);
    const key = `${piece.kind}|${piece.w}|${piece.h}|${piece.rotated}`;
    if (key === this.ghostKey) return;
    this.ghostKey = key;
    this.ghost.texture = Texture.EMPTY;
    void svgTexture(svgMarkup(art.width, art.height, art.body, ART_SCALE), ART_SCALE).then((texture) => {
      if (this.ghostKey !== key || this.ghost.destroyed) return;
      this.ghost.texture = texture;
      this.touch();
    });
  }
}
