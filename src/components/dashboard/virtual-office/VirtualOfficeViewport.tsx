import { useCallback, useEffect, useImperativeHandle, useRef } from "react";
import {
  CORRIDOR_CENTER_Y,
  ENTRANCE_EXIT_X,
  OFFICE_ENTRANCE,
  INITIAL_USER_POS,
} from "@/constants/dashboard/virtualOfficeScene";
import { useSettings } from "@/context/SettingsContext";
import {
  fromIso,
  ISO_VIEW,
  ISO_VIEW_H,
  ISO_VIEW_W,
  toIso,
  type IsoCamera,
} from "@/lib/officeIso";
import {
  isWalkable,
  PLAYER_RADIUS,
  randomPointInRoom,
  roomAt,
  roomCenter,
} from "@/lib/officeWalk";
import { findPath, resetPathGrid } from "@/lib/officePathfinding";
import {
  drawOfficeScene,
  type SceneCharacter,
} from "@/components/dashboard/virtual-office/officeSceneRenderer";
import type {
  LocalizedOfficeRoom,
  OfficeOnlineMember,
} from "@/types/dashboard/virtualOffice";
import type { WorldPlayer } from "@/hooks/useVirtualOfficeWorld";

const PLAYER_SPEED = 300;
const NPC_SPEED = 95;
const WAYPOINT_REACH_DIST = 16;
const FINAL_WAYPOINT_REACH_DIST = 3;

interface NpcState {
  x: number;
  y: number;
  tx: number;
  ty: number;
  retargetAt: number;
}

interface WalkRequest {
  roomId: string | null;
  memberId?: string;
  nonce: number;
}

export interface VirtualOfficeViewportHandle {
  zoomBy: (factor: number) => void;
}

interface VirtualOfficeViewportProps {
  viewportRef?: React.Ref<VirtualOfficeViewportHandle | null>;
  rooms: LocalizedOfficeRoom[];
  members: OfficeOnlineMember[];
  resetKey: number;
  walkRequest: WalkRequest | null;
  isMicOn: boolean;
  isCameraOn: boolean;
  isHandRaised: boolean;
  onRoomChange: (roomId: string | null) => void;
  onUserMove: () => void;
  onSelectMember: (member: OfficeOnlineMember) => void;
  onExitOffice: () => void;
  worldPlayers?: Record<string, WorldPlayer>;
  worldSelfPosition?: { x: number; y: number } | null;
  /** Explicit server-side correction of our own position (correct/rejected). */
  worldSelfCorrection?: { x: number; y: number; nonce: number } | null;
  onWorldMove?: (direction: "up" | "down" | "left" | "right") => void;
}

