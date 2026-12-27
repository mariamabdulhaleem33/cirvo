import { DoorOpen, Lock, Trees } from "lucide-react";
import { useSettings } from "@/context/useSettings";
import type { Person } from "../world/WorldClient";
import { toast } from "../lib/toast";
import { useOffice, useOfficeText, useWorld } from "./office-context";
import { Action, Portrait } from "./parts";

function Faces({ people }: { people: Person[] }) {
  if (people.length === 0) return null;
  return (
    <span className="flex -space-x-2 rtl:space-x-reverse" aria-hidden="true">
      {people.slice(0, 5).map((person) => (
        <Portrait
          key={person.id}
          id={person.id}
          avatar={person.avatar}
          className="size-7 rounded-full ring-2 ring-white dark:ring-[#0d1226]"
        />
      ))}
    </span>
  );
}

export default function RoomsPanel({ onWalk }: { onWalk: () => void }) {
  const { t } = useSettings();
  const text = useOfficeText();
  const { session } = useOffice();
  const { rooms, people, roomId, phase } = useWorld();

  const go = (moved: boolean) => {
    if (moved) onWalk();
    else toast.info(t("There is no way in on the map.", "لا يوجد طريق إليها على الخريطة."));
  };

  const places = [
    {
      id: null as string | null,
      name: text.openArea,
      hint:
        phase === "alone"
          ? t("No voice here for now", "لا يوجد صوت هنا حاليًا")
          : t("Only people near you hear you", "يسمعك القريبون منك فقط"),
      open: true,
      icon: <Trees className="size-4.5" />,
      enter: () => go(session.leaveRoom()),
    },
    ...rooms.map((room) => ({
      id: room.id as string | null,
      name: room.name,
      hint: !room.canEnter
        ? t("Members only", "للأعضاء فقط")
        : room.privacy === "private"
          ? t("Private", "خاصة")
          : t("Open to everyone", "مفتوحة للجميع"),
      open: room.canEnter,
      icon: room.privacy === "private" || !room.canEnter ? <Lock className="size-4.5" /> : <DoorOpen className="size-4.5" />,
      enter: () => go(session.world.enterRoom(room.id)),
    })),
  ];

  return (
    <ul className="space-y-2">
      {places.map((place) => {

        const inside = phase === "alone" ? [] : people.filter((person) => person.roomId === place.id);
        const here = place.id === roomId;
        return (
          <li
            key={place.id ?? "open"}
            className={`space-y-2.5 rounded-2xl border p-3 ${
              here
                ? "border-[#4f3fe3] bg-[#f3f1ff] dark:border-[#8b7dff] dark:bg-[#231d52]"
                : "border-[#e8ecf5] dark:border-white/10"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className={place.open ? "text-[#4f3fe3] dark:text-[#a99cff]" : "text-text-sub"}>{place.icon}</span>
              <p className="min-w-0 flex-1 text-sm font-bold text-text-ink">
                <span className="block truncate">
                  <bdi>{place.name}</bdi>
                </span>
                <span className="block truncate text-xs font-normal text-text-sub">{place.hint}</span>
              </p>
              {here ? (
                <span className="rounded-full bg-[#4f3fe3] px-2.5 py-1 text-[11px] font-bold text-white">
                  {t("You are here", "أنت هنا")}
                </span>
              ) : place.open ? (
                <Action onClick={place.enter} aria-label={t(`Go to ${place.name}`, `دخول ${place.name}`)}>
                  {t("Go", "دخول")}
                </Action>
              ) : null}
            </div>
            {inside.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-text-sub">
                <Faces people={inside} />
                <span className="tabular-nums">
                  {text.people(inside.length)}
                </span>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
