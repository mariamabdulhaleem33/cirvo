import { useSettings } from "@/context/SettingsContext";

interface CurrentRoomBadgeProps {
  roomLabel: string | null;
  meetingCount: number;
}

export default function CurrentRoomBadge({ roomLabel, meetingCount }: CurrentRoomBadgeProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0b132b]/80 backdrop-blur-md px-4 py-2.5 text-center shadow-xl max-w-[70vw]">
      {roomLabel ? (
        <>
          <p className="text-[11px] font-medium text-white/60 leading-tight">
            {t("In a meeting", "في اجتماع")} · {meetingCount}
          </p>
          <p className="text-base font-bold text-white leading-snug">{roomLabel}</p>
        </>
      ) : (
        <>
          <p className="text-base font-bold text-white leading-snug">
            {t("The corridor", "الطرقة")}
          </p>
          <p className="text-[10px] text-white/50 leading-tight mt-0.5">
            {t(
              "Walk through any door to join that room's meeting",
              "عدّي من أي باب عشان تنضمي لاجتماع الغرفة",
            )}
          </p>
        </>
      )}
    </div>
  );
}
