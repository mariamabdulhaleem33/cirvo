import { useSettings } from "@/context/SettingsContext";
import type {
  LocalizedOfficeRoom,
  OfficeOnlineMember,
} from "@/types/dashboard/virtualOffice";

interface OnlinePanelProps {
  members: OfficeOnlineMember[];
  rooms: LocalizedOfficeRoom[];
  currentRoomId: string | null;
  onSelectMember?: (member: OfficeOnlineMember) => void;
}

export default function OnlinePanel({
  members,
  rooms,
  currentRoomId,
  onSelectMember,
}: OnlinePanelProps) {
  const { t } = useSettings();

  const roomLabel = (roomId: string) =>
    rooms.find((r) => r.id === roomId)?.label ?? t("Corridor", "الطرقة");

  return (
    <aside className="w-64 max-w-[80vw] rounded-2xl border border-white/10 bg-[#0b132b]/80 backdrop-blur-md p-3.5 text-white shadow-2xl">
      <div className="flex items-center justify-between px-1.5 pb-2.5">
        <h2 className="text-xs font-semibold tracking-wide text-white/90">
          {t("Online", "المتصلون")} · {members.length}
        </h2>
      </div>

      <div className="max-h-64 overflow-y-auto space-y-1 pe-0.5">
        {members.map((member) => {
          const roomId = member.isCurrentUser ? currentRoomId : member.roomId;

          return (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelectMember?.(member)}
              className="w-full flex items-center gap-2.5 rounded-xl px-2 py-2 text-start transition-colors cursor-pointer hover:bg-white/10"
            >
              <span
                style={{
                  backgroundColor: member.avatarBg,
                  color: member.avatarColor,
                }}
                className="w-7 h-7 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0"
              >
                {member.initials}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate">
                  {member.isCurrentUser
                    ? `${member.name.split(" ")[0]} (${t("You", "أنت")})`
                    : member.name}
                </p>
                <p className="text-[11px] text-white/60 truncate">
                  {roomLabel(roomId ?? "")}
                </p>
              </div>

              {member.isSpeaking && (
                <span
                  aria-label={t("Speaking", "يتحدث")}
                  className="w-2 h-2 rounded-full bg-[#34d399] shrink-0 animate-pulse"
                />
              )}
            </button>
          );
        })}
      </div>

      <p className="px-1.5 pt-2.5 text-[10px] text-white/45 leading-relaxed border-t border-white/5 mt-2">
        {t(
          "Click anyone to walk to their room.",
          "دوس على أي حد عشان تمشي لغرفته.",
        )}
      </p>
    </aside>
  );
}
