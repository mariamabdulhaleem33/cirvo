import { useState } from "react";
import { Footprints, MessageSquare, Search, UserCheck, UserX } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSettings } from "@/context/useSettings";
import { apiErrorMessage } from "@/lib/apiError";
import { useGuestsQuery, usePresenceQuery } from "@/hooks/queries/useOrgQueries";
import { guestsService } from "@/services/officeExtras.service";
import type { ApiGuest } from "@/types/api";
import type { Person } from "../world/WorldClient";
import { toast } from "../lib/toast";
import { plainId, useOffice, useOfficeText, useWorld } from "./office-context";
import { Action, IconAction, Portrait } from "./parts";

function WaitingGuests() {
  const { t } = useSettings();
  const { orgId } = useOffice();
  const client = useQueryClient();
  const guests = useGuestsQuery().data?.data ?? [];
  const decide = useMutation({
    mutationFn: ({ guest, admit }: { guest: ApiGuest; admit: boolean }) =>
      admit ? guestsService.admit(orgId!, guest.id) : guestsService.deny(orgId!, guest.id),
    onError: (error) =>
      toast.error(apiErrorMessage(error, t("Couldn't answer this guest.", "تعذّر الرد على الضيف."))),
    onSettled: () => client.invalidateQueries({ queryKey: ["guests"] }),
  });
  if (guests.length === 0) return null;
  return (
    <section className="space-y-2 rounded-2xl bg-[#fff7e6] p-3 dark:bg-[#3a2b0c]">
      <h3 className="text-xs font-bold text-[#7a4a00] dark:text-[#ffdf9e]">
        {t("Guests waiting", "ضيوف ينتظرون")} ({guests.length})
      </h3>
      <ul className="space-y-2">
        {guests.map((guest) => {
          const busy = decide.isPending && decide.variables.guest.id === guest.id;
          return (
            <li key={guest.id} className="space-y-2 rounded-xl bg-white p-2.5 dark:bg-black/25">
              <p className="text-sm font-semibold text-text-ink dark:text-white">
                <bdi>{guest.display_name}</bdi>
                <span className="block text-xs font-normal text-text-sub dark:text-white/70">
                  {[guest.link?.label, guest.room?.name].filter(Boolean).join(" · ")}
                </span>
              </p>
              <div className="flex gap-2">
                <Action
                  tone="solid"
                  className="flex-1"
                  icon={<UserCheck className="size-4" />}
                  disabled={busy}
                  onClick={() => decide.mutate({ guest, admit: true })}
                >
                  {t("Let in", "السماح بالدخول")}
                </Action>
                <Action
                  className="flex-1"
                  icon={<UserX className="size-4" />}
                  disabled={busy}
                  onClick={() => decide.mutate({ guest, admit: false })}
                >
                  {t("Refuse", "رفض")}
                </Action>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Elsewhere() {
  const { t } = useSettings();
  const text = useOfficeText();
  const { workspaceId } = useOffice();
  const { people, phase } = useWorld();
  const alone = phase === "alone";
  const here = new Set(people.map((person) => person.id));
  const others = (usePresenceQuery().data?.data ?? []).filter(
    ({ membership, place }) =>
      (alone || place?.workspace_id !== workspaceId) && !here.has(`m:${membership.id}`),
  );
  if (others.length === 0) return null;
  return (
    <section className="space-y-1">
      <h3 className="px-1 text-xs font-bold text-text-sub">
        {alone ? t("Online now", "متصلون الآن") : t("Online elsewhere", "متصلون خارج هذا المكتب")} ({others.length})
      </h3>
      <ul>
        {others.map(({ membership, place, presence }) => (
          <li key={membership.id} className="flex items-center gap-2.5 px-1 py-1.5">
            <Portrait id={`m:${membership.id}`} status={presence === "away" ? "away" : "available"} />
            <p className="min-w-0 text-sm font-semibold text-text-ink">
              <span className="block truncate">
                <bdi>{membership.name}</bdi>
              </span>
              <span className="block truncate text-xs font-normal text-text-sub">
                {place?.room?.name ??
                  (!place
                    ? text.role(membership.role)
                    : place.workspace_id === workspaceId
                      ? text.openArea
                      : t("Another office", "مكتب آخر"))}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface PersonRowProps {
  person: Person;

  onWalk?: () => void;
  onMessage?: (membershipId: string) => void;
}

export function PersonRow({ person, onWalk, onMessage }: PersonRowProps) {
  const { t } = useSettings();
  const text = useOfficeText();
  const { session } = useOffice();
  const { selfId } = useWorld();
  const isSelf = person.id === selfId;
  return (
    <div className="flex items-center gap-2.5">
      <Portrait id={person.id} avatar={person.avatar} status={person.status} />
      <p className="min-w-0 flex-1 text-sm font-semibold text-text-ink">
        <span className="block truncate">
          <bdi>{person.name}</bdi>
          {isSelf && ` (${t("you", "أنت")})`}
        </span>
        <span className="block truncate text-xs font-normal text-text-sub">
          {text.role(person.role)} · {text.status(person.status)}
        </span>
      </p>
      {!isSelf && (
        <IconAction
          label={t(`Walk to ${person.name}`, `الذهاب إلى ${person.name}`)}
          onClick={() => {
            if (session.world.approach(person.id)) onWalk?.();
            else toast.info(t("You can't get to them from here.", "لا يمكنك الوصول إليه من هنا."));
          }}
        >
          <Footprints className="size-4.5" />
        </IconAction>
      )}
      {!isSelf && !person.guest && onMessage && (
        <IconAction
          label={t(`Message ${person.name}`, `مراسلة ${person.name}`)}
          onClick={() => onMessage(plainId(person.id))}
        >
          <MessageSquare className="size-4.5" />
        </IconAction>
      )}
    </div>
  );
}

interface PeoplePanelProps {
  onWalk: () => void;
  onMessage?: (membershipId: string) => void;
}

export default function PeoplePanel({ onWalk, onMessage }: PeoplePanelProps) {
  const { t } = useSettings();
  const text = useOfficeText();
  const { host } = useOffice();
  const { people, rooms, roomId, selfId } = useWorld();
  const [search, setSearch] = useState("");

  const wanted = search.trim().toLowerCase();
  const matching = people.filter((person) => person.name.toLowerCase().includes(wanted));

  const places = [
    { id: null as string | null, name: text.openArea },
    ...rooms.map((room) => ({ id: room.id as string | null, name: room.name })),
  ].sort((a, b) => Number(b.id === roomId) - Number(a.id === roomId));

  return (
    <div className="space-y-4">
      {host && <WaitingGuests />}
      <label className="relative block">
        <span className="sr-only">{t("Search people", "البحث عن شخص")}</span>
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-text-sub" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("Search people", "البحث عن شخص")}
          className="h-10 w-full rounded-xl border border-[#dce3ef] bg-white ps-9 pe-3 text-sm text-text-ink placeholder:text-text-sub outline-none focus-visible:border-[#4f3fe3] focus-visible:ring-2 focus-visible:ring-[#4f3fe3]/30 dark:border-white/15 dark:bg-white/5"
        />
      </label>
      {matching.length === 0 && (
        <p className="px-1 text-sm text-text-sub">{t("Nobody by that name is here.", "لا يوجد أحد بهذا الاسم هنا.")}</p>
      )}
      {places.map((place) => {
        const here = matching
          .filter((person) => person.roomId === place.id)
          .sort((a, b) => Number(b.id === selfId) - Number(a.id === selfId) || a.name.localeCompare(b.name));
        if (here.length === 0) return null;
        return (
          <section key={place.id ?? "open"} className="space-y-1">
            <h3 className="px-1 text-xs font-bold text-text-sub">
              <bdi>{place.name}</bdi> ({here.length})
            </h3>
            <ul>
              {here.map((person) => (
                <li key={person.id} className="px-1 py-1.5">
                  <PersonRow person={person} onWalk={onWalk} onMessage={onMessage} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {host && !wanted && <Elsewhere />}
    </div>
  );
}
