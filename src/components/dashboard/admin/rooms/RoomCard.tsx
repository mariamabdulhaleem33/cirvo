import Btn from "@/components/ui/Btn";
import type { WorkspaceRoom } from "@/types/dashboard/admin/rooms";
import { useSettings } from "@/context/SettingsContext";
import { PRIVACY_META, THEME_HEADER } from "@/i18n/roomsStrings";

interface RoomCardProps {
  room: WorkspaceRoom;
  roomNumber?: number;
  onGoToRoom: (room: WorkspaceRoom) => void;
  onOpenRules: (room: WorkspaceRoom) => void;
}

export default function RoomCard({
  room,
  roomNumber,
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
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-text-ink truncate">
              {room.name}
            </h2>
            {typeof roomNumber === "number" && (
              <span className="shrink-0 rounded-full bg-[#f1f5f9] dark:bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-text-sub tabular-nums">
                #{roomNumber}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${privacy.text}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${privacy.dot}`} />
              {t(privacy.en, privacy.ar)}
            </span>

            <span className="text-text-sub tabular-nums">
              {t(
                `${room.occupantsCount} inside`,
                `${room.occupantsCount} بالداخل`,
              )}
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