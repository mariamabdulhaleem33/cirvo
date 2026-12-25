import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  CircleDot,
  Hand,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  MonitorUp,
  PhoneOff,
  Search,
  Video,
  VideoOff,
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { ROLE_LABELS } from "@/i18n/dashboardStrings";
import type {
  LocalizedOfficeRoom,
  OfficeOnlineMember,
} from "@/types/dashboard/virtualOffice";

interface MeetingPanelProps {
  room: LocalizedOfficeRoom;
  participants: OfficeOnlineMember[];
  isMicOn: boolean;
  isCameraOn: boolean;
  isHandRaised: boolean;
  isScreenSharing: boolean;
  mediaConnected?: boolean;
  cameraStream: MediaStream | null;
  screenStream: MediaStream | null;
  remoteStreams?: Record<string, MediaStream>;
  remoteScreenStreams?: Record<string, MediaStream>;
  canModerate?: boolean;
  onMuteParticipant?: (participant: OfficeOnlineMember) => void;
  onDisableParticipantScreenShare?: (participant: OfficeOnlineMember) => void;
  onLowerParticipantHand?: (participant: OfficeOnlineMember) => void;
  onLeaveMeeting: () => void;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleHand: () => void;
  onToggleScreenShare: () => void;
  onStartRecording?: () => void;
  /** Controlled expand/collapse — the page positions the expanded overlay. */
  expanded: boolean;
  onToggleExpanded: (expanded: boolean) => void;
}

/** Live media element bound to a MediaStream. */
function StreamVideo({
  stream,
  className,
}: {
  stream: MediaStream;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    if (ref.current && ref.current.srcObject !== stream) {
      ref.current.srcObject = stream;
    }
  }, [stream]);
  return <video ref={ref} autoPlay playsInline muted className={className} />;
}

interface TileState {
  isMicOn: boolean;
  isCameraOn: boolean;
  isHandRaised: boolean;
  cameraStream: MediaStream | null;
  remoteStreams: Record<string, MediaStream>;
}

