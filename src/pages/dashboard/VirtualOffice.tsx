import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Building2 } from "lucide-react";
import { toast } from "sonner";
import VirtualOfficeViewport, {
  type VirtualOfficeViewportHandle,
} from "@/components/dashboard/virtual-office/VirtualOfficeViewport";
import MeetingPanel from "@/components/dashboard/virtual-office/MeetingPanel";
import Btn from "@/components/ui/Btn";
import { OFFICE_ROOMS } from "@/constants/dashboard/virtualOfficeScene";
import { useSettings } from "@/context/SettingsContext";
import { useLiveKitMedia } from "@/hooks/useLiveKitMedia";
import { useVirtualOfficeWorld } from "@/hooks/useVirtualOfficeWorld";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import { getSavedOrgId } from "@/lib/auth";
import { roomAt } from "@/lib/officeWalk";
import { presenceService, workspacesService } from "@/services/workspaces.service";
import type { ApiRoom } from "@/types/api";
import type { OfficeOnlineMember } from "@/types/dashboard/virtualOffice";

interface VirtualOfficeProps {
  role: "admin" | "mentor" | "student" | "guest";
}

interface RoomEntry {
  id: string;
  name: string;
}

interface ResolvedWorkspace {
  id: string;
  name: string;
  roomsByKey: Record<string, RoomEntry>;
}

interface RawPresenceMember {
  id?: string | number;
  membership?: {
    id?: string | number;
    name?: string;
    role?: OfficeOnlineMember["role"];
    avatar?: { color?: string; [key: string]: unknown };
  };
  place?: string | null;
  presence?: string;
  userId?: string | number;
  user_id?: string | number;
  name?: string;
  full_name?: string;
  role?: OfficeOnlineMember["role"];
  roomId?: string | null;
  room_id?: string | null;
  roomKey?: string | null;
  room_key?: string | null;
  hasMicOn?: boolean;
  micOn?: boolean;
  hasCameraOn?: boolean;
  cameraOn?: boolean;
  isHandRaised?: boolean;
  handRaised?: boolean;
  isSpeaking?: boolean;
  avatarBg?: string;
  avatarColor?: string;
}

const ROOM_SLOTS_STORAGE_PREFIX = "cirvo_office_room_slots_";

