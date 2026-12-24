import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import CurrentRoomBadge from "@/components/dashboard/virtual-office/CurrentRoomBadge";
import MeetingPanel from "@/components/dashboard/virtual-office/MeetingPanel";
import OfficeControlsBar from "@/components/dashboard/virtual-office/OfficeControlsBar";
import OfficeHeader from "@/components/dashboard/virtual-office/OfficeHeader";
import VirtualOfficeViewport, { type VirtualOfficeViewportHandle } from "@/components/dashboard/virtual-office/VirtualOfficeViewport";
import {
  OFFICE_ROOMS,
} from "@/constants/dashboard/virtualOfficeScene";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { presenceService } from "@/services/workspaces.service";
import { getSavedOrgId } from "@/lib/auth";
import { useMembersQuery, usePresenceQuery } from "@/hooks/queries/useOrgQueries";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import type { OfficeMemberRole } from "@/types/dashboard/virtualOffice";
import { useNow } from "@/hooks/useNow";
import { useSettings } from "@/context/SettingsContext";
import { useLocalMedia } from "@/hooks/useLocalMedia";
import { getRoleHomeRoute } from "@/lib/auth";
import type { UserRole } from "@/types/auth";
import type { OfficeOnlineMember } from "@/types/dashboard/virtualOffice";

/** Small live preview bound to the camera stream. */
function SelfView({ stream }: { stream: MediaStream }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    if (ref.current && ref.current.srcObject !== stream) {
      ref.current.srcObject = stream;
    }
  }, [stream]);
  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted
      className="w-full aspect-video object-cover scale-x-[-1] bg-black"
    />
  );
}

/** Deep links like /mentor/virtual-office?session=tue-1-cohort land you in the right room. */
function roomForSessionParam(param: string | null): string | null {
  if (!param) return null;
  if (param.includes("cohort")) return "studio-a";
  if (param.includes("review")) return "meeting";
  if (param.includes("clinic")) return "studio-b";
  if (param.includes("office")) return "lobby";
  return null;
}

interface VirtualOfficeProps {
  role: UserRole;
  workspaceName?: string;
}