function ParticipantTile({
  p,
  state,
  big,
  youLabel,
  roleLabel,
  canModerate,
  onMuteParticipant,
  onDisableParticipantScreenShare,
  onLowerParticipantHand,
}: {
  p: OfficeOnlineMember;
  state: TileState;
  big: boolean;
  youLabel: string;
  roleLabel: string;
  canModerate: boolean;
  onMuteParticipant?: (participant: OfficeOnlineMember) => void;
  onDisableParticipantScreenShare?: (participant: OfficeOnlineMember) => void;
  onLowerParticipantHand?: (participant: OfficeOnlineMember) => void;
}) {
  const { t } = useSettings();
  const speaking = p.isSpeaking ?? false;
  const micOn = p.isCurrentUser ? state.isMicOn : (p.hasMicOn ?? false);
  const remoteStream = !p.isCurrentUser ? state.remoteStreams[p.id] : undefined;
  const camOn = p.isCurrentUser
    ? state.isCameraOn
    : Boolean(remoteStream) || (p.hasCameraOn ?? false);
  const handUp = p.isCurrentUser ? state.isHandRaised : (p.isHandRaised ?? false);
  const activeStream = p.isCurrentUser
    ? state.isCameraOn
      ? state.cameraStream
      : null
    : remoteStream ?? null;

  return (
    <div
      className={`relative ${big ? "" : "shrink-0 w-40 lg:w-auto"} rounded-xl border overflow-hidden transition-all ${
        speaking
          ? "border-emerald-400/80 shadow-[0_0_18px_rgba(52,211,153,0.25)]"
          : "border-white/10"
      } ${camOn ? "bg-linear-to-br from-[#1e293b] to-[#0f172a]" : "bg-white/5"}`}
    >
      {handUp && (
        <span
          className={`absolute top-2 inset-e-2 z-10 rounded-full bg-amber-400 text-slate-950 ${
            big ? "p-1.5" : "p-1"
          }`}
        >
          <Hand className={big ? "w-3.5 h-3.5" : "w-2.5 h-2.5"} />
        </span>
      )}

      {activeStream ? (
        <div
          className={`relative overflow-hidden ${big ? "h-44 sm:h-56" : "h-24 lg:h-28"}`}
        >
          <StreamVideo
            stream={activeStream}
            className={`w-full h-full object-cover ${
              p.isCurrentUser ? "scale-x-[-1]" : ""
            }`}
          />
          <span className="absolute bottom-1.5 inset-s-1.5 rounded-md bg-slate-950/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
            {p.isCurrentUser ? youLabel : p.name}
          </span>
        </div>
      ) : (
        <div
          className={`flex flex-col items-center justify-center gap-1.5 ${
            big ? "px-3 py-8" : "px-3 py-4"
          }`}
        >
          <span
            style={{ backgroundColor: p.avatarBg, color: p.avatarColor }}
            className={`rounded-full flex items-center justify-center font-bold transition-all ${
              big
                ? "w-16 h-16 text-lg"
                : camOn
                  ? "w-12 h-12 text-sm"
                  : "w-10 h-10 text-xs"
            } ${speaking ? "ring-2 ring-emerald-400" : ""}`}
          >
            {p.initials}
          </span>
          <p
            className={`${
              big ? "text-xs" : "text-[11px]"
            } font-semibold text-white truncate max-w-full`}
          >
            {p.isCurrentUser ? youLabel : p.name}
          </p>
          <p className="text-[9px] text-white/50 -mt-1">{roleLabel}</p>
        </div>
      )}

      <div
        className={`flex items-center justify-center gap-1.5 ${
          big ? "py-2.5" : "py-2"
        }`}
      >
        <span
          className={`${
            big ? "h-6 w-6" : "h-5 w-5"
          } rounded-full flex items-center justify-center ${
            micOn
              ? "bg-emerald-500/90 text-white"
              : "bg-white/10 text-white/50"
          }`}
        >
          {micOn ? (
            <Mic className={big ? "w-3 h-3" : "w-2.5 h-2.5"} />
          ) : (
            <MicOff className={big ? "w-3 h-3" : "w-2.5 h-2.5"} />
          )}
        </span>
        <span
          className={`${
            big ? "h-6 w-6" : "h-5 w-5"
          } rounded-full flex items-center justify-center ${
            camOn ? "bg-sky-500/90 text-white" : "bg-white/10 text-white/50"
          }`}
        >
          {camOn ? (
            <Video className={big ? "w-3 h-3" : "w-2.5 h-2.5"} />
          ) : (
            <VideoOff className={big ? "w-3 h-3" : "w-2.5 h-2.5"} />
          )}
        </span>
      </div>
      {canModerate && !p.isCurrentUser && (
        <div className="flex items-center justify-center gap-1.5 pb-2 px-2">
          <button type="button" onClick={() => onMuteParticipant?.(p)} title={t("Mute participant", "كتم المشارك")} className="rounded-md bg-white/10 hover:bg-rose-500/25 px-2 py-1 text-[9px] text-white/80">{t("Mute", "كتم")}</button>
          <button type="button" onClick={() => onDisableParticipantScreenShare?.(p)} title={t("Stop screen sharing permission", "إيقاف صلاحية مشاركة الشاشة")} className="rounded-md bg-white/10 hover:bg-sky-500/25 px-2 py-1 text-[9px] text-white/80">{t("Stop share", "إيقاف المشاركة")}</button>
          <button type="button" onClick={() => onLowerParticipantHand?.(p)} title={t("Lower hand", "إنزال اليد")} className="rounded-md bg-amber-400/20 hover:bg-amber-400/30 px-2 py-1 text-[9px] text-amber-200">{t("Lower hand", "إنزال اليد")}</button>
        </div>
      )}
    </div>
  );
}

