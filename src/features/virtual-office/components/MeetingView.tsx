import { useState, type CSSProperties } from "react";
import { Crown, Hand, MicOff, MoreVertical, SignalLow } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSettings } from "@/context/useSettings";
import type { MeetingPerson } from "../media/MeetingClient";
import type { AvatarLook } from "../types";
import { useMeeting, useOffice, useWorld } from "./office-context";
import { Portrait, TrackView } from "./parts";
import { useHostActions } from "./use-host-actions";

interface TileProps {
  person: MeetingPerson;
  avatar: AvatarLook | null;
  compact?: boolean;
}

function HostMenu({ person }: { person: MeetingPerson }) {
  const { t } = useSettings();
  const actions = useHostActions();
  if (!actions || person.local) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t(`Manage ${person.name}`, `إدارة ${person.name}`)}
        className="absolute top-2 end-2 inline-flex size-8 items-center justify-center rounded-lg bg-black/55 text-white cursor-pointer outline-none hover:bg-black/75 focus-visible:ring-2 focus-visible:ring-white"
      >
        <MoreVertical className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={() => actions.mute(person.maySpeak, person.id)}>
          {person.maySpeak ? t("Mute", "كتم الصوت") : t("Allow the microphone", "السماح بالميكروفون")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => actions.allowSharing(!person.mayShareScreen, person.id)}>
          {person.mayShareScreen
            ? t("Stop screen sharing", "منع مشاركة الشاشة")
            : t("Allow screen sharing", "السماح بمشاركة الشاشة")}
        </DropdownMenuItem>
        {person.hand !== null && (
          <DropdownMenuItem onClick={() => actions.lowerHands(person.id)}>
            {t("Lower hand", "خفض اليد")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Tile({ person, avatar, compact = false }: TileProps) {
  const { t } = useSettings();
  return (
    <li
      className={`group relative overflow-hidden rounded-2xl bg-[#1b2145] ring-inset ${
        person.speaking ? "ring-3 ring-[#1ec27a]" : "ring-1 ring-white/10"
      } ${compact ? "h-24 w-36 shrink-0" : "min-h-0 min-w-0 [container-type:size]"}`}
    >
      {person.camera ? (
        <TrackView track={person.camera} fit="cover" mirrored={person.local} />
      ) : (
        <span className={`absolute inset-0 flex items-center justify-center ${compact ? "pb-5" : ""}`}>
          <Portrait
            id={person.id}
            avatar={avatar}
            className={compact ? "size-13" : "size-[clamp(3.5rem,22cqmin,8rem)]"}
          />
        </span>
      )}
      {person.hand !== null && (
        <span className="absolute top-2 start-2 inline-flex items-center gap-1 rounded-full bg-[#fbbf24] px-2 py-0.5 text-xs font-bold text-[#3b2a00]">
          <Hand className="size-3.5" />
          <span className="tabular-nums">{person.hand}</span>
          <span className="sr-only">{t("Hand raised", "رافع يده")}</span>
        </span>
      )}
      <HostMenu person={person} />
      <span className="absolute inset-x-2 bottom-2 flex items-center gap-1.5">
        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-lg bg-black/60 px-2 py-1 text-xs font-medium text-white">
          {!person.microphone && (
            <>
              <MicOff className="size-3.5 shrink-0 text-[#fca5a5]" />
              <span className="sr-only">{t("Muted", "الميكروفون مغلق")}</span>
            </>
          )}
          {person.host && (
            <>
              <Crown className="size-3.5 shrink-0 text-[#fcd34d]" />
              <span className="sr-only">{t("Host", "المضيف")}</span>
            </>
          )}
          {person.weakConnection && (
            <>
              <SignalLow className="size-3.5 shrink-0 text-[#fcd34d]" />
              <span className="sr-only">{t("Weak connection", "الاتصال ضعيف")}</span>
            </>
          )}
          <span className="truncate">
            <bdi>{person.local ? t("You", "أنت") : person.name}</bdi>
          </span>
        </span>
      </span>
    </li>
  );
}

function useTiles() {
  const { people } = useMeeting();
  const world = useWorld();
  const avatars = new Map(world.people.map((person) => [person.id, person.avatar]));

  const tiles = [...people]
    .sort(
      (a, b) =>
        Number(a.local) - Number(b.local) || (a.hand ?? Infinity) - (b.hand ?? Infinity),
    )
    .map((person) => ({ person, avatar: avatars.get(person.id) ?? null }));
  return tiles;
}

export function MeetingStrip() {
  const { t } = useSettings();
  const tiles = useTiles();
  if (!tiles.some(({ person }) => !person.local || person.camera)) return null;
  return (
    <ul
      aria-label={t("People in this conversation", "المشاركون في المحادثة")}
      className="pointer-events-auto flex max-w-full gap-2 overflow-x-auto rounded-2xl bg-[#0b0e23]/70 p-2 backdrop-blur-sm"
    >
      {tiles.map((tile) => (
        <Tile key={tile.person.id} {...tile} compact />
      ))}
    </ul>
  );
}

export function MeetingStage() {
  const { t } = useSettings();
  const tiles = useTiles();
  const { session } = useOffice();
  const { roomId, rooms } = useWorld();
  const [pinned, setPinned] = useState<string | null>(null);
  const screens = tiles.filter(({ person }) => person.screen);
  const shown = screens.find(({ person }) => person.id === pinned) ?? screens[0];
  const roomName = rooms.find((room) => room.id === roomId)?.name;

  const columns = {
    "--wide": Math.ceil(Math.sqrt(tiles.length)),
    "--tall": Math.ceil(Math.sqrt(tiles.length / 2)),
  } as CSSProperties;

  return (
    <section
      aria-label={roomName ?? t("Conversation", "المحادثة")}
      className="absolute inset-0 flex flex-col gap-3 bg-[#0b0e23] p-3 [container-type:size] sm:p-4"
    >
      {shown?.person.screen ? (
        <>
          <div className="flex min-h-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-white">
              {screens.length === 1 ? (
                <p className="font-semibold">
                  {shown.person.local
                    ? t("You are sharing your screen", "أنت تشارك شاشتك")
                    : t(`${shown.person.name} is sharing`, `${shown.person.name} يشارك شاشته`)}
                </p>
              ) : (
                screens.map(({ person }) => (
                  <button
                    key={person.id}
                    type="button"
                    aria-pressed={person.id === shown.person.id}
                    onClick={() => setPinned(person.id)}
                    className="rounded-lg bg-white/10 px-3 py-1.5 font-semibold cursor-pointer outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white aria-pressed:bg-[#4f3fe3]"
                  >
                    {person.local
                      ? t("Your screen", "شاشتك")
                      : t(`${person.name}'s screen`, `شاشة ${person.name}`)}
                  </button>
                ))
              )}
              {shown.person.local && (
                <button
                  type="button"
                  onClick={() => void session.meeting.toggle("screen_share")}
                  className="rounded-lg bg-[#b91c1c] px-3 py-1.5 font-semibold cursor-pointer outline-none hover:bg-[#991b1b] focus-visible:ring-2 focus-visible:ring-white"
                >
                  {t("Stop sharing", "إيقاف المشاركة")}
                </button>
              )}
            </div>
            <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-black">
              <TrackView track={shown.person.screen} fit="contain" />
            </div>
          </div>
          <ul className="flex shrink-0 gap-2 overflow-x-auto">
            {tiles.map((tile) => (
              <Tile key={tile.person.id} {...tile} compact />
            ))}
          </ul>
        </>
      ) : (
        <ul
          className="grid min-h-0 flex-1 auto-rows-fr grid-cols-[repeat(var(--wide),minmax(0,1fr))] gap-3 [@container(max-aspect-ratio:1/1)]:grid-cols-[repeat(var(--tall),minmax(0,1fr))]"
          style={columns}
        >
          {tiles.map((tile) => (
            <Tile key={tile.person.id} {...tile} />
          ))}
        </ul>
      )}
    </section>
  );
}