function loadSavedRoomSlots(workspaceId: string): Record<string, string> {
  try {
    const raw = localStorage.getItem(`${ROOM_SLOTS_STORAGE_PREFIX}${workspaceId}`);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function saveRoomSlots(workspaceId: string, slots: Record<string, string>) {
  try {
    localStorage.setItem(
      `${ROOM_SLOTS_STORAGE_PREFIX}${workspaceId}`,
      JSON.stringify(slots),
    );
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }
}

function extractPresenceList(payload: unknown): RawPresenceMember[] {
  if (Array.isArray(payload)) return payload as RawPresenceMember[];
  if (!payload || typeof payload !== "object") return [];

  const obj = payload as Record<string, unknown>;
  const candidates = [
    obj.members,
    obj.onlineMembers,
    obj.online_members,
    obj.participants,
    obj.data,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate as RawPresenceMember[];
    if (candidate && typeof candidate === "object") {
      const nested = candidate as Record<string, unknown>;
      for (const key of ["members", "participants", "items", "list"]) {
        if (Array.isArray(nested[key])) {
          return nested[key] as RawPresenceMember[];
        }
      }
    }
  }
  return [];
}

export default function VirtualOffice({ role }: VirtualOfficeProps) {
  const { t } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = role === "admin";

  const viewportRef = useRef<VirtualOfficeViewportHandle | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [walkRequest, setWalkRequest] = useState<{
    roomId: string | null;
    memberId?: string;
    nonce: number;
  } | null>(null);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [panelExpanded, setPanelExpanded] = useState(false);
  const [remoteMembers, setRemoteMembers] = useState<OfficeOnlineMember[]>([]);
  const [worldCorrection, setWorldCorrection] = useState<{ x: number; y: number; nonce: number } | null>(null);

  const navState =
    (location.state as {
      workspaceId?: string;
      roomId?: string;
      roomKey?: string;
      roomName?: string;
      directJoin?: boolean;
    } | null) ?? null;

  const [loadingWorkspace, setLoadingWorkspace] = useState(true);
  const [resolvedWorkspace, setResolvedWorkspace] =
    useState<ResolvedWorkspace | null>(null);
  const [joinedRoomId, setJoinedRoomId] = useState<string | null>(null);
  const [toastReady, setToastReady] = useState(false);

  const entrySourceRef = useRef<"init" | "nav" | "viewport">("init");
  const lastToastedRoomRef = useRef<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const isWorkspaceMissing = !loadingWorkspace && !resolvedWorkspace;

  const rooms = useMemo(() => {
    return OFFICE_ROOMS.map((r: any) => {
      const backendRoom = resolvedWorkspace?.roomsByKey[r.id];
      const customName = backendRoom?.name?.trim() ?? "";
      const isActive = Boolean(backendRoom && customName);
      return {
        ...r,
        name: customName
          ? { ar: customName, en: customName }
          : { ar: "", en: "" },
        label: customName,
        isActive,
      };
    });
  }, [resolvedWorkspace?.roomsByKey]);

  const joinedRoom = rooms.find((r) => r.id === joinedRoomId) ?? null;
  const isJoinedRoomActive = Boolean(joinedRoom?.isActive);

  const {
    micOn: isMicOn,
    cameraOn: isCameraOn,
    sharing: isScreenSharing,
    micSpeaking,
    cameraStream,
    screenStream,
    remoteStreams,
    remoteScreenStreams,
    remoteSpeakingIds,
    remoteMicIds,
    mediaError,
    toggleMic,
    toggleCamera,
    toggleScreenShare,
  } = useLiveKitMedia({
    workspaceId: resolvedWorkspace?.id,
    roomKey: isWorkspaceMissing || !isJoinedRoomActive ? null : joinedRoomId,
    roomId: joinedRoomId ? resolvedWorkspace?.roomsByKey[joinedRoomId]?.id ?? null : null,
    isGuest: role === "guest",
  });

  const currentUserMember = useMemo<OfficeOnlineMember>(() => {
    let savedName = "";
    let savedId = "current-user";

    try {
      const rawUser =
        localStorage.getItem("cirvo_user") ??
        localStorage.getItem("user") ??
        localStorage.getItem("auth_user");
      if (rawUser) {
        const parsed = JSON.parse(rawUser) as {
          id?: string | number;
          name?: string;
          full_name?: string;
        };
        if (parsed?.id) savedId = String(parsed.id);
        savedName = String(parsed?.name ?? parsed?.full_name ?? "").trim();
      }
    } catch {
      // تجاهل أخطاء قراءة التخزين المحلي
    }

    const fallbackName = t("You", "أنتِ");
    const displayName = savedName || fallbackName;
    const bg = avatarColorOf(savedId || displayName);

    return {
      id: savedId,
      name: displayName,
      initials: initialsOf(displayName) || "أ",
      role,
      roomId: joinedRoomId ?? "",
      avatarBg: bg,
      avatarColor: "#ffffff",
      isCurrentUser: true,
      hasMicOn: isMicOn,
      hasCameraOn: isCameraOn,
      isHandRaised,
      isSpeaking: micSpeaking,
    };
  }, [role, joinedRoomId, isMicOn, isCameraOn, isHandRaised, micSpeaking, t]);

  const handleWorldMessage = useCallback((message: { t?: string; type?: string; [key: string]: unknown }) => {
    const eventType = String(message.t ?? message.type ?? "");
    const toMember = (value: unknown): OfficeOnlineMember | null => {
      if (!value || typeof value !== "object") return null;
      const player = value as Record<string, unknown>;
      const id = String(player.id ?? "").trim();
      const name = String(player.name ?? "").trim();
      if (!id || id === currentUserMember.id || !name) return null;
      const rawRole = String(player.role ?? "student");
      const memberRole: OfficeOnlineMember["role"] =
        rawRole === "admin" || rawRole === "mentor" || rawRole === "student" || rawRole === "guest"
          ? rawRole
          : "student";
      return {
        id,
        name,
        initials: initialsOf(name) || "ع",
        role: memberRole,
        roomId: Number.isFinite(Number(player.x)) && Number.isFinite(Number(player.y))
          ? roomAt(Number(player.x), Number(player.y)) ?? ""
          : "",
        avatarBg: avatarColorOf(id),
        avatarColor: "#ffffff",
        isCurrentUser: false,
        hasMicOn: false,
        hasCameraOn: Boolean(remoteStreams[id]),
        ...(Number.isFinite(Number(player.x)) && Number.isFinite(Number(player.y))
          ? { worldX: Number(player.x), worldY: Number(player.y) }
          : {}),
      };
    };

    if (eventType === "welcome" && Array.isArray(message.players)) {
      const next = message.players
        .map(toMember)
        .filter((member): member is OfficeOnlineMember => Boolean(member));
      setRemoteMembers(next);
    } else if (eventType === "join") {
      const member = toMember(message.player);
      if (member) {
        setRemoteMembers((previous) => [
          ...previous.filter((item) => item.id !== member.id),
          member,
        ]);
      }
    } else if (eventType === "leave") {
      const id = String(message.id ?? "").trim();
      if (id) setRemoteMembers((previous) => previous.filter((item) => item.id !== id));
    } else if (eventType === "state" && message.moves) {
      const moves = Array.isArray(message.moves)
        ? message.moves
        : Object.entries(message.moves as Record<string, unknown>).map(([id, position]) => ({
            id,
            ...(position && typeof position === "object" ? position as Record<string, unknown> : {}),
          }));
      const positions = new Map<string, { x: number; y: number }>();
      for (const move of moves) {
        if (!move || typeof move !== "object") continue;
        const position = move as Record<string, unknown>;
        const tuple = Array.isArray(move) ? move : null;
        const id = String(position.id ?? position.player_id ?? tuple?.[0] ?? "").trim();
        const x = Number(position.x ?? tuple?.[1]);
        const y = Number(position.y ?? tuple?.[2]);
        if (id && Number.isFinite(x) && Number.isFinite(y)) positions.set(id, { x, y });
      }
      if (positions.size) {
        setRemoteMembers((previous) => previous.map((member) => {
          const position = positions.get(member.id);
          return position
            ? {
                ...member,
                worldX: position.x,
                worldY: position.y,
                roomId: roomAt(position.x, position.y) ?? "",
              }
            : member;
        }));
      }
    } else if (eventType === "correct") {
      const x = Number(message.x);
      const y = Number(message.y);
      if (Number.isFinite(x) && Number.isFinite(y)) {
        setWorldCorrection((previous) => ({ x, y, nonce: (previous?.nonce ?? 0) + 1 }));
      }
    }
  }, [currentUserMember.id, remoteStreams]);

  const { connected: worldConnected, error: worldError, sendMove } = useVirtualOfficeWorld({
    workspaceId: resolvedWorkspace?.id,
    enabled: Boolean(resolvedWorkspace?.id),
    isGuest: role === "guest",
    onMessage: handleWorldMessage,
  });

  useEffect(() => {
    if (!resolvedWorkspace?.id) {
      setRemoteMembers([]);
      return;
    }

    let active = true;
    const orgId = getSavedOrgId();
    if (!orgId || role === "guest") {
      setRemoteMembers([]);
      return;
    }

    const roomIdToKey = new Map<string, string>();
    for (const [key, entry] of Object.entries(resolvedWorkspace.roomsByKey)) {
      if (entry?.id) roomIdToKey.set(entry.id, key);
    }

    const validRoomKeys = new Set(OFFICE_ROOMS.map((r) => r.id));

    async function syncPresence() {
      try {
        const rawRes = await presenceService.list(orgId);
        if (!active) return;

        const rawList = extractPresenceList(rawRes);
        const deduped = new Map<string, OfficeOnlineMember>();

        for (const item of rawList) {
          const membership = item.membership;
          const memberId = String(
            membership?.id ?? item.id ?? item.userId ?? item.user_id ?? "",
          ).trim();
          if (!memberId || memberId === currentUserMember.id) continue;

          const name =
            String(membership?.name ?? item.name ?? item.full_name ?? "").trim() ||
            t("Member", "عضو");

          const rawRoomKey = String(item.roomKey ?? item.room_key ?? "").trim();
          const rawRoomId = String(item.roomId ?? item.room_id ?? "").trim();
          const place = String(item.place ?? "").trim();
          const placeRoom = Object.entries(resolvedWorkspace!.roomsByKey).find(
            ([, entry]) => entry.name.toLocaleLowerCase() === place.toLocaleLowerCase(),
          )?.[0] ?? "";
          const mappedRoomId =
            (rawRoomKey && validRoomKeys.has(rawRoomKey) ? rawRoomKey : "") ||
            (rawRoomId && roomIdToKey.get(rawRoomId)) ||
            (rawRoomId && validRoomKeys.has(rawRoomId) ? rawRoomId : "") ||
            placeRoom;

          const memberRole: OfficeOnlineMember["role"] =
            (membership?.role ?? item.role) === "admin" ||
            (membership?.role ?? item.role) === "mentor" ||
            (membership?.role ?? item.role) === "student" ||
            (membership?.role ?? item.role) === "guest"
              ? (membership?.role ?? item.role) as OfficeOnlineMember["role"]
              : "student";

          deduped.set(memberId, {
            id: memberId,
            name,
            initials: initialsOf(name) || "ع",
            role: memberRole,
            roomId: mappedRoomId,
            avatarBg: item.avatarBg || membership?.avatar?.color || avatarColorOf(memberId || name),
            avatarColor: item.avatarColor || "#ffffff",
            isCurrentUser: false,
            hasMicOn: Boolean(item.hasMicOn ?? item.micOn ?? false),
            hasCameraOn: Boolean(
              item.hasCameraOn ??
                item.cameraOn ??
                Boolean(remoteStreams[memberId]),
            ),
            isHandRaised: Boolean(item.isHandRaised ?? item.handRaised ?? false),
            isSpeaking: Boolean(item.isSpeaking ?? false),
          });
        }

        if (active) {
          setRemoteMembers((previous) => {
            const previousById = new Map(previous.map((member) => [member.id, member]));
            return Array.from(deduped.values()).map((member) => {
              const oldMember = previousById.get(member.id);
              return oldMember?.worldX !== undefined && oldMember.worldY !== undefined
                ? { ...member, worldX: oldMember.worldX, worldY: oldMember.worldY }
                : member;
            });
          });
        }
      } catch {
        // الإبقاء على المستخدم الحالي دون كسر الواجهة
      }
    }

    syncPresence();
    const timer = window.setInterval(syncPresence, 10000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [resolvedWorkspace, currentUserMember.id, remoteStreams, role, t]);

  const members = useMemo<OfficeOnlineMember[]>(() => {
    const others = remoteMembers
      .filter((member) => member.id !== currentUserMember.id)
      .map((member) => ({
        ...member,
        isSpeaking: remoteSpeakingIds.includes(member.id),
        hasMicOn: remoteMicIds.includes(member.id) || Boolean(member.hasMicOn),
        hasCameraOn: Boolean(remoteStreams[member.id]) || Boolean(member.hasCameraOn),
      }));
    return [currentUserMember, ...others];
  }, [currentUserMember, remoteMembers, remoteSpeakingIds, remoteMicIds, remoteStreams]);

  const handleRoomChange = useCallback(
    (nextRoomId: string | null) => {
      if (loadingWorkspace) return;
      entrySourceRef.current = "viewport";
      setJoinedRoomId((prev) => (prev === nextRoomId ? prev : nextRoomId));
    },
    [loadingWorkspace],
  );

  const handleToggleHand = useCallback(async () => {
    if (!resolvedWorkspace || !joinedRoomId) return;
    const roomId = resolvedWorkspace.roomsByKey[joinedRoomId]?.id;
    if (!roomId) return;
    const next = !isHandRaised;
    try {
      if (role === "guest") {
        await liveOfficeService.guestRaiseHand(resolvedWorkspace.id, roomId, next);
      } else {
        const orgId = getSavedOrgId();
        if (!orgId) throw new Error("Organization session is missing.");
        await liveOfficeService.raiseHand(orgId, resolvedWorkspace.id, roomId, next);
      }
      setIsHandRaised(next);
    } catch {
      toast.error(t("Could not update your raised hand.", "تعذر تحديث حالة رفع اليد."));
    }
  }, [resolvedWorkspace, joinedRoomId, isHandRaised, role, t]);

  const handleUserMove = useCallback(() => {
    // جاهز لأي منطق إضافي عند حركة المستخدم
  }, []);

  const handleSelectMember = useCallback((member: OfficeOnlineMember) => {
    entrySourceRef.current = "viewport";
    setWalkRequest((prev) => ({
      roomId: member.roomId,
      memberId: member.id,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  }, []);

  const handleExitOffice = useCallback(() => {
    entrySourceRef.current = "init";
    setJoinedRoomId(null);
    setToastReady(false);
    setResetKey((k) => k + 1);
    navigate(-1);
  }, [navigate]);

  useEffect(() => {
    let active = true;

    async function loadWorkspace() {
      const orgId = getSavedOrgId();
      if (!orgId) {
        if (active) {
          setResolvedWorkspace(null);
          setLoadingWorkspace(false);
        }
        return;
      }

      try {
        setLoadingWorkspace(true);
        const listRes = await workspacesService.list(orgId);
        const workspaces = listRes?.data ?? [];

        if (workspaces.length === 0) {
          if (active) {
            setResolvedWorkspace(null);
            setLoadingWorkspace(false);
          }
          return;
        }

        const ws =
          workspaces.find((w) => w.id === navState?.workspaceId) ??
          workspaces[0];

        let apiRooms: ApiRoom[] = Array.isArray(ws.rooms) ? ws.rooms : [];
        if (
          apiRooms.length === 0 &&
          typeof workspacesService.get === "function"
        ) {
          try {
            const detailRes = await workspacesService.get(orgId, ws.id);
            const detailRooms =
              (detailRes as { data?: { rooms?: ApiRoom[] }; rooms?: ApiRoom[] })
                ?.data?.rooms ??
              (detailRes as { rooms?: ApiRoom[] })?.rooms;
            if (Array.isArray(detailRooms)) {
              apiRooms = detailRooms;
            }
          } catch {
            // الاحتفاظ بقائمة الغرف المتاحة من list
          }
        }

        const sortedRooms = [...apiRooms].sort((a, b) => {
          const timeA =
            Date.parse(
              String(
                (a as { createdAt?: string; created_at?: string }).createdAt ??
                  (a as { createdAt?: string; created_at?: string })
                    .created_at ??
                  "",
              ),
            ) || 0;
          const timeB =
            Date.parse(
              String(
                (b as { createdAt?: string; created_at?: string }).createdAt ??
                  (b as { createdAt?: string; created_at?: string })
                    .created_at ??
                  "",
              ),
            ) || 0;
          if (timeA !== timeB) return timeA - timeB;
          return String(a.id).localeCompare(String(b.id));
        });

        const savedSlots = loadSavedRoomSlots(ws.id);
        const nextSlots: Record<string, string> = {};
        const roomsByKey: Record<string, RoomEntry> = {};
        const usedBackendIds = new Set<string>();
        const validKeys = new Set(OFFICE_ROOMS.map((or) => or.id));

        // 1. تثبيت الغرف في خاناتها المحفوظة بدون تغيير أماكنها
        for (const r of sortedRooms) {
          const savedKey = savedSlots[r.id];
          const cleanName = String(r.name ?? "").trim();
          if (
            savedKey &&
            validKeys.has(savedKey) &&
            !roomsByKey[savedKey] &&
            cleanName
          ) {
            roomsByKey[savedKey] = { id: r.id, name: cleanName };
            nextSlots[r.id] = savedKey;
            usedBackendIds.add(r.id);
          }
        }

        // 2. الغرف الجديدة تأخذ أول خانة فاضية بالترتيب (بدون شفت حسب الاسم)
        for (const r of sortedRooms) {
          if (usedBackendIds.has(r.id)) continue;
          const cleanName = String(r.name ?? "").trim();
          if (!cleanName) continue;
          const firstEmpty = OFFICE_ROOMS.find((or) => !roomsByKey[or.id]);
          if (firstEmpty) {
            roomsByKey[firstEmpty.id] = { id: r.id, name: cleanName };
            nextSlots[r.id] = firstEmpty.id;
            usedBackendIds.add(r.id);
          }
        }

        saveRoomSlots(ws.id, nextSlots);

        if (active) {
          setResolvedWorkspace({
            id: ws.id,
            name: ws.name,
            roomsByKey,
          });

          // أول ما يدخل من الباب مفيش أي اجتماع مفتوح تلقائيًا
          entrySourceRef.current = "init";
          setJoinedRoomId(null);
          if (navState?.directJoin) {
            window.history.replaceState({}, document.title);
          }
        }
      } catch {
        if (active) {
          setResolvedWorkspace(null);
        }
      } finally {
        if (active) {
          setLoadingWorkspace(false);
        }
      }
    }

    loadWorkspace();
    return () => {
      active = false;
    };
  }, [
    navState?.workspaceId,
    navState?.roomId,
    navState?.roomKey,
    navState?.roomName,
    navState?.directJoin,
  ]);

  useEffect(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }

    if (loadingWorkspace || !joinedRoomId) {
      setToastReady(false);
      lastToastedRoomRef.current = null;
      return;
    }

    const delayMs = entrySourceRef.current === "nav" ? 450 : 900;
    toastTimerRef.current = window.setTimeout(() => {
      setToastReady(true);
    }, delayMs);

    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
    };
  }, [loadingWorkspace, joinedRoomId]);

  useEffect(() => {
    if (!toastReady || loadingWorkspace || !joinedRoom) {
      return;
    }
    if (lastToastedRoomRef.current === joinedRoom.id) return;
    lastToastedRoomRef.current = joinedRoom.id;

    if (!joinedRoom.isActive) {
      toast.info(
        t(
          "This room has no active meeting configured yet.",
          "هذه الغرفة غير مفعّلة للاجتماعات حاليًا.",
        ),
      );
      return;
    }

    toast.success(
      t(`Joined ${joinedRoom.label}`, `تم دخول غرفة ${joinedRoom.label}`),
    );
  }, [toastReady, loadingWorkspace, joinedRoom, t]);

  return (
    <div className="relative h-[calc(100vh-5rem)] w-full overflow-hidden rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-[#0b132b]">
      <div
        className={`h-full w-full transition duration-300 ${
          isWorkspaceMissing ? "blur-md pointer-events-none select-none" : ""
        }`}
      >
        <VirtualOfficeViewport
          viewportRef={viewportRef}
          rooms={rooms}
          members={members}
          resetKey={resetKey}
          walkRequest={walkRequest}
          isMicOn={isMicOn}
          isCameraOn={isCameraOn}
          isHandRaised={isHandRaised}
          onRoomChange={handleRoomChange}
          onUserMove={handleUserMove}
          onSelectMember={handleSelectMember}
          onExitOffice={handleExitOffice}
          onWorldMove={sendMove}
          worldCorrection={worldCorrection}
        />
      </div>

      {joinedRoom && isJoinedRoomActive && (
        <div className="pointer-events-auto absolute top-4 inset-e-4 z-20 w-[calc(100%-2rem)] max-w-sm">
          <MeetingPanel
            room={joinedRoom}
            participants={members}
            isMicOn={isMicOn}
            isCameraOn={isCameraOn}
            isHandRaised={isHandRaised}
            isScreenSharing={isScreenSharing}
            cameraStream={cameraStream}
            screenStream={screenStream}
            remoteStreams={remoteStreams}
            remoteScreenStreams={remoteScreenStreams}
            onLeaveMeeting={() => {
              entrySourceRef.current = "init";
              lastToastedRoomRef.current = null;
              setToastReady(false);
              setJoinedRoomId(null);
              setPanelExpanded(false);
              setWalkRequest((prev) => ({
                roomId: null,
                nonce: (prev?.nonce ?? 0) + 1,
              }));
            }}
            onToggleMic={toggleMic}
            onToggleCamera={toggleCamera}
            onToggleHand={handleToggleHand}
            onToggleScreenShare={toggleScreenShare}
            expanded={panelExpanded}
            onToggleExpanded={setPanelExpanded}
          />
        </div>
      )}

      <div className="absolute top-4 inset-s-4 z-20 rounded-full border border-white/10 bg-[#0b132b]/85 px-3 py-1.5 text-[10px] font-semibold text-white/75 backdrop-blur">
        <span className={`me-1.5 inline-block h-1.5 w-1.5 rounded-full ${worldConnected ? "bg-emerald-400" : "bg-amber-400"}`} />
        {worldConnected ? t("Office connected", "المكتب متصل") : t("Connecting to office…", "جاري الاتصال بالمكتب…")}
      </div>

      {(mediaError || worldError) && (
        <div className="absolute bottom-4 inset-x-4 z-30 mx-auto max-w-lg rounded-xl border border-amber-300/30 bg-amber-950/90 px-4 py-3 text-xs text-amber-100 shadow-lg">
          {mediaError || worldError}
        </div>
      )}

      {isWorkspaceMissing && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#070d1f]/65 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0b132b]/95 p-6 text-center shadow-2xl space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-white">
              <Building2 className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-white">
                {t("No workspace yet", "لا يوجد مكتب بعد")}
              </h2>
              <p className="text-xs text-white/65 leading-relaxed">
                {isAdmin
                  ? t(
                      "Go to Workspaces to create your office and configure its rooms.",
                      "اذهب إلى صفحة المكاتب لإنشاء مكتبك وضبط الغرف التابعة له.",
                    )
                  : t(
                      "An admin needs to create a workspace for this organization before rooms can be joined.",
                      "لازم الأدمن ينشئ المكتب الافتراضي للمنظمة الأول قبل دخول الغرف.",
                    )}
              </p>
            </div>

            {isAdmin && (
              <div className="flex justify-center pt-1">
                <Btn
                  type="main"
                  buttonType="button"
                  width="w-auto"
                  className="px-6"
                  label={t("Go to Workspaces", "الذهاب إلى المكاتب")}
                  onClick={() => navigate("/admin/workspaces")}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}