import { useCallback, useEffect, useRef, useState } from "react";
import { getSavedOrgId } from "@/lib/auth";
import { liveOfficeService } from "@/services/workspaces.service";

interface WorldMessage {
  t?: string;
  type?: string;
  [key: string]: unknown;
}

interface UseVirtualOfficeWorldOptions {
  workspaceId?: string;
  enabled?: boolean;
  isGuest?: boolean;
  onMessage?: (message: WorldMessage) => void;
}

export function useVirtualOfficeWorld({
  workspaceId,
  enabled = true,
  isGuest = false,
  onMessage,
}: UseVirtualOfficeWorldOptions) {
  const onMessageRef = useRef(onMessage);
  const socketRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (!enabled || !workspaceId) {
      setConnected(false);
      setError(null);
      return;
    }

    setConnected(false);
    setError(null);
    let disposed = false;
    let socket: WebSocket | null = null;
    let retryTimer: number | null = null;
    let retryAttempt = 0;

    const connect = async () => {
      try {
        const orgId = getSavedOrgId();
        const response = isGuest
          ? await liveOfficeService.guestWorldToken(workspaceId)
          : orgId
            ? await liveOfficeService.worldToken(orgId, workspaceId)
            : null;
        const token = response?.data?.token;
        const endpoint = response?.data?.url;
        if (disposed) return;
        if (!token || !endpoint) {
          throw new Error("The world token response is missing its URL or token.");
        }

        const url = new URL(String(endpoint));
        url.searchParams.set("ws", workspaceId);
        socket = new WebSocket(url.toString());
        socketRef.current = socket;

        socket.onopen = () => {
          if (disposed || !socket) return;
          // The protocol requires auth to be the first message, within five seconds.
          socket.send(JSON.stringify({ t: "auth", token: String(token) }));
          setConnected(false);
          setError(null);
        };

        socket.onmessage = (event) => {
          try {
            const message = JSON.parse(String(event.data)) as WorldMessage;
            if ((message.t ?? message.type) === "welcome") {
              retryAttempt = 0;
              setConnected(true);
            }
            onMessageRef.current?.(message);
          } catch {
            setError("The office server sent an unreadable message.");
          }
        };

        socket.onerror = () => {
          if (!disposed) setError("The live office connection encountered a network error.");
        };

        socket.onclose = (event) => {
          if (disposed) return;
          if (socketRef.current === socket) socketRef.current = null;
          setConnected(false);
          // These codes indicate revoked access, unavailable office, or a newer tab.
          if ([4001, 4403, 4404].includes(event.code)) {
            setError(
              event.code === 4001
                ? "The office is already open in another tab."
                : event.code === 4403
                  ? "Access to this office was revoked or there is no available space."
                  : "This office is currently unavailable.",
            );
            return;
          }
          if (retryTimer !== null) window.clearTimeout(retryTimer);
          const delay = Math.min(1000 * 2 ** retryAttempt, 15000);
          retryAttempt += 1;
          retryTimer = window.setTimeout(() => void connect(), delay);
        };
      } catch (cause) {
        if (disposed) return;
        setConnected(false);
        setError(cause instanceof Error ? cause.message : "Unable to connect to the live office.");
        if (retryTimer !== null) window.clearTimeout(retryTimer);
        const delay = Math.min(1000 * 2 ** retryAttempt, 15000);
        retryAttempt += 1;
        retryTimer = window.setTimeout(() => void connect(), delay);
      }
    };

    void connect();

    return () => {
      disposed = true;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      socketRef.current = null;
      if (socket) {
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;
        socket.close();
      }
    };
  }, [workspaceId, enabled, isGuest]);

  const sendMove = useCallback((dir: "up" | "down" | "left" | "right") => {
    const socket = socketRef.current;
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ t: "move", dir }));
    }
  }, []);

  return { connected, error, sendMove };
}
