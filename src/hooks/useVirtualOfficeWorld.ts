import { useCallback, useEffect, useRef, useState } from "react";
import { getSavedOrgId } from "@/lib/auth";
import { liveOfficeService } from "@/services/workspaces.service";

/**
 * Realtime world connection for the virtual office.
 *
 * The world-token endpoint contract is documented, but the world server's
 * wire protocol is not — so this client is deliberately bilingual:
 *
 *  - Auth is sent with both key styles (`t`/`token` and `type`/`ticket`).
 *  - Inbound messages are normalized from either `t` or `type`.
 *  - Player updates are accepted as `welcome` / `join(ed)` / `leave(ft)` /
 *    bulk `state.moves` / per-player `moved` / self corrections
 *    (`correct` | `rejected`).
 *  - Coordinates auto-detect: small all-integer positions are treated as
 *    tile indices and scaled to pixels; larger values mean pixel space.
 *
 * Unknown message types are logged (console.debug) so a live test session
 * can reveal the server's actual dialect quickly.
 */

export interface WorldPlayer {
  id: string;
  name?: string;
  role?: "admin" | "mentor" | "student" | "guest" | string;
  x: number;
  y: number;
  dir?: string;
  status?: string;
  avatar?: unknown;
}

export interface SelfCorrection {
  x: number;
  y: number;
  nonce: number;
}

export type WorldStatus = "connecting" | "online" | "offline";

interface WorldState {
  players: Record<string, WorldPlayer>;
  selfId: string | null;
  selfPosition: { x: number; y: number } | null;
  selfCorrection: SelfCorrection | null;
  status: WorldStatus;
}

const emptyState: WorldState = {
  players: {},
  selfId: null,
  selfPosition: null,
  selfCorrection: null,
  status: "connecting",
};

/** Pixel size of one world tile when the server speaks tile coordinates. */
const TILE_SIZE = 32;
/** Any coordinate above this proves the server speaks pixel coordinates. */
const PIXEL_PROOF = 256;
/** While every coordinate stays below this (and integral) we suspect tiles. */
const TILE_SUSPECT = 128;

function asPlayer(value: unknown): WorldPlayer | null {
  if (!value || typeof value !== "object") return null;
  const p = value as Record<string, unknown>;
  const position =
    p.position && typeof p.position === "object"
      ? (p.position as Record<string, unknown>)
      : p.coordinates && typeof p.coordinates === "object"
        ? (p.coordinates as Record<string, unknown>)
        : {};
  const id = String(p.id ?? p.user_id ?? p.userId ?? "");
  const x = Number(p.x ?? position.x);
  const y = Number(p.y ?? position.y);
  if (!id || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  return {
    id,
    name: typeof p.name === "string" ? p.name : undefined,
    role: typeof p.role === "string" ? p.role : undefined,
    x,
    y,
    dir: typeof p.dir === "string" ? p.dir : undefined,
    status: typeof p.status === "string" ? p.status : undefined,
    avatar: p.avatar,
  };
}

export function useVirtualOfficeWorld(workspaceId?: string, isGuest = false) {
  const [state, setState] = useState<WorldState>(emptyState);
  const socketRef = useRef<WebSocket | null>(null);
  const lastMoveAtRef = useRef(0);
  const moveSeqRef = useRef(0);
  /** Raw (unscaled) positions per player id, for re-scaling on detect. */
  const rawPositionsRef = useRef<Record<string, { x: number; y: number }>>({});
  /** 1 = pixel space (default), TILE_SIZE = tile space. -1 = undecided. */
  const coordScaleRef = useRef<number>(-1);
  /** Consecutive small-integer samples needed before committing to tiles. */
  const tileSuspectCountRef = useRef(0);

  const sessionKey = workspaceId ? `${workspaceId}|${isGuest}` : null;
  // Reset when the workspace session changes (render-phase adjust).
  const [prevSessionKey, setPrevSessionKey] = useState(sessionKey);
  if (prevSessionKey !== sessionKey) {
    setPrevSessionKey(sessionKey);
    setState(emptyState);
  }

  useEffect(() => {
    if (!workspaceId) return;

    // Fresh session: clear coordinate detection and move sequencing.
    rawPositionsRef.current = {};
    coordScaleRef.current = -1;
    tileSuspectCountRef.current = 0;
    moveSeqRef.current = 0;

    let disposed = false;
    let retryTimer = 0;
    let retryCount = 0;
    let activeSocket: WebSocket | null = null;
    /** Alternate the ws query param across retries: unknown whether the
     *  world server wants `?ws=<workspaceId>` on the URL or not. */
    let attemptWithParam = true;
    let welcomed = false;

    /** Decide tile vs pixel space from an observed coordinate pair. */
    const observeCoords = (x: number, y: number) => {
      if (coordScaleRef.current !== -1) return;
      if (
        Math.abs(x) > PIXEL_PROOF ||
        Math.abs(y) > PIXEL_PROOF ||
        !Number.isInteger(x) ||
        !Number.isInteger(y)
      ) {
        // One large or fractional coordinate proves pixel space.
        coordScaleRef.current = 1;
        rescaleAll();
        return;
      }
      if (Math.abs(x) <= TILE_SUSPECT && Math.abs(y) <= TILE_SUSPECT) {
        // Small integers hint at tile space — require a few samples so a
        // pixel-space spawn near the origin is not misread.
        tileSuspectCountRef.current += 1;
        if (tileSuspectCountRef.current >= 3) {
          coordScaleRef.current = TILE_SIZE;
          rescaleAll();
        }
      }
    };

    const toScene = (x: number, y: number) => {
      const scale = coordScaleRef.current;
      if (scale === TILE_SIZE) {
        return { x: x * TILE_SIZE + TILE_SIZE / 2, y: y * TILE_SIZE + TILE_SIZE / 2 };
      }
      return { x, y };
    };

    const rescaleAll = () => {
      setState((previous) => {
        if (!Object.keys(rawPositionsRef.current).length) return previous;
        const players = { ...previous.players };
        for (const [id, raw] of Object.entries(rawPositionsRef.current)) {
          if (players[id]) players[id] = { ...players[id], ...toScene(raw.x, raw.y) };
        }
        const selfRaw = previous.selfId ? rawPositionsRef.current[previous.selfId] : undefined;
        return {
          ...previous,
          players,
          selfPosition: selfRaw ? toScene(selfRaw.x, selfRaw.y) : previous.selfPosition,
        };
      });
    };

    const applyPlayer = (player: WorldPlayer) => {
      observeCoords(player.x, player.y);
      rawPositionsRef.current[player.id] = { x: player.x, y: player.y };
      const scenePos = toScene(player.x, player.y);
      return { ...player, ...scenePos };
    };

    const connect = async () => {
      welcomed = false;
      try {
        const orgId = getSavedOrgId();
        if (!isGuest && !orgId) return;
        const response = isGuest
          ? await liveOfficeService.guestWorldToken(workspaceId)
          : await liveOfficeService.worldToken(orgId!, workspaceId);
        const raw = (response?.data ?? {}) as Record<string, unknown>;
        // Accept the credentials at the top level or one level nested
        // (e.g. data.world / data.server), whichever shape the API returns.
        const nested = [raw.world, raw.server, raw.connection].find(
          (v): v is Record<string, unknown> => Boolean(v && typeof v === "object"),
        );
        const data = { ...nested, ...raw };
        const token = String(data.token ?? data.ticket ?? "");
        const url = String(data.url ?? data.ws_url ?? data.endpoint ?? "");
        if (disposed) return;
        if (!token || !url) throw new Error("World token response is incomplete.");

        // The URL is usually an absolute ws(s):// one; resolve relative
        // paths against the API origin just in case.
        let socketUrl: URL;
        if (/^wss?:\/\//i.test(url)) {
          socketUrl = new URL(url);
        } else {
          const base = window.location.origin;
          const httpUrl = new URL(url, base);
          const wsScheme = httpUrl.protocol === "https:" ? "wss:" : "ws:";
          socketUrl = new URL(`${wsScheme}//${httpUrl.host}${httpUrl.pathname}${httpUrl.search}`);
        }
        if (attemptWithParam) socketUrl.searchParams.set("ws", workspaceId);
        const socket = new WebSocket(socketUrl.toString());
        activeSocket = socket;
        socketRef.current = socket;
        setState((previous) => ({ ...previous, status: "connecting" }));

        socket.addEventListener("open", () => {
          if (disposed) {
            socket.close();
            return;
          }
          retryCount = 0;
          // Bilingual auth: whichever field names the server expects.
          socket.send(JSON.stringify({ t: "auth", type: "auth", token, ticket: token }));
        });

        socket.addEventListener("message", (event) => {
          let message: Record<string, unknown>;
          try {
            message = JSON.parse(String(event.data)) as Record<string, unknown>;
          } catch {
            return;
          }

          const type = String(message.t ?? message.type ?? "");
          switch (type) {
            case "welcome": {
              welcomed = true;
              const selfRaw = message.you ?? message.self;
              const selfId =
                typeof selfRaw === "string"
                  ? selfRaw
                  : String((selfRaw as Record<string, unknown> | undefined)?.id ?? "");
              const players = Array.isArray(message.players)
                ? message.players
                    .map(asPlayer)
                    .filter((p): p is WorldPlayer => Boolean(p))
                    .map(applyPlayer)
                : [];
              setState((previous) => {
                const nextPlayers = Object.fromEntries(players.map((p) => [p.id, p]));
                const selfPlayer = selfId ? nextPlayers[selfId] : undefined;
                return {
                  players: nextPlayers,
                  selfId: selfId || previous.selfId,
                  selfPosition: selfPlayer
                    ? { x: selfPlayer.x, y: selfPlayer.y }
                    : previous.selfPosition,
                  selfCorrection: previous.selfCorrection,
                  status: "online",
                };
              });
              return;
            }
            case "join":
            case "joined": {
              const player = asPlayer(message.player);
              if (player) {
                const applied = applyPlayer(player);
                setState((previous) => ({
                  ...previous,
                  players: { ...previous.players, [applied.id]: applied },
                }));
              }
              return;
            }
            case "leave":
            case "left": {
              const id = String(message.id ?? "");
              if (id) {
                delete rawPositionsRef.current[id];
                setState((previous) => {
                  const players = { ...previous.players };
                  delete players[id];
                  return { ...previous, players };
                });
              }
              return;
            }
            case "state": {
              const list = Array.isArray(message.moves)
                ? message.moves
                : Array.isArray(message.players)
                  ? message.players
                  : [];
              const updates = list
                .map(asPlayer)
                .filter((p): p is WorldPlayer => Boolean(p))
                .map(applyPlayer);
              if (updates.length) {
                setState((previous) => {
                  const players = { ...previous.players };
                  for (const player of updates) {
                    // Never overwrite our own locally simulated position with
                    // a lagging server echo — only explicit corrections do.
                    if (player.id === previous.selfId) continue;
                    players[player.id] = { ...players[player.id], ...player };
                  }
                  return { ...previous, players };
                });
              }
              return;
            }
            case "moved": {
              const player = asPlayer(message);
              if (!player) return;
              const applied = applyPlayer(player);
              setState((previous) => {
                if (applied.id === previous.selfId) return previous; // our echo
                return {
                  ...previous,
                  players: {
                    ...previous.players,
                    [applied.id]: { ...previous.players[applied.id], ...applied },
                  },
                };
              });
              return;
            }
            case "correct":
            case "rejected": {
              const x = Number(message.x);
              const y = Number(message.y);
              if (!Number.isFinite(x) || !Number.isFinite(y)) return;
              observeCoords(x, y);
              const scenePos = toScene(x, y);
              setState((previous) => ({
                ...previous,
                selfPosition: scenePos,
                selfCorrection: { ...scenePos, nonce: (previous.selfCorrection?.nonce ?? 0) + 1 },
                players:
                  previous.selfId && previous.players[previous.selfId]
                    ? {
                        ...previous.players,
                        [previous.selfId]: { ...previous.players[previous.selfId], ...scenePos },
                      }
                    : previous.players,
              }));
              return;
            }
            case "status":
            case "presence": {
              const id = String(message.id ?? message.player_id ?? "");
              if (!id) return;
              const status = String(message.status ?? "");
              setState((previous) => ({
                ...previous,
                players: previous.players[id]
                  ? { ...previous.players, [id]: { ...previous.players[id], status } }
                  : previous.players,
              }));
              return;
            }
            default: {
              // Unknown dialect message — visible during a live test session.
              if (type) console.debug("[office-world] unhandled message", message);
              return;
            }
          }
        });

        socket.addEventListener("close", (event) => {
          if (disposed) return;
          if (socketRef.current === socket) socketRef.current = null;
          setState((previous) => ({ ...previous, status: "offline" }));
          // Permanent access/office errors are not retried.
          if ([4401, 4403, 4404, 4001, 4003, 4005].includes(event.code)) return;
          // If the socket died before welcome, the next attempt flips the
          // ws query-param style (param vs no-param).
          if (!welcomed) attemptWithParam = !attemptWithParam;
          const delay = Math.min(10000, 750 * 2 ** retryCount++);
          retryTimer = window.setTimeout(() => void connect(), delay);
        });

        socket.addEventListener("error", () => socket.close());
      } catch {
        if (disposed) return;
        setState((previous) => ({ ...previous, status: "offline" }));
        const delay = Math.min(10000, 750 * 2 ** retryCount++);
        retryTimer = window.setTimeout(() => void connect(), delay);
      }
    };

    void connect();

    return () => {
      disposed = true;
      window.clearTimeout(retryTimer);
      if (socketRef.current === activeSocket) socketRef.current = null;
      try {
        activeSocket?.send(JSON.stringify({ t: "leave", type: "leave" }));
      } catch {
        /* socket already closed */
      }
      activeSocket?.close(1000, "Leaving virtual office");
    };
  }, [workspaceId, isGuest]); // sessionKey derives from these

  const sendMove = useCallback((direction: "up" | "down" | "left" | "right") => {
    const socket = socketRef.current;
    const now = Date.now();
    if (!socket || socket.readyState !== WebSocket.OPEN || now - lastMoveAtRef.current < 100) return;
    lastMoveAtRef.current = now;
    moveSeqRef.current += 1;
    // Bilingual move message: `t`/`type` both present, seq for servers that
    // order per-step moves (ignored otherwise).
    socket.send(
      JSON.stringify({
        t: "move",
        type: "move",
        dir: direction,
        seq: moveSeqRef.current,
      }),
    );
  }, []);

  return {
    players: state.players,
    selfId: state.selfId,
    selfPosition: state.selfPosition,
    selfCorrection: state.selfCorrection,
    connected: state.status === "online",
    status: state.status,
    sendMove,
  };
}
