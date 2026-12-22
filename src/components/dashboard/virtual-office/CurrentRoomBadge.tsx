import { useSettings } from "@/context/SettingsContext";
interface CurrentRoomBadgeProps {
  roomName: string;
}

export default function CurrentRoomBadge({ roomName }: CurrentRoomBadgeProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0b132b]/80 backdrop-blur-md px-4 py-2.5 text-end shadow-xl">
      <p className="text-[11px] font-medium text-white/60 leading-tight">{t("You are in", "أنت في")}</p>
      <p className="text-base font-bold text-white leading-snug">
        {roomName}
      </p>
    </div>
  );
}