export default function VirtualOffice({
  role,
  workspaceName = "Masar HQ",
}: VirtualOfficeProps) {
  const navigate = useNavigate();
  const { t, language } = useSettings();
  const [searchParams] = useSearchParams();
  const viewportHandleRef = useRef<VirtualOfficeViewportHandle | null>(null);

  const rooms = useMemo(
    () =>
      OFFICE_ROOMS.map((r) => ({
        ...r,
        label: language === "ar" ? r.name.ar : r.name.en,
      })),
    [language],
  );

  // Real org members drive the office scene.
  // The members directory is admin-only on the backend (403 otherwise) —
  // other roles build the scene from the presence feed, which every role can read.
  const isAdmin = role === "admin";
  const membersQuery = useMembersQuery(undefined, isAdmin);
  // The scene only knows org roles — platform admins never enter the office.
  const officeRole: OfficeMemberRole =
    role === "admin" || role === "mentor" || role === "student" ? role : "guest";
  const presenceQuery = usePresenceQuery();
  const meQuery = useCurrentUserQuery();

  /** Simulated talking flags for NPCs in your room (until LiveKit wires real audio). */
  const [speakingSim, setSpeakingSim] = useState<Record<string, boolean>>({});

  // Announce yourself to the office: join presence, heartbeat every 30s
  // (backend timeout is 90s), leave on exit.
  const [presenceConnId] = useState(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `conn-${Math.random().toString(36).slice(2)}`,
  );
  const presenceConnIdRef = useRef(presenceConnId);
  /** The room you're standing in — broadcast with every heartbeat. */
  const presencePlaceRef = useRef<string | null>(null);
  useEffect(() => {
    const orgId = getSavedOrgId();
    if (!orgId) return;
    const connId = presenceConnIdRef.current;
    const beat = () => {
      presenceService
        .update(orgId, connId, "join", presencePlaceRef.current)
        .catch(() => {});
    };
    beat();
    const interval = window.setInterval(beat, 30_000);
    const leave = () => {
      presenceService.update(orgId, connId, "leave").catch(() => {});
    };
    window.addEventListener("pagehide", leave);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, []);

  const now = useNow();
  const members = useMemo<OfficeOnlineMember[]>(() => {
    // Deterministically seat members across the office rooms.
    const seatFor = (id: string) => {
      let hash = 0;
      for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
      return OFFICE_ROOMS[hash % OFFICE_ROOMS.length].id;
    };
    const roomIdForPlace = (place?: string | null, fallbackId?: string) => {
      if (place) {
        const exact = OFFICE_ROOMS.find((r) => r.id === place);
        if (exact) return exact.id;
        const p = place.toLowerCase();
        const hit = OFFICE_ROOMS.find(
          (r) =>
            r.name.en.toLowerCase().includes(p) ||
            p.includes(r.name.en.toLowerCase()) ||
            (p.includes("meeting") && r.id === "meeting"),
        );
        if (hit) return hit.id;
      }
      return seatFor(fallbackId ?? place ?? "");
    };

    const list: OfficeOnlineMember[] = [];
    const seen = new Set<string>();
    const myMembershipId = meQuery.data?.activeMembership?.id;

    // 1) Presence feed — readable by every role, carries name + role.
    for (const entry of presenceQuery.data?.data ?? []) {
      const e = entry as {
        membership?: { id?: string; name?: string; role?: string };
        place?: string | null;
      };
      const mid = e.membership?.id;
      if (!mid || seen.has(mid)) continue;
      seen.add(mid);
      const isMe = mid === myMembershipId;
      const name = isMe
        ? (meQuery.data?.name ?? "You")
        : (e.membership?.name ?? "—");
      list.push({
        id: mid,
        name,
        initials: initialsOf(name),
        role: isMe ? officeRole : ((e.membership?.role as OfficeOnlineMember["role"]) ?? "student"),
        roomId: roomIdForPlace(e.place, mid),
        avatarBg: avatarColorOf(mid),
        avatarColor: "#ffffff",
        isCurrentUser: isMe,
        isSpeaking: isMe ? false : (speakingSim[mid] ?? false),
        hasMicOn: false,
        hasCameraOn: false,
      });
    }

    // 2) Admins also see members who are not present right now but were
    //    active in the last 24h (the directory is admin-only).
    for (const m of membersQuery.data?.data ?? []) {
      const uid = m.user?.id;
      if (!uid || seen.has(m.id)) continue;
      seen.add(m.id);
      const isMe = uid === meQuery.data?.id;
      const lastSeen = m.last_seen_at ? new Date(m.last_seen_at as string).getTime() : 0;
      const recentlyActive = lastSeen > now - 24 * 3600 * 1000;
      if (!isMe && !recentlyActive) continue;

      const name = isMe ? (meQuery.data?.name ?? "You") : (m.user?.name ?? "—");
      list.push({
        id: m.id,
        name,
        initials: initialsOf(name),
        role: isMe ? officeRole : ((m.role as OfficeOnlineMember["role"]) ?? "student"),
        roomId: roomIdForPlace(null, m.id),
        avatarBg: avatarColorOf(m.id, m.user?.avatar?.color),
        avatarColor: "#ffffff",
        isCurrentUser: isMe,
        isSpeaking: isMe ? false : (speakingSim[m.id] ?? false),
        hasMicOn: false,
        hasCameraOn: false,
      });
    }

    // Ensure the current user always exists even if members haven't loaded yet.
    if (!list.some((m) => m.isCurrentUser)) {
      const name = meQuery.data?.name ?? "You";
      list.unshift({
        id: "me",
        name,
        initials: initialsOf(name),
        role: officeRole,
        roomId: "",
        avatarBg: "#2563eb",
        avatarColor: "#ffffff",
        isCurrentUser: true,
      });
    }
    return list;
  }, [membersQuery.data, presenceQuery.data, meQuery.data, officeRole, speakingSim, now]);

  const [joinedRoomId, setJoinedRoomId] = useState<string | null>(null);
  const [viewResetKey, setViewResetKey] = useState(0);
  const [walkRequest, setWalkRequest] = useState<{
    roomId: string | null;
    memberId?: string;
    nonce: number;
  } | null>(null);
  const [meetingExpanded, setMeetingExpanded] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);

  const {
    micOn: isMicOn,
    cameraOn: isCameraOn,
    sharing: isScreenSharing,
    micSpeaking,
    cameraStream,
    screenStream,
    toggleMic,
    toggleCamera,
    toggleScreenShare,
  } = useLocalMedia();
  const [isHandRaised, setIsHandRaised] = useState(false);

  const canInvite = role === "admin";

  const joinedRoom = rooms.find((r) => r.id === joinedRoomId) ?? null;

  // Keep the heartbeat's place in sync with where you're standing.
  useEffect(() => {
    presencePlaceRef.current = joinedRoom?.name.en ?? null;
  }, [joinedRoom]);

  // Leaving a meeting cuts mic, camera and screen share automatically —
  // so every new meeting starts fully muted.
  const mediaRoomRef = useRef<string | null>(null);
  useEffect(() => {
    const prev = mediaRoomRef.current;
    mediaRoomRef.current = joinedRoomId;
    if (prev && !joinedRoomId) {
      if (isMicOn) void toggleMic();
      if (isCameraOn) void toggleCamera();
      if (isScreenSharing) void toggleScreenShare();
      setIsHandRaised(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joinedRoomId]);

  // Members with your live media state merged in (scene + panel share this).
  const liveMembers = useMemo(
    () =>
      members.map((m) =>
        m.isCurrentUser
          ? {
              ...m,
              isSpeaking: isMicOn && micSpeaking,
              isHandRaised,
              hasMicOn: isMicOn,
              hasCameraOn: isCameraOn,
            }
          : m,
      ),
    [members, isMicOn, micSpeaking, isCameraOn, isHandRaised],
  );

  // Meeting participants: whoever sits in the room + you while you're inside.
  const meetingParticipants = useMemo(() => {
    if (!joinedRoomId) return [];
    return liveMembers.filter((m) =>
      m.isCurrentUser ? true : m.roomId === joinedRoomId,
    );
  }, [liveMembers, joinedRoomId]);

  // Simulate people talking in the room you're in (until real audio states arrive).
  useEffect(() => {
    if (!joinedRoomId) return;
    const npcIds = members
      .filter((m) => !m.isCurrentUser && m.roomId === joinedRoomId)
      .map((m) => m.id);
    if (npcIds.length === 0) return;
    const interval = window.setInterval(() => {
      setSpeakingSim((prev) => {
        const next = { ...prev };
        for (const id of npcIds) {
          if (Math.random() < 0.28) next[id] = !next[id];
        }
        return next;
      });
    }, 1800);
    return () => window.clearInterval(interval);
  }, [joinedRoomId, members]);

  // Toast on meeting join/leave (skips the initial spawn).
  const prevRoomRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (prevRoomRef.current === undefined) {
      prevRoomRef.current = joinedRoomId;
      return;
    }
    if (prevRoomRef.current === joinedRoomId) return;
    const prevRoom = prevRoomRef.current;
    prevRoomRef.current = joinedRoomId;

    if (joinedRoom) {
      const others = members.filter((m) => !m.isCurrentUser && m.roomId === joinedRoom.id).length;
      toast.success(
        others > 0
          ? t(
              `Joined the ${joinedRoom.label} meeting with ${others} ${others === 1 ? "person" : "people"}`,
              `انضميت لاجتماع ${joinedRoom.label} مع ${others} ${others === 1 ? "شخص" : "أشخاص"}`,
            )
          : t(
              `Joined the ${joinedRoom.label} meeting — you're the first one here`,
              `انضميت لاجتماع ${joinedRoom.label} — أنت أول واحد هنا`,
            ),
      );
    } else if (prevRoom) {
      const label = rooms.find((r) => r.id === prevRoom)?.label ?? "";
      toast.info(t(`Left the ${label} meeting`, `سيبت اجتماع ${label}`));
    }
  }, [joinedRoomId, joinedRoom, members, rooms, t]);

  // Deep link: ?session=<id> auto-walks you to that session's room.
  useEffect(() => {
    const roomId = roomForSessionParam(searchParams.get("session"));
    if (!roomId) return;
    const label = OFFICE_ROOMS.find((r) => r.id === roomId)?.name;
    const timeout = window.setTimeout(() => {
      setWalkRequest({ roomId, nonce: Date.now() });
      setHasMoved(true);
      if (label) {
        toast.info(
          language === "ar"
            ? `بنوصلك بجلستك في ${label.ar}...`
            : `Walking you to your session in ${label.en}...`,
        );
      }
    }, 700);
    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResetView = () => {
    setViewResetKey((prev) => prev + 1);
    setWalkRequest(null);
  };

  const handleUserMove = useCallback(() => setHasMoved(true), []);

  const handleSelectMember = useCallback(
    (member: OfficeOnlineMember) => {
      if (member.isCurrentUser) return;
      // Follow the member — path straight to where they're standing.
      setWalkRequest({ roomId: member.roomId, memberId: member.id, nonce: Date.now() });
      setHasMoved(true);
    },
    [],
  );

  const handleLeaveMeeting = useCallback(() => {
    setMeetingExpanded(false);
    setWalkRequest({ roomId: null, nonce: Date.now() });
  }, []);

  const handleLeave = () => {
    navigate(getRoleHomeRoute(role), { replace: true });
  };

  // Walking out through the entrance door = leaving the office.
  const handleExitOffice = useCallback(() => {
    toast.info(t("You left the office. See you soon!", "خرجتِ من المكتب. نشوفك قريب!"));
    navigate(getRoleHomeRoute(role), { replace: true });
  }, [navigate, role, t]);

  const handleInviteClick = () => {
    navigate("/admin/access-links");
  };

  return (
    <section className="space-y-4">
      <OfficeHeader
        workspaceName={workspaceName}
        canInvite={canInvite}
        onResetView={handleResetView}
        onInviteClick={handleInviteClick}
      />

      <div
        key={viewResetKey}
        className="relative isolate h-[78vh] min-h-140 rounded-3xl overflow-hidden border border-white/10 bg-[#070d1f]"
      >
        <VirtualOfficeViewport
          viewportRef={viewportHandleRef}
          rooms={rooms}
          members={liveMembers}
          resetKey={viewResetKey}
          walkRequest={walkRequest}
          isMicOn={isMicOn}
          isCameraOn={isCameraOn}
          isHandRaised={isHandRaised}
          onRoomChange={(roomId) => {
            setJoinedRoomId(roomId);
            // Collapse the big meeting overlay if you walked out on foot.
            if (!roomId) setMeetingExpanded(false);
          }}
          onUserMove={handleUserMove}
          onSelectMember={handleSelectMember}
          onExitOffice={handleExitOffice}
        />

        {/* Zoom controls — end side */}
        <div className="absolute top-3 end-3 z-10 pointer-events-none">
          <div className="pointer-events-auto flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => viewportHandleRef.current?.zoomBy(1.2)}
              aria-label={t("Zoom in", "تقريب")}
              className="h-9 w-9 rounded-xl border border-white/10 bg-[#0b132b]/80 backdrop-blur-md text-white flex items-center justify-center shadow-xl cursor-pointer hover:bg-white/10 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => viewportHandleRef.current?.zoomBy(1 / 1.2)}
              aria-label={t("Zoom out", "إبعاد")}
              className="h-9 w-9 rounded-xl border border-white/10 bg-[#0b132b]/80 backdrop-blur-md text-white flex items-center justify-center shadow-xl cursor-pointer hover:bg-white/10 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Room / meeting badge — top center */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <CurrentRoomBadge
            roomLabel={joinedRoom?.label ?? null}
            meetingCount={meetingParticipants.length}
          />
        </div>

        {/* Meeting panel — compact side card, or an expanded focus overlay */}
        {joinedRoom && (
          meetingExpanded ? (
            <MeetingPanel
              room={joinedRoom}
              participants={meetingParticipants}
              isMicOn={isMicOn}
              isCameraOn={isCameraOn}
              isHandRaised={isHandRaised}
              isScreenSharing={isScreenSharing}
              cameraStream={cameraStream}
              screenStream={screenStream}
              onLeaveMeeting={handleLeaveMeeting}
              onToggleMic={toggleMic}
              onToggleCamera={toggleCamera}
              onToggleHand={() => setIsHandRaised((h) => !h)}
              onToggleScreenShare={toggleScreenShare}
              expanded
              onToggleExpanded={setMeetingExpanded}
            />
          ) : (
            <div className="absolute z-10 pointer-events-none inset-x-3 bottom-20 lg:inset-x-auto lg:bottom-auto lg:end-3 lg:top-16 lg:w-84 lg:max-h-[calc(100%-8rem)]">
              <div className="pointer-events-auto">
                <MeetingPanel
                  room={joinedRoom}
                  participants={meetingParticipants}
                  isMicOn={isMicOn}
                  isCameraOn={isCameraOn}
                  isHandRaised={isHandRaised}
                  isScreenSharing={isScreenSharing}
                  cameraStream={cameraStream}
                  screenStream={screenStream}
                  onLeaveMeeting={handleLeaveMeeting}
                  onToggleMic={toggleMic}
                  onToggleCamera={toggleCamera}
                  onToggleHand={() => setIsHandRaised((h) => !h)}
                  onToggleScreenShare={toggleScreenShare}
                  expanded={false}
                  onToggleExpanded={setMeetingExpanded}
                />
              </div>
            </div>
          )
        )}

        {/* Controls — bottom center */}
        <div className="absolute bottom-3 inset-x-3 z-10 flex flex-col items-center gap-2 pointer-events-none">
          <div className="pointer-events-auto">
            <OfficeControlsBar
              inMeeting={joinedRoom !== null}
              isMicOn={isMicOn}
              isCameraOn={isCameraOn}
              isHandRaised={isHandRaised}
              isScreenSharing={isScreenSharing}
              onToggleMic={() => void toggleMic()}
              onToggleCamera={() => void toggleCamera()}
              onToggleHand={() => setIsHandRaised((v) => !v)}
              onToggleScreenShare={() => void toggleScreenShare()}
              onLeave={handleLeave}
            />
          </div>
        </div>

        {/* Live camera self-view (picture-in-picture) */}
        {isCameraOn && cameraStream && (
          <div
            className={`absolute z-10 pointer-events-none ${
              joinedRoom
                ? "hidden lg:block lg:bottom-3 lg:end-3"
                : "bottom-20 start-3 lg:bottom-3 lg:start-auto lg:end-3"
            }`}
          >
            <div className="relative w-36 sm:w-44 rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
              <SelfView stream={cameraStream} />
              <span className="absolute bottom-1.5 start-1.5 rounded-md bg-slate-950/75 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                {t("You", "أنتِ")}
              </span>
            </div>
          </div>
        )}

        {/* First-visit controls hint */}
        {!hasMoved && (
          <div className={`hidden lg:block absolute bottom-3 z-10 pointer-events-none rounded-xl border border-white/10 bg-[#0b132b]/80 backdrop-blur-md px-3.5 py-2.5 text-[11px] text-white/75 max-w-56 ${isCameraOn && cameraStream ? "end-52" : "end-3"}`}>
            {t(
              "Move with WASD / arrows, or click the floor. Drag to pan, scroll to zoom.",
              "اتحرك بـ WASD / الأسهم، أو دوس على الأرض. اسحب للفة، وعجلة الماوس للتقريب.",
            )}
          </div>
        )}
      </div>
    </section>
  );
}