export default function MeetingPanel({
  room,
  participants,
  isMicOn,
  isCameraOn,
  isHandRaised,
  isScreenSharing,
  mediaConnected = false,
  cameraStream,
  screenStream,
  remoteStreams = {},
  remoteScreenStreams = {},
  canModerate = false,
  onMuteParticipant,
  onDisableParticipantScreenShare,
  onLowerParticipantHand,
  onLeaveMeeting,
  onToggleMic,
  onToggleCamera,
  onToggleHand,
  onToggleScreenShare,
  onStartRecording,
  expanded,
  onToggleExpanded,
}: MeetingPanelProps) {
  const { t, language } = useSettings();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return participants;
    return participants.filter((p) => p.name.toLowerCase().includes(q));
  }, [participants, query]);

  const tileState: TileState = {
    isMicOn,
    isCameraOn,
    isHandRaised,
    cameraStream,
    remoteStreams,
  };

  const countLabel =
    participants.length === 1
      ? t("1 person in the meeting", "شخص واحد في الاجتماع")
      : t(
          `${participants.length} people in the meeting`,
          `${participants.length} أشخاص في الاجتماع`,
        );

  const controls = (
    <>
      <button
        type="button"
        onClick={onToggleMic}
        aria-label={
          isMicOn
            ? t("Mute microphone", "كتم المايك")
            : t("Unmute microphone", "تفعيل المايك")
        }
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
          isMicOn
            ? "bg-white/10 text-white hover:bg-white/20"
            : "bg-[#ef4444]/85 text-white hover:bg-[#dc2626]"
        }`}
      >
        {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
      </button>
      <button
        type="button"
        onClick={onToggleCamera}
        aria-label={
          isCameraOn
            ? t("Turn camera off", "اغلاق الكاميرا")
            : t("Turn camera on", "تفعيل الكاميرا")
        }
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
          isCameraOn
            ? "bg-white/10 text-white hover:bg-white/20"
            : "bg-[#ef4444]/85 text-white hover:bg-[#dc2626]"
        }`}
      >
        {isCameraOn ? (
          <Video className="w-4 h-4" />
        ) : (
          <VideoOff className="w-4 h-4" />
        )}
      </button>
      <button
        type="button"
        onClick={onToggleHand}
        aria-label={
          isHandRaised
            ? t("Lower hand", "انزل يدك")
            : t("Raise hand", "ارفع يدك")
        }
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
          isHandRaised
            ? "bg-[#f59e0b] text-[#0f172a]"
            : "bg-white/10 text-white hover:bg-white/20"
        }`}
      >
        <Hand className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={onToggleScreenShare}
        aria-label={
          isScreenSharing
            ? t("Stop sharing screen", "ايقاف مشاركة الشاشة")
            : t("Share screen", "مشاركة الشاشة")
        }
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
          isScreenSharing
            ? "bg-[#2563eb] text-white"
            : "bg-white/10 text-white hover:bg-white/20"
        }`}
      >
        <MonitorUp className="w-4 h-4" />
      </button>
      {onStartRecording && (
        <button
          type="button"
          onClick={onStartRecording}
          aria-label={t("Start recording", "ابدأ التسجيل")}
          className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer bg-white/10 text-rose-400 hover:bg-rose-500/20"
        >
          <CircleDot className="w-4 h-4" />
        </button>
      )}
    </>
  );

  /* ---------------- Expanded (focus) mode ---------------- */
  if (expanded) {
    return createPortal(
      <div className="fixed inset-0 z-50 flex flex-col bg-[#0b132b]/98 backdrop-blur-xl overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 px-4 sm:px-6 lg:px-8 py-4 max-w-[1600px] w-full mx-auto border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse"
              style={{ backgroundColor: room.accent }}
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">{room.label}</p>
              <p className="text-[11px] text-white/60">{countLabel}</p>
              <p className={`text-[10px] ${mediaConnected ? "text-emerald-300" : "text-amber-300"}`}>
                {mediaConnected ? t("Media connected", "الصوت والصورة متصلان") : t("Connecting media…", "جارٍ توصيل الصوت والصورة…")}
              </p>
            </div>
          </div>

          <div className="relative flex-1 min-w-36 max-w-xs">
            <Search className="absolute inset-s-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/40 pointer-events-none" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                "Search people in the meeting…",
                "البحث عن أشخاص في الاجتماع",
              )}
              className="w-full h-9 rounded-xl border border-white/10 bg-white/5 ps-8 pe-3 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-white/30"
            />
          </div>

          <div className="flex items-center gap-2 ms-auto">
            <button
              type="button"
              onClick={() => onToggleExpanded(false)}
              aria-label={t("Minimize panel", "تصغير اللوحة")}
              className="w-9 h-9 rounded-xl bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onLeaveMeeting}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#ef4444]/90 hover:bg-[#dc2626] text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              {t("Leave meeting", "مغادرة الاجتماع")}
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-5 max-w-[1600px] w-full mx-auto">
          {Object.entries(remoteScreenStreams).map(([participantId, stream]) => (
            <div key={participantId} className="relative rounded-2xl overflow-hidden border border-sky-400/60 bg-black">
              <StreamVideo stream={stream} className="w-full max-h-[62vh] object-contain bg-black" />
              <span className="absolute top-3 inset-s-3 rounded-lg bg-sky-500/90 px-2.5 py-1 text-[11px] font-bold text-white">
                {t("Screen shared by", "مشاركة شاشة من")} {participants.find((p) => p.id === participantId)?.name ?? participantId}
              </span>
            </div>
          ))}

          {isScreenSharing && screenStream && (
            <div className="relative rounded-2xl overflow-hidden border border-sky-400/60 bg-black">
              <StreamVideo
                stream={screenStream}
                className="w-full max-h-[62vh] object-contain bg-black"
              />
              <span className="absolute top-3 inset-s-3 inline-flex items-center gap-1.5 rounded-lg bg-sky-500/90 px-2.5 py-1 text-[11px] font-bold text-white">
                <MonitorUp className="w-3.5 h-3.5" />
                {t("Your screen — live", "شاشتك — مباشر")}
              </span>
            </div>
          )}

          {filtered.length === 0 ? (
            <p className="text-center text-xs text-white/50 py-8">
              {t("No one matches your search.", "لا يوجد نتائج مطابقة للبحث.")}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((p) => (
                <ParticipantTile
                  key={p.id}
                  p={p}
                  state={tileState}
                  big
                  youLabel={t("You", "أنت")}
                  roleLabel={ROLE_LABELS[language][p.role] ?? p.role}
                  canModerate={canModerate}
                  onMuteParticipant={onMuteParticipant}
                  onDisableParticipantScreenShare={onDisableParticipantScreenShare}
                  onLowerParticipantHand={onLowerParticipantHand}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-3 px-4 py-4 border-t border-white/10 bg-white/3">
          {controls}
        </div>
      </div>,
      document.body,
    );
  }

  /* ---------------- Compact (side) mode ---------------- */
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0b132b]/85 backdrop-blur-md shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0 animate-pulse"
            style={{ backgroundColor: room.accent }}
          />
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{room.label}</p>
            <p className="text-[11px] text-white/60">{countLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onStartRecording && (
            <button
              type="button"
              onClick={onStartRecording}
              aria-label={t("Start recording", "ابدأ التسجيل")}
              className="w-8 h-8 rounded-lg bg-white/10 text-rose-400 hover:bg-rose-500/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <CircleDot className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleExpanded(true)}
            aria-label={t("Expand panel", "تكبير اللوحة")}
            className="w-8 h-8 rounded-lg bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onLeaveMeeting}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#ef4444]/15 hover:bg-[#ef4444]/25 text-[#f87171] text-[11px] font-semibold transition-colors cursor-pointer"
          >
            <PhoneOff className="w-3.5 h-3.5" />
            {t("Leave meeting", "مغادرة الاجتماع")}
          </button>
        </div>
      </div>

      <div className="p-3 space-y-2.5 lg:max-h-[46vh] lg:overflow-y-auto">
        {Object.entries(remoteScreenStreams).map(([participantId, stream]) => (
          <div key={participantId} className="relative rounded-xl overflow-hidden border border-sky-400/60 bg-black">
            <StreamVideo stream={stream} className="w-full max-h-44 object-contain bg-black" />
            <span className="absolute top-2 inset-s-2 rounded-md bg-sky-500/90 px-2 py-0.5 text-[10px] font-bold text-white">
              {t("Screen shared by", "مشاركة شاشة من")} {participants.find((p) => p.id === participantId)?.name ?? participantId}
            </span>
          </div>
        ))}

        {isScreenSharing && screenStream && (
          <div className="relative rounded-xl overflow-hidden border border-sky-400/60 bg-black">
            <StreamVideo
              stream={screenStream}
              className="w-full max-h-44 object-contain bg-black"
            />
            <span className="absolute top-2 inset-s-2 inline-flex items-center gap-1 rounded-md bg-sky-500/90 px-2 py-0.5 text-[10px] font-bold text-white">
              <MonitorUp className="w-3 h-3" />
              {t("Your screen — live", "شاشتك — مباشر")}
            </span>
          </div>
        )}

        <div className="flex lg:grid lg:grid-cols-2 gap-2.5 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0">
          {participants.map((p) => (
            <ParticipantTile
              key={p.id}
              p={p}
              state={tileState}
              big={false}
              youLabel={t("You", "أنت")}
              roleLabel={ROLE_LABELS[language][p.role] ?? p.role}
              canModerate={canModerate}
              onMuteParticipant={onMuteParticipant}
              onDisableParticipantScreenShare={onDisableParticipantScreenShare}
              onLowerParticipantHand={onLowerParticipantHand}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 px-3 py-2.5 border-t border-white/10 bg-white/[0.03]">
        {controls}
      </div>

      {participants.length === 1 && (
        <p className="px-4 pb-3.5 text-[11px] text-white/55 leading-relaxed">
          {t(
            "You're the first one here. Anyone who walks into this room joins your meeting.",
            "أنت فقط هنا. أي شخص يدخل هذه الغرفة سينضم لاجتماعك.",
          )}
        </p>
      )}
    </div>
  );
}
