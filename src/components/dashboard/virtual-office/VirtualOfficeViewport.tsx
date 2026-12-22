import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import OfficeAvatarMarker from "@/components/dashboard/virtual-office/OfficeAvatarMarker";
import OfficeFurnitureLayer from "@/components/dashboard/virtual-office/OfficeFurnitureLayer";
import { INITIAL_USER_POS, OFFICE_ZONES } from "@/constants/dashboard/virtualOfficeScene";
import type { OfficeOnlineMember } from "@/types/dashboard/virtualOffice";

interface VirtualOfficeViewportProps {
  members: OfficeOnlineMember[];
  selectedMemberId: string | null;
  resetKey: number;
  isMicOn: boolean;
  isCameraOn: boolean;
  isHandRaised: boolean;
  onSelectMember: (member: OfficeOnlineMember) => void;
  onRoomChange: (roomName: string) => void;
  onUserMove: () => void;
}

export default function VirtualOfficeViewport({
  members,
  selectedMemberId,
  resetKey,
  isMicOn,
  isCameraOn,
  isHandRaised,
  onSelectMember,
  onRoomChange,
  onUserMove,
}: VirtualOfficeViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [camera, setCamera] = useState({ zoom: 1, panX: 520, panY: 220 });
  const cameraRef = useRef(camera);
  cameraRef.current = camera;

  const dragRef = useRef({
    isDown: false,
    isPanning: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
  });

  const playerRef = useRef({
    x: INITIAL_USER_POS.x,
    y: INITIAL_USER_POS.y,
    targetX: INITIAL_USER_POS.x,
    targetY: INITIAL_USER_POS.y,
  });
  const [playerScreen, setPlayerScreen] = useState({ x: 520, y: 220 });
  const keysRef = useRef<Record<string, boolean>>({});
  const spacePressedRef = useRef(false);
  const lastRoomRef = useRef("Lobby");
  const movedNotifiedRef = useRef(false);

  const notifyMoveOnce = useCallback(() => {
    if (!movedNotifiedRef.current) {
      movedNotifiedRef.current = true;
      onUserMove();
    }
  }, [onUserMove]);

  const toIso = useCallback((x: number, y: number) => {
    const { zoom, panX, panY } = cameraRef.current;
    return {
      isoX: (x - y) * 0.86 * zoom + panX,
      isoY: (x + y) * 0.48 * zoom + panY,
    };
  }, []);

  const fromIso = useCallback((isoX: number, isoY: number) => {
    const { zoom, panX, panY } = cameraRef.current;
    const dx = (isoX - panX) / (0.86 * zoom);
    const dy = (isoY - panY) / (0.48 * zoom);
    return { x: (dx + dy) / 2, y: (dy - dx) / 2 };
  }, []);

  // Reset view & position
  useEffect(() => {
    const el = containerRef.current;
    const panX = el ? el.clientWidth / 2 : 520;
    const panY = el ? el.clientHeight / 2 - 40 : 220;
    const next = { zoom: 1, panX, panY };
    cameraRef.current = next;
    setCamera(next);

    playerRef.current = {
      ...INITIAL_USER_POS,
      targetX: INITIAL_USER_POS.x,
      targetY: INITIAL_USER_POS.y,
    };
    lastRoomRef.current = "Lobby";
    onRoomChange("Lobby");
  }, [resetKey, onRoomChange]);

  // Focus member room
  useEffect(() => {
    if (!selectedMemberId) return;
    const member = members.find((m) => m.id === selectedMemberId);
    if (!member) return;
    const zone = OFFICE_ZONES.find((z) => z.name === member.room);
    if (!zone) return;
    playerRef.current.targetX = zone.x + zone.width / 2;
    playerRef.current.targetY = zone.y + zone.depth / 2;
  }, [selectedMemberId, members]);

  // WASD + Space for pan
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        spacePressedRef.current = true;
        return;
      }
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        keysRef.current[k] = true;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        spacePressedRef.current = false;
        return;
      }
      keysRef.current[e.key.toLowerCase()] = false;
    };
    const onBlur = () => {
      keysRef.current = {};
      spacePressedRef.current = false;
      dragRef.current.isDown = false;
      dragRef.current.isPanning = false;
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

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const p = playerRef.current;
      const speed = 3.2;
      let moved = false;

      if (keysRef.current.w || keysRef.current.arrowup) { p.targetY -= speed; moved = true; }
      if (keysRef.current.s || keysRef.current.arrowdown) { p.targetY += speed; moved = true; }
      if (keysRef.current.a || keysRef.current.arrowleft) { p.targetX -= speed; moved = true; }
      if (keysRef.current.d || keysRef.current.arrowright) { p.targetX += speed; moved = true; }

      p.x += (p.targetX - p.x) * 0.16;
      p.y += (p.targetY - p.y) * 0.16;
      if (moved) notifyMoveOnce();

      const activeZone = OFFICE_ZONES.find(
        (z) => p.x >= z.x && p.x <= z.x + z.width && p.y >= z.y && p.y <= z.y + z.depth
      );
      if (activeZone && activeZone.name !== lastRoomRef.current) {
        lastRoomRef.current = activeZone.name;
        onRoomChange(activeZone.name);
      }

      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

      for (const zone of OFFICE_ZONES) {
        const p1 = toIso(zone.x, zone.y);
        const p2 = toIso(zone.x + zone.width, zone.y);
        const p3 = toIso(zone.x + zone.width, zone.y + zone.depth);
        const p4 = toIso(zone.x, zone.y + zone.depth);

        ctx.beginPath();
        ctx.moveTo(p1.isoX, p1.isoY);
        ctx.lineTo(p2.isoX, p2.isoY);
        ctx.lineTo(p3.isoX, p3.isoY);
        ctx.lineTo(p4.isoX, p4.isoY);
        ctx.closePath();

        const isCurrent = activeZone?.id === zone.id;
        ctx.fillStyle = isCurrent ? "rgba(99, 102, 241, 0.22)" : "rgba(255, 255, 255, 0.05)";
        ctx.strokeStyle = isCurrent ? zone.accent : "rgba(255, 255, 255, 0.16)";
        ctx.lineWidth = isCurrent ? 2 : 1;
        ctx.fill();
        ctx.stroke();

        const center = toIso(zone.x + zone.width / 2, zone.y + zone.depth / 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
        ctx.font = "600 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(zone.name, center.isoX, center.isoY - 34 * cameraRef.current.zoom);
      }

      const screenPos = toIso(p.x, p.y);
      setPlayerScreen((prev) =>
        Math.abs(prev.x - screenPos.isoX) > 0.5 || Math.abs(prev.y - screenPos.isoY) > 0.5
          ? { x: screenPos.isoX, y: screenPos.isoY }
          : prev
      );

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [onRoomChange, notifyMoveOnce, toIso]);

  const memberPositions = useMemo(() => {
    return members.map((member, idx) => {
      if (member.isCurrentUser) {
        return { member, x: playerScreen.x, y: playerScreen.y };
      }
      const zone = OFFICE_ZONES.find((z) => z.name === member.room) ?? OFFICE_ZONES[0];
      const wx = zone.x + 55 + ((idx * 48) % Math.max(60, zone.width - 90));
      const wy = zone.y + 65 + ((idx * 35) % Math.max(60, zone.depth - 90));
      const pos = toIso(wx, wy);
      return { member, x: pos.isoX, y: pos.isoY };
    });
  }, [members, playerScreen, toIso, camera]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const forcePan = e.button === 1 || e.button === 2 || e.shiftKey || spacePressedRef.current;
    dragRef.current = {
      isDown: true,
      isPanning: forcePan,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.isDown) return;

    const dx = e.clientX - st.lastX;
    const dy = e.clientY - st.lastY;
    st.lastX = e.clientX;
    st.lastY = e.clientY;

    if (!st.isPanning && Math.hypot(e.clientX - st.startX, e.clientY - st.startY) > 6) {
      st.isPanning = true;
    }

    if (st.isPanning) {
      setCamera((prev) => {
        const next = { ...prev, panX: prev.panX + dx, panY: prev.panY + dy };
        cameraRef.current = next;
        return next;
      });
      notifyMoveOnce();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.isDown) return;

    const wasPanning = st.isPanning;
    st.isDown = false;
    st.isPanning = false;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!wasPanning && e.button === 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      const world = fromIso(e.clientX - rect.left, e.clientY - rect.top);
      playerRef.current.targetX = world.x;
      playerRef.current.targetY = world.y;
      notifyMoveOnce();
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const factor = e.deltaY > 0 ? 0.9 : 1.11;

    setCamera((prev) => {
      const nextZoom = Math.min(1.8, Math.max(0.55, Number((prev.zoom * factor).toFixed(3))));
      const ratio = nextZoom / prev.zoom;
      const next = {
        zoom: nextZoom,
        panX: cx - (cx - prev.panX) * ratio,
        panY: cy - (cy - prev.panY) * ratio,
      };
      cameraRef.current = next;
      return next;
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
      className="absolute inset-0 overflow-hidden cursor-grab active:cursor-grabbing select-none touch-none"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      <OfficeFurnitureLayer
        zoom={camera.zoom}
        panX={camera.panX}
        panY={camera.panY}
        toIso={toIso}
      />

      {memberPositions.map(({ member, x, y }) => (
        <OfficeAvatarMarker
          key={member.id}
          member={member}
          x={x}
          y={y}
          zoom={camera.zoom}
          isSelected={selectedMemberId === member.id}
          isMicOn={member.isCurrentUser ? isMicOn : false}
          isCameraOn={member.isCurrentUser ? isCameraOn : false}
          isHandRaised={member.isCurrentUser ? isHandRaised : false}
          onClick={() => onSelectMember(member)}
        />
      ))}
    </div>
  );
}