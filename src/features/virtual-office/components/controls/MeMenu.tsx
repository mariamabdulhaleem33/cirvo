import { useSettings } from "@/context/useSettings";
import { useOffice, useOfficeText, useWorld } from "../office-context";
import type { PresenceStatus } from "../../types";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Portrait } from "../parts";
import { STATUS_COLORS } from "../../scene/palette";
import { CalendarDays, Shirt } from "lucide-react";
import { FOCUS } from "./constants";

interface MeMenuProps {
  breaksAllowed: boolean;
  onAvatar: () => void;
  onCalendar: () => void;
}

export function MeMenu({ breaksAllowed, onAvatar, onCalendar }: MeMenuProps) {
  const { t } = useSettings();
  const text = useOfficeText();
  const { session, orgId } = useOffice();
  const { people, selfId } = useWorld();
  const me = people.find((person) => person.id === selfId);
  if (!me) return null;
  const statuses: PresenceStatus[] = ["available", "busy", "away", ...(breaksAllowed ? (["break"] as const) : [])];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={`flex h-13 items-center gap-2.5 rounded-xl px-2 text-start cursor-pointer hover:bg-[#eef1f8] dark:hover:bg-white/10 ${FOCUS}`}
      >
        <Portrait id={me.id} avatar={me.avatar} status={me.status} />
        <span className="min-w-0 @4xl:sr-only @5xl:not-sr-only">
          <span className="block max-w-32 truncate text-xs font-bold text-text-ink dark:text-white">
            <bdi>{me.name}</bdi>
          </span>
          <span className="block text-[11px] text-text-sub dark:text-white/65">{text.status(me.status)}</span>
        </span>
        <span className="sr-only">{t("Your status and look", "حالتك وشكلك")}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t("Status", "الحالة")}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={me.status}
            onValueChange={(status: PresenceStatus) => session.world.setStatus(status)}
          >
            {statuses.map((status) => (
              <DropdownMenuRadioItem key={status} value={status} closeOnClick>
                <span className="size-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[status] }} />
                {text.status(status)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        {orgId && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onAvatar}>
              <Shirt className="size-4" />
              {t("Change my look", "تغيير شكلي")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onCalendar}>
              <CalendarDays className="size-4" />
              {t("Google Calendar", "تقويم Google")}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
