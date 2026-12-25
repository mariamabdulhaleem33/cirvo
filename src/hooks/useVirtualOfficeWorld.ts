import { useCallback, useEffect, useRef, useState } from "react";
import { getSavedOrgId } from "@/lib/auth";
import { liveOfficeService } from "@/services/workspaces.service";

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

interface WorldState {
  players: Record<string, WorldPlayer>;
  selfId: string | null;
  selfPosition: { x: number; y: number } | null;
  connected: boolean;
}

const emptyState: WorldState = {
  players: {},
  selfId: null,
  selfPosition: null,
  connected: false,
};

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

  const sessionKey = workspaceId ? `${workspaceId}|${isGuest}` : null;
  // Reset when the workspace session changes (render-phase adjust).
  const [prevSessionKey, setPrevSessionKey] = useState(sessionKey);
  if (prevSessionKey !== sessionKey) {
    setPrevSessionKey(sessionKey);
    setState(emptyState);
  }

  useEffect(() => {
    if (!workspaceId) return;

    let disposed = false;
    let retryTimer = 0;
    let retryCount = 0;
    let activeSocket: WebSocket | null = null;

    const connect = async () => {
      try {
        const orgId = getSavedOrgId();
        if (!isGuest && !orgId) return;
        const response = isGuest
          ? await liveOfficeService.guestWorldToken(workspaceId)
          : await liveOfficeService.worldToken(orgId!, workspaceId);
        const token = response?.data?.token;
        const url = response?.data?.url;
        if (disposed) return;
        if (!token || !url) throw new Error("World token response is incomplete.");

        const socketUrl = new URL(String(url));
        socketUrl.searchParams.set("ws", workspaceId);
        const socket = new WebSocket(socketUrl.toString());
        activeSocket = socket;
        socketRef.current = socket;

        socket.addEventListener("open", () => {
          if (disposed) {
            socket.close();
            return;
          }
          retryCount = 0;
          socket.send(JSON.stringify({ t: "auth", token }));
        });

        socket.addEventListener("message", (event) => {
          let message: Record<string, unknown>;
          try {
            message = JSON.parse(String(event.data)) as Record<string, unknown>;
          } catch {
            return;
          }

          const type = String(message.t ?? message.type ?? "");
          if (type === "welcome") {
            const self = message.self;
            const selfId = typeof self === "string"
              ? self
              : String((self as Record<string, unknown> | undefined)?.id ?? "");
            const players = Array.isArray(message.players)
              ? message.players.map(asPlayer).filter((p): p is WorldPlayer => Boolean(p))
              : [];
            setState((previous) => {
              const nextPlayers = Object.fromEntries(players.map((p) => [p.id, p]));
              const selfPlayer = selfId ? nextPlayers[selfId] : undefined;
              return {
                players: nextPlayers,
                selfId: selfId || previous.selfId,
                selfPosition: selfPlayer ? { x: selfPlayer.x, y: selfPlayer.y } : previous.selfPosition,
                connected: true,
              };
            });
            return;
          }

          if (type === "join") {
            const player = asPlayer(message.player);
            if (player) setState((previous) => ({ ...previous, players: { ...previous.players, [player.id]: player } }));
            return;
          }
          if (type === "leave") {
            const id = String(message.id ?? "");
            if (id) setState((previous) => {
              const players = { ...previous.players };
              delete players[id];
              return { ...previous, players };
            });
            return;
          }
          if (type === "state" && Array.isArray(message.moves)) {
            const updates = message.moves.map(asPlayer).filter((p): p is WorldPlayer => Boolean(p));
            if (updates.length) setState((previous) => {
              const players = { ...previous.players };
              for (const player of updates) players[player.id] = { ...players[player.id], ...player };
              const self = previous.selfId ? players[previous.selfId] : undefined;
              return {
                ...previous,
                players,
                selfPosition: self ? { x: self.x, y: self.y } : previous.selfPosition,
              };
            });
            return;
          }
          if (type === "correct") {
            const x = Number(message.x);
            const y = Number(message.y);
            if (Number.isFinite(x) && Number.isFinite(y)) {
              setState((previous) => ({
                ...previous,
                selfPosition: { x, y },
                players: previous.selfId && previous.players[previous.selfId]
                  ? { ...previous.players, [previous.selfId]: { ...previous.players[previous.selfId], x, y } }
                  : previous.players,
              }));
            }
            return;
          }
          if (type === "status") {
            const id = String(message.id ?? message.player_id ?? "");
            if (id) setState((previous) => ({
              ...previous,
              players: previous.players[id]
                ? { ...previous.players, [id]: { ...previous.players[id], status: String(message.status ?? "") } }
                : previous.players,
            }));
          }
        });

        socket.addEventListener("close", (event) => {
          if (disposed) return;
          if (socketRef.current === socket) socketRef.current = null;
          setState((previous) => ({ ...previous, connected: false }));
          // Expired tokens are refreshed; permanent access/office errors are not retried.
          if ([4403, 4404, 4001].includes(event.code)) return;
          const delay = Math.min(10000, 750 * 2 ** retryCount++);
          retryTimer = window.setTimeout(() => void connect(), delay);
        });

        socket.addEventListener("error", () => socket.close());
      } catch {
        if (disposed) return;
        const delay = Math.min(10000, 750 * 2 ** retryCount++);
        retryTimer = window.setTimeout(() => void connect(), delay);
      }
    };

    void connect();

    return () => {
      disposed = true;
      window.clearTimeout(retryTimer);
      if (socketRef.current === activeSocket) socketRef.current = null;
      activeSocket?.close(1000, "Leaving virtual office");
    };
  }, [workspaceId, isGuest]);  // sessionKey derives from these

  const sendMove = useCallback((direction: "up" | "down" | "left" | "right") => {
    const socket = socketRef.current;
    const now = Date.now();
    if (!socket || socket.readyState !== WebSocket.OPEN || now - lastMoveAtRef.current < 100) return;
    lastMoveAtRef.current = now;
    socket.send(JSON.stringify({ t: "move", dir: direction }));
  }, []);

  return { ...state, sendMove };
}
