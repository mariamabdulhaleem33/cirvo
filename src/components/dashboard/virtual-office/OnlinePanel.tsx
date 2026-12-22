import type { OfficeOnlineMember } from "@/types/dashboard/virtualOffice";
import { useSettings } from "@/context/SettingsContext";

interface OnlinePanelProps {
  members: OfficeOnlineMember[];
  selectedMemberId?: string | null;
  onSelectMember?: (member: OfficeOnlineMember) => void;
}

export default function OnlinePanel({
  members,
  selectedMemberId,
  onSelectMember,
}: OnlinePanelProps) {
  const { t } = useSettings();

  return (
    <aside className="w-64 max-w-[80vw] rounded-2xl border border-white/10 bg-[#0b132b]/80 backdrop-blur-md p-3.5 text-white shadow-2xl">
      <div className="flex items-center justify-between px-1.5 pb-2.5">
        <h2 className="text-xs font-semibold tracking-wide text-white/90">
          Online · {members.length}
        </h2>
      </div>

      <div className="max-h-72 overflow-y-auto space-y-1 pe-0.5">
        {members.map((member) => {
          const isSelected = selectedMemberId === member.id;

          return (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelectMember?.(member)}
              className={`w-full flex items-center gap-2.5 rounded-xl px-2 py-2 text-start transition-colors cursor-pointer ${
                isSelected
                  ? "bg-white/15 ring-1 ring-white/25"
                  : "hover:bg-white/10"
              }`}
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
                  {member.name}
                </p>
                <p className="text-[11px] text-white/60 truncate">
                  {member.room}
                </p>
              </div>

              {member.isSpeaking && (
                <span
                  aria-label={t("Speaking", "يتحدث")}
                  className="w-2 h-2 rounded-full bg-[#34d399] shrink-0"
                />
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
}