export default function VirtualOfficeViewport({
  viewportRef,
  rooms,
  members,
  resetKey,
  walkRequest,
  isMicOn,
  isCameraOn,
  isHandRaised,
  onRoomChange,
  onUserMove,
  onSelectMember,
  onExitOffice,
  worldPlayers = {},
  worldSelfPosition = null,
  worldSelfCorrection = null,
  onWorldMove,
}: VirtualOfficeViewportProps) {
  const { t } = useSettings();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const cameraRef = useRef<IsoCamera>({ zoom: 0.5, panX: 0, panY: 0 });
  const fitZoomRef = useRef(0.5);
  const camTargetRef = useRef<IsoCamera | null>(null);

  const playerRef = useRef({
    x: INITIAL_USER_POS.x,
    y: INITIAL_USER_POS.y,
    waypoints: [] as { x: number; y: number }[],
    moving: false,
    stuckFrames: 0,
    lastDist: Infinity,
  });
  const npcRef = useRef(new Map<string, NpcState>());
  const keysRef = useRef<Record<string, boolean>>({});
  const dragRef = useRef({ isDown: false, moved: false, sx: 0, sy: 0, lx: 0, ly: 0 });
  const lastRoomRef = useRef<string | null>("__init__");
  const exitedRef = useRef(false);
  const movedNotifiedRef = useRef(false);
  const lastFrameRef = useRef(0);
  const charsRef = useRef<SceneCharacter[]>([]);

  const membersRef = useRef(members);
  const roomsRef = useRef(rooms);
  const worldPlayersRef = useRef(worldPlayers);
  const lastWorldMoveAtRef = useRef(0);
  const mediaRef = useRef({ isMicOn, isCameraOn, isHandRaised });
  const youLabelRef = useRef(t("You", "أنتِ"));

  useEffect(() => {
    membersRef.current = members;
    roomsRef.current = rooms;
    worldPlayersRef.current = worldPlayers;
    mediaRef.current = { isMicOn, isCameraOn, isHandRaised };
    youLabelRef.current = t("You", "أنتِ");
  });

  useEffect(() => {
    if (!worldSelfPosition || !isWalkable(worldSelfPosition.x, worldSelfPosition.y, PLAYER_RADIUS)) return;
    const player = playerRef.current;
    const keys = keysRef.current;
    const hasLocalIntent =
      player.waypoints.length > 0 ||
      keys.w || keys.a || keys.s || keys.d ||
      keys.arrowup || keys.arrowdown || keys.arrowleft || keys.arrowright;
    // While the user is actively steering (click-to-move path or keys) the
    // server echo lags behind the local simulation — applying it here would
    // rubber-band the avatar and it would never reach the clicked spot.
    if (hasLocalIntent) return;
    const drift = Math.hypot(player.x - worldSelfPosition.x, player.y - worldSelfPosition.y);
    // Idle: only a large divergence means a real server-side correction /
    // teleport; small deltas are just the server's coarser movement model.
    if (drift <= 160) return;
    player.x = worldSelfPosition.x;
    player.y = worldSelfPosition.y;
    player.waypoints = [];
    player.stuckFrames = 0;
    player.lastDist = Infinity;
  }, [worldSelfPosition]);

  // Explicit server corrections (correct/rejected) always win — they mean the
  // server refused our movement, so snap immediately and stop the current path.
  useEffect(() => {
    if (!worldSelfCorrection) return;
    if (!isWalkable(worldSelfCorrection.x, worldSelfCorrection.y, PLAYER_RADIUS)) return;
    const player = playerRef.current;
    player.x = worldSelfCorrection.x;
    player.y = worldSelfCorrection.y;
    player.waypoints = [];
    player.stuckFrames = 0;
    player.lastDist = Infinity;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worldSelfCorrection?.nonce]);

  const notifyMoveOnce = useCallback(() => {
    if (!movedNotifiedRef.current) {
      movedNotifiedRef.current = true;
      onUserMove();
    }
  }, [onUserMove]);

  const clampCamera = useCallback((c: IsoCamera): IsoCamera => {
    const el = containerRef.current;
    if (!el) return c;
    const margin = 50;
    const minPanX = el.clientWidth - margin - ISO_VIEW.maxX * c.zoom;
    const maxPanX = margin - ISO_VIEW.minX * c.zoom;
    const minPanY = el.clientHeight - margin - ISO_VIEW.maxY * c.zoom;
    const maxPanY = margin - ISO_VIEW.minY * c.zoom;
    return {
      zoom: c.zoom,
      panX: Math.min(Math.max(c.panX, Math.min(minPanX, maxPanX)), Math.max(minPanX, maxPanX)),
      panY: Math.min(Math.max(c.panY, Math.min(minPanY, maxPanY)), Math.max(minPanY, maxPanY)),
    };
  }, []);

  const computeFitCamera = useCallback((): IsoCamera | null => {
    const el = containerRef.current;
    if (!el) return null;
    const fitZoom = Math.min(el.clientWidth / ISO_VIEW_W, el.clientHeight / ISO_VIEW_H);
    fitZoomRef.current = fitZoom;
    const zoom = fitZoom < 0.42 ? Math.max(fitZoom, 0.5) : Math.min(1.05, fitZoom);
    const centerIsoX = (ISO_VIEW.minX + ISO_VIEW.maxX) / 2;
    const centerIsoY = (ISO_VIEW.minY + ISO_VIEW.maxY) / 2;
    if (zoom <= fitZoom + 0.02) {
      return {
        zoom,
        panX: el.clientWidth / 2 - centerIsoX * zoom,
        panY: el.clientHeight / 2 - centerIsoY * zoom,
      };
    }
    const p = toIso(INITIAL_USER_POS.x, INITIAL_USER_POS.y, 0, { zoom, panX: 0, panY: 0 });
    return clampCamera({
      zoom,
      panX: el.clientWidth / 2 - p.sx,
      panY: el.clientHeight / 2 - p.sy,
    });
  }, [clampCamera]);

  const computeRoomCamera = useCallback(
    (roomId: string): IsoCamera | null => {
      const el = containerRef.current;
      const room = roomsRef.current.find((r) => r.id === roomId);
      if (!el || !room) return null;
      const { x, y, w, h } = room.rect;
      const corners = [
        toIso(x, y, 150, { zoom: 1, panX: 0, panY: 0 }),
        toIso(x + w, y, 60, { zoom: 1, panX: 0, panY: 0 }),
        toIso(x, y + h, 60, { zoom: 1, panX: 0, panY: 0 }),
        toIso(x + w, y + h, 0, { zoom: 1, panX: 0, panY: 0 }),
      ];
      const minX = Math.min(...corners.map((c) => c.sx));
      const maxX = Math.max(...corners.map((c) => c.sx));
      const minY = Math.min(...corners.map((c) => c.sy));
      const maxY = Math.max(...corners.map((c) => c.sy)) + 46;
      const bw = maxX - minX;
      const bh = maxY - minY;
      const zoom = Math.max(
        Math.min(1.45, Math.min((el.clientWidth * 0.74) / bw, (el.clientHeight * 0.62) / bh)),
        Math.min(1.05, Math.min(el.clientWidth / ISO_VIEW_W, el.clientHeight / ISO_VIEW_H)),
      );
      return clampCamera({
        zoom,
        panX: el.clientWidth / 2 - ((minX + maxX) / 2) * zoom,
        panY: el.clientHeight / 2 - ((minY + maxY) / 2) * zoom,
      });
    },
    [clampCamera],
  );

  const focusCamera = useCallback(
    (roomId: string | null) => {
      camTargetRef.current = roomId ? computeRoomCamera(roomId) : computeFitCamera();
    },
    [computeFitCamera, computeRoomCamera],
  );

  const fitCamera = useCallback(() => {
    const next = computeFitCamera();
    if (!next) return;
    camTargetRef.current = null;
    cameraRef.current = next;
  }, [computeFitCamera]);

  const zoomBy = useCallback(
    (factor: number) => {
      const el = containerRef.current;
      if (!el) return;
      camTargetRef.current = null;
      const cx = el.clientWidth / 2;
      const cy = el.clientHeight / 2;
      const prev = cameraRef.current;
      const minZoom = Math.max(0.3, fitZoomRef.current * 0.85);
      const zoom = Math.min(2.2, Math.max(minZoom, prev.zoom * factor));
      const ratio = zoom / prev.zoom;
      cameraRef.current = clampCamera({
        zoom,
        panX: cx - (cx - prev.panX) * ratio,
        panY: cy - (cy - prev.panY) * ratio,
      });
    },
    [clampCamera],
  );

  useImperativeHandle(viewportRef, () => ({ zoomBy }), [zoomBy]);

  useEffect(() => {
    resetPathGrid();
    const raf = requestAnimationFrame(() => fitCamera());
    playerRef.current = {
      x: INITIAL_USER_POS.x,
      y: INITIAL_USER_POS.y,
      waypoints: [],
      moving: false,
      stuckFrames: 0,
      lastDist: Infinity,
    };
    npcRef.current.clear();
    for (const m of membersRef.current) {
      if (m.isCurrentUser) continue;
      const p = randomPointInRoom(m.roomId);
      npcRef.current.set(m.id, { x: p.x, y: p.y, tx: p.x, ty: p.y, retargetAt: 0 });
    }
    lastRoomRef.current = roomAt(INITIAL_USER_POS.x, INITIAL_USER_POS.y);
    exitedRef.current = false;
    camTargetRef.current = null;
    onRoomChange(lastRoomRef.current);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  useEffect(() => {
    const onResize = () => {
      const currentRoom = lastRoomRef.current;
      if (currentRoom) {
        focusCamera(currentRoom);
      } else {
        fitCamera();
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [fitCamera, focusCamera]);

  useEffect(() => {
    if (!walkRequest) return;
    const p = playerRef.current;

    let target: { x: number; y: number } | null = null;
    if (walkRequest.memberId) {
      const npc = npcRef.current.get(walkRequest.memberId);
      if (npc) target = { x: npc.x, y: npc.y };
    }
    if (!target) {
      if (!walkRequest.roomId) {
        target = { x: Math.min(Math.max(p.x, 120), 1480), y: CORRIDOR_CENTER_Y };
      } else {
        const center = roomCenter(walkRequest.roomId);
        target = isWalkable(center.x, center.y, PLAYER_RADIUS)
          ? center
          : randomPointInRoom(walkRequest.roomId);
      }
    }

    p.waypoints = findPath(p.x, p.y, target.x, target.y);
    p.stuckFrames = 0;
    p.lastDist = Infinity;
    notifyMoveOnce();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walkRequest?.nonce]);

  useEffect(() => {
    const isTypingTarget = (t2: EventTarget | null) =>
      t2 instanceof HTMLElement &&
      (t2.tagName === "INPUT" || t2.tagName === "TEXTAREA" || t2.isContentEditable);

    const onDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        keysRef.current[k] = true;
        if (k.startsWith("arrow")) e.preventDefault();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    const onBlur = () => {
      keysRef.current = {};
      dragRef.current.isDown = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const moveWithCollision = (x: number, y: number, nx: number, ny: number, r: number) => {
      let fx = nx;
      let fy = ny;
      if (!isWalkable(fx, y, r)) fx = x;
      if (!isWalkable(fx, fy, r)) fy = y;
      if (!isWalkable(fx, fy, r)) return { x, y, blocked: true };
      return { x: fx, y: fy, blocked: fx === x && fy === y };
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - (lastFrameRef.current || now)) / 1000);
      lastFrameRef.current = now;

      const p = playerRef.current;
      let vx = 0;
      let vy = 0;
      const k = keysRef.current;
      if (k.w || k.arrowup) vy -= 1;
      if (k.s || k.arrowdown) vy += 1;
      if (k.a || k.arrowleft) vx -= 1;
      if (k.d || k.arrowright) vx += 1;

      if (vx !== 0 || vy !== 0) {
        p.waypoints = [];
        p.stuckFrames = 0;
        const len = Math.hypot(vx, vy);
        const step = (PLAYER_SPEED * dt) / len;
        const next = moveWithCollision(p.x, p.y, p.x + vx * step, p.y + vy * step, PLAYER_RADIUS);
        p.x = next.x;
        p.y = next.y;
        p.moving = true;
        notifyMoveOnce();
      } else if (p.waypoints.length > 0) {
        const head = p.waypoints[0];
        const dx = head.x - p.x;
        const dy = head.y - p.y;
        const dist = Math.hypot(dx, dy);
        // Final waypoint: land (almost) exactly on the clicked spot.
        // Intermediate waypoints keep a wider reach radius for smooth turns.
        const reachDist = p.waypoints.length === 1 ? FINAL_WAYPOINT_REACH_DIST : WAYPOINT_REACH_DIST;
        if (dist < reachDist) {
          p.waypoints.shift();
          p.stuckFrames = 0;
          p.lastDist = Infinity;
        } else {
          const step = Math.min(dist, PLAYER_SPEED * dt);
          const next = moveWithCollision(
            p.x,
            p.y,
            p.x + (dx / dist) * step,
            p.y + (dy / dist) * step,
            PLAYER_RADIUS,
          );
          const progressed = Math.hypot(next.x - p.x, next.y - p.y);
          p.x = next.x;
          p.y = next.y;

          if (progressed < 0.4 || Math.abs(dist - p.lastDist) < 0.35) {
            p.stuckFrames += 1;
          } else {
            p.stuckFrames = 0;
          }
          p.lastDist = dist;

          if (p.stuckFrames > 8) {
            const destination = p.waypoints[p.waypoints.length - 1] ?? head;
            p.waypoints = findPath(p.x, p.y, destination.x, destination.y);
            p.stuckFrames = 0;
            p.lastDist = Infinity;
          }
        }
        p.moving = p.waypoints.length > 0;
      } else {
        p.moving = false;
        p.stuckFrames = 0;
      }

      const moveTarget = vx !== 0 || vy !== 0
        ? { x: p.x + vx, y: p.y + vy }
        : p.waypoints[0];
      if (moveTarget && onWorldMove && now - lastWorldMoveAtRef.current >= 100) {
        const dx = moveTarget.x - p.x;
        const dy = moveTarget.y - p.y;
        if (Math.hypot(dx, dy) > 0.1) {
          onWorldMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
          lastWorldMoveAtRef.current = now;
        }
      }

      const room = roomAt(p.x, p.y);
      if (room !== lastRoomRef.current) {
        lastRoomRef.current = room;
        onRoomChange(room);
        focusCamera(room);
      }

      if (
        !exitedRef.current &&
        p.x < ENTRANCE_EXIT_X &&
        p.y > OFFICE_ENTRANCE.y - 10 &&
        p.y < OFFICE_ENTRANCE.y + OFFICE_ENTRANCE.h + 10
      ) {
        exitedRef.current = true;
        onExitOffice();
      }

      const camTarget = camTargetRef.current;
      if (camTarget) {
        const cam0 = cameraRef.current;
        const lerp = 0.085;
        const next = clampCamera({
          zoom: cam0.zoom + (camTarget.zoom - cam0.zoom) * lerp,
          panX: cam0.panX + (camTarget.panX - cam0.panX) * lerp,
          panY: cam0.panY + (camTarget.panY - cam0.panY) * lerp,
        });
        cameraRef.current = next;
        if (
          Math.abs(next.zoom - camTarget.zoom) < 0.004 &&
          Math.abs(next.panX - camTarget.panX) < 1 &&
          Math.abs(next.panY - camTarget.panY) < 1
        ) {
          camTargetRef.current = null;
        }
      } else {
        const cam0 = cameraRef.current;
        if (cam0.zoom > fitZoomRef.current + 0.03 && (p.moving || p.waypoints.length > 0)) {
          const vw0 = canvas.clientWidth;
          const vh0 = canvas.clientHeight;
          const sp = toIso(p.x, p.y, 0, cam0);
          const mx = vw0 * 0.26;
          const my = vh0 * 0.26;
          let ddx = 0;
          let ddy = 0;
          if (sp.sx < mx) ddx = mx - sp.sx;
          else if (sp.sx > vw0 - mx) ddx = vw0 - mx - sp.sx;
          if (sp.sy < my) ddy = my - sp.sy;
          else if (sp.sy > vh0 - my) ddy = vh0 - my - sp.sy;
          if (ddx !== 0 || ddy !== 0) {
            const next = clampCamera({
              zoom: cam0.zoom,
              panX: cam0.panX + ddx * 0.1,
              panY: cam0.panY + ddy * 0.1,
            });
            cameraRef.current = next;
          }
        }
      }

      for (const m of membersRef.current) {
        if (m.isCurrentUser) continue;
        let st = npcRef.current.get(m.id);
        if (!st) {
          const sp = randomPointInRoom(m.roomId);
          st = { x: sp.x, y: sp.y, tx: sp.x, ty: sp.y, retargetAt: 0 };
          npcRef.current.set(m.id, st);
        }
        const authoritative = worldPlayersRef.current[m.id];
        if (authoritative) {
          // Keep the server position as a target and smoothly converge to it.
          // Large jumps are treated as teleports (initial sync / room correction).
          st.tx = authoritative.x;
          st.ty = authoritative.y;
          const targetDistance = Math.hypot(st.tx - st.x, st.ty - st.y);
          if (targetDistance > 260) {
            st.x = st.tx;
            st.y = st.ty;
          } else if (targetDistance > 0.5) {
            const blend = 1 - Math.exp(-18 * dt);
            st.x += (st.tx - st.x) * blend;
            st.y += (st.ty - st.y) * blend;
          }
          st.retargetAt = now + 1000;
          continue;
        }
        if (now >= st.retargetAt) {
          const np = randomPointInRoom(m.roomId);
          st.tx = np.x;
          st.ty = np.y;
          st.retargetAt = now + 2600 + Math.random() * 4200;
        }
        const dx = st.tx - st.x;
        const dy = st.ty - st.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
          const step = Math.min(dist, NPC_SPEED * dt);
          const nx = st.x + (dx / dist) * step;
          const ny = st.y + (dy / dist) * step;
          if (isWalkable(nx, ny, PLAYER_RADIUS)) {
            st.x = nx;
            st.y = ny;
          } else {
            st.retargetAt = 0;
          }
        }
      }

      const media = mediaRef.current;
      const chars: SceneCharacter[] = [];
      for (const m of membersRef.current) {
        if (m.isCurrentUser) {
          chars.push({
            id: m.id,
            x: p.x,
            y: p.y,
            roomId: lastRoomRef.current,
            color: m.avatarBg,
            name: youLabelRef.current,
            isYou: true,
            isSpeaking: m.isSpeaking ?? false,
            micOn: media.isMicOn,
            camOn: media.isCameraOn,
            handRaised: media.isHandRaised,
            moving: p.moving || p.waypoints.length > 0,
          });
        } else {
          const st = npcRef.current.get(m.id);
          if (!st) continue;
          chars.push({
            id: m.id,
            x: st.x,
            y: st.y,
            // Render from the character's actual coordinates. A player in the corridor
            // has roomAt(...) === null; using the member's empty-string roomId hid them.
            roomId: roomAt(st.x, st.y),
            color: m.avatarBg,
            name: m.name,
            isYou: false,
            isSpeaking: m.isSpeaking ?? false,
            micOn: m.hasMicOn ?? false,
            camOn: m.hasCameraOn ?? false,
            handRaised: m.isHandRaised ?? false,
            moving: Math.hypot(st.tx - st.x, st.ty - st.y) > 4,
          });
        }
      }
      charsRef.current = chars;

      drawOfficeScene(
        ctx,
        canvas.clientWidth,
        canvas.clientHeight,
        cameraRef.current,
        roomsRef.current,
        chars,
        lastRoomRef.current,
        now,
        p.waypoints,
        { x: p.x, y: p.y },
      );

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey, onRoomChange, notifyMoveOnce, clampCamera, focusCamera, onWorldMove]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      isDown: true,
      moved: false,
      sx: e.clientX,
      sy: e.clientY,
      lx: e.clientX,
      ly: e.clientY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.isDown) return;
    const dx = e.clientX - st.lx;
    const dy = e.clientY - st.ly;
    st.lx = e.clientX;
    st.ly = e.clientY;
    if (!st.moved && Math.hypot(e.clientX - st.sx, e.clientY - st.sy) > 7) st.moved = true;
    if (st.moved) {
      camTargetRef.current = null;
      const prev = cameraRef.current;
      cameraRef.current = clampCamera({
        ...prev,
        panX: prev.panX + dx,
        panY: prev.panY + dy,
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.isDown) return;
    st.isDown = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (st.moved) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const w = fromIso(e.clientX - rect.left, e.clientY - rect.top, cameraRef.current);

    const hit = charsRef.current.find((c) => !c.isYou && Math.hypot(c.x - w.x, c.y - w.y) < 34);
    if (hit) {
      const member = membersRef.current.find((m) => m.id === hit.id);
      if (member) {
        onSelectMember(member);
        return;
      }
    }

    const p = playerRef.current;
    // Pass the raw click point: findPath lands exactly on it when walkable,
    // and snaps to the nearest walkable spot when the click is on furniture.
    p.waypoints = findPath(p.x, p.y, w.x, w.y);
    p.stuckFrames = 0;
    p.lastDist = Infinity;
    notifyMoveOnce();
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    camTargetRef.current = null;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const factor = e.deltaY > 0 ? 0.9 : 1.12;
    const prev = cameraRef.current;
    const minZoom = Math.max(0.3, fitZoomRef.current * 0.85);
    const zoom = Math.min(2.2, Math.max(minZoom, prev.zoom * factor));
    const ratio = zoom / prev.zoom;
    cameraRef.current = clampCamera({
      zoom,
      panX: cx - (cx - prev.panX) * ratio,
      panY: cy - (cy - prev.panY) * ratio,
    });
  };

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className="absolute inset-0 z-0 overflow-hidden cursor-grab active:cursor-grabbing select-none touch-none"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}