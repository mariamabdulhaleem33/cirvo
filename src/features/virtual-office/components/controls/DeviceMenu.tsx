import type { DeviceKind } from "../../media/MeetingClient";
import { useSettings } from "@/context/useSettings";
import { useOffice } from "../office-context";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ChevronUp } from "lucide-react";
import { FOCUS } from "./constants";

export function DeviceMenu({ kinds, label }: { kinds: DeviceKind[]; label: string }) {
  const { t } = useSettings();
  const { meeting } = useOffice().session;
  const [devices, setDevices] = useState<Partial<Record<DeviceKind, { id: string; label: string }[]>>>({});
  const [selected, setSelected] = useState<Partial<Record<DeviceKind, string>>>({});
  const names: Record<DeviceKind, string> = {
    audioinput: t("Microphone", "الميكروفون"),
    audiooutput: t("Speaker", "السماعة"),
    videoinput: t("Camera", "الكاميرا"),
  };

  const load = async () => {
    const lists = await Promise.all(kinds.map((kind) => meeting.listDevices(kind)));
    setDevices(Object.fromEntries(kinds.map((kind, index) => [kind, lists[index]])));
    setSelected(Object.fromEntries(kinds.map((kind) => [kind, meeting.selectedDevice(kind)])));
  };

  return (
    <DropdownMenu onOpenChange={(open) => open && void load()}>
      <DropdownMenuTrigger
        aria-label={label}
        title={label}
        className={`-ms-1 flex h-13 w-6 shrink-0 items-center justify-center rounded-lg text-text-sub cursor-pointer hover:bg-[#eef1f8] dark:text-white/70 dark:hover:bg-white/10 ${FOCUS}`}
      >
        <ChevronUp className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="center" className="w-72">
        {kinds.map((kind) => (
          <DropdownMenuGroup key={kind}>
            <DropdownMenuLabel>{names[kind]}</DropdownMenuLabel>
            {devices[kind]?.length ? (
              <DropdownMenuRadioGroup
                value={selected[kind] ?? devices[kind][0].id}
                onValueChange={(id: string) => {
                  setSelected((before) => ({ ...before, [kind]: id }));
                  void meeting.selectDevice(kind, id);
                }}
              >
                {devices[kind].map((device, index) => (
                  <DropdownMenuRadioItem key={device.id} value={device.id} closeOnClick>
                    <span className="truncate">{device.label || `${names[kind]} ${index + 1}`}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            ) : (
              <p className="px-2 pb-2 text-xs text-text-sub">
                {t("None found on this device.", "لا يوجد على هذا الجهاز.")}
              </p>
            )}
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
