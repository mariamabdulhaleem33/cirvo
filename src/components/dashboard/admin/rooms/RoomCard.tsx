import Btn from "@/components/ui/Btn";
import type {
  RoomPrivacy,
  RoomTheme,
  WorkspaceRoom,
} from "@/types/dashboard/admin/rooms";
import { useSettings } from "@/context/SettingsContext";

interface RoomCardProps {
  room: WorkspaceRoom;
  onGoToRoom: (room: WorkspaceRoom) => void;
  onOpenRules: (room: WorkspaceRoom) => void;
}

const THEME_HEADER: Record<
  RoomTheme,
  { bg: string; tile: string; shadow: string }
> = {
  blue: {
    bg: "bg-[#eaf2fc]",
    tile: "bg-[#93c5fd]",
    shadow: "bg-[#60a5fa]/50",
  },
  purple: {
    bg: "bg-[#f1ecfc]",
    tile: "bg-[#c4b5fd]",
    shadow: "bg-[#a78bfa]/50",
  },
  coral: {
    bg: "bg-[#fceeed]",
    tile: "bg-[#fda4af]",
    shadow: "bg-[#fb7185]/50",
  },
  cyan: {
    bg: "bg-[#e7f7fa]",
    tile: "bg-[#67e8f9]",
    shadow: "bg-[#22d3ee]/50",
  },
  amber: {
    bg: "bg-[#fbf3e6]",
    tile: "bg-[#fcd34d]",
    shadow: "bg-[#fbbf24]/50",
  },
  mint: {
    bg: "bg-[#e9f7f1]",
    tile: "bg-[#6ee7b7]",
    shadow: "bg-[#34d399]/50",
  },
};

const PRIVACY_META: Record<
  RoomPrivacy,
  { dot: string; text: string; label: string }
> = {
  public: { dot: "bg-[#10b981]", text: "text-[#059669]", label: "Public" },
  private_invite: {
    dot: "bg-[#ef4444]",
    text: "text-[#dc2626]",
    label: "Private, invite only",
  },
  members_only: {
    dot: "bg-[#2563eb]",
    text: "text-[#2563eb]",
    label: "Members only",
  },
  guests_allowed: {
    dot: "bg-[#d97706]",
    text: "text-[#d97706]",
    label: "Guests allowed",
  },
};

export default function RoomCard({
  room,
  onGoToRoom,
  onOpenRules,
}: RoomCardProps) {
  const { t } = useSettings();

  const theme = THEME_HEADER[room.theme];
  const privacy = PRIVACY_META[room.privacy];

  return (
    <article className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary overflow-hidden flex flex-col">
      <div
        className={`h-36 ${theme.bg} flex items-center justify-center gap-5 px-6`}
      >
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className={`relative w-12 h-7 -skew-x-12 rotate-12 rounded-sm ${theme.tile} shadow-[0_6px_0_0_rgba(15,23,42,0.08)]`}
          >
            <span
              className={`block w-full h-1.5 rounded-b-sm ${theme.shadow}`}
            />
          </div>
        ))}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <h2 className="text-base font-bold text-text-ink">{room.name}</h2>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${privacy.text}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${privacy.dot}`} />
              {privacy.label}
            </span>

            <span className="text-text-sub tabular-nums">
              {room.occupantsCount} inside
            </span>

            {room.occupants.length > 0 && (
              <div className="flex -space-x-1.5">
                {room.occupants.map((person, i) => (
                  <span
                    key={`${person.initials}-${i}`}
                    style={{ backgroundColor: person.bg }}
                    className="h-5 w-5 rounded-full ring-2 ring-white text-[9px] font-bold text-white flex items-center justify-center"
                  >
                    {person.initials}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Btn
            type="secondary"
            LinkLabel={t("go to room", "اذهب للغرفة")}
            onClick={() => onGoToRoom(room)}
          />
          <Btn
            type="secondary"
            LinkLabel={t("Access rules", "قواعد الوصول")}
            onClick={() => onOpenRules(room)}
          />
        </div>
      </div>
    </article>
  );
}
