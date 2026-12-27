import { Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { SIX_PARTS_DATA } from "@/constants/landing/Features";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";

export default function VirtualOfficeCard() {
  const { virtualOffice } = useSiteSection("features", "sixParts", SIX_PARTS_DATA);

  return (
    <div className="lg:col-span-7 rounded-3xl bg-bg-primary p-6 sm:p-7 flex flex-col justify-between space-y-6">
      <div className="space-y-1.5">
        <h3 className="text-base font-bold text-text-ink">
          {virtualOffice.title}
        </h3>
        <p className="text-xs leading-relaxed text-text-sub max-w-lg">
          {virtualOffice.description}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {virtualOffice.rooms.map((room) => (
          <div
            key={room.id}
            className={`rounded-2xl  p-4 min-h-31 flex flex-col justify-between ${
              room.id === "lobby"
                ? "border border-[#9ca3af] bg-bg-primary"
                : "border border-[#e5e7eb] dark:border-white/10 bg-bg-secondary"
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-text-ink">{room.name}</span>

              {room.badgeStyle === "dark" ? (
                <span className="rounded bg-[#334155] px-1.5 py-0.5 text-[10px] font-medium text-white">
                  {room.meta}
                </span>
              ) : room.lockMeta ? (
                <span className="inline-flex items-center gap-1 text-[10px] text-text-sub">
                  <Lock className="w-3 h-3 text-text-sub" />
                  {room.meta}
                </span>
              ) : (
                <span className="text-[10px] text-text-sub">{room.meta}</span>
              )}
            </div>

            {room.mentorPair ? (
              <div className="grid grid-cols-2 gap-2.5 pt-3">
                <div className="h-14 rounded-lg border-2 border-[#3b66f5] bg-linear-to-b from-[#eef2ff] to-[#e0e7ff] dark:from-[#3b66f5]/20 dark:to-[#3b66f5]/10 px-2.5 py-1.5 flex flex-col justify-between">
                  <div className="flex justify-end">
                    <span className="inline-flex items-end gap-0.5 h-2.5">
                      <span className="w-0.5 h-1.5 bg-[#2563eb] rounded-full" />
                      <span className="w-0.5 h-2.5 bg-[#2563eb] rounded-full" />
                      <span className="w-0.5 h-1.5 bg-[#2563eb] rounded-full" />
                    </span>
                  </div>
                  <span className="text-[10px] font-medium text-[#1d4ed8] truncate">
                    {room.mentorPair.leftLabel}
                  </span>
                </div>

                <div className="h-14 rounded-lg border border-[#e0e7ff] dark:border-[#3b66f5]/30 bg-linear-to-br from-[#e0f2fe] to-[#eef2ff] dark:from-[#0ea5e9]/15 dark:to-[#3b66f5]/10 px-2.5 py-1.5 flex items-end">
                  <span className="text-[10px] font-medium text-[#3b66f5] truncate">
                    {room.mentorPair.rightLabel}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 pt-4">
                {room.avatars.map((av, idx) => (
                  <span
                    key={`${room.id}-${av.initials}-${idx}`}
                    className={`w-7 h-7 rounded-full text-[10px] font-semibold flex items-center justify-center ${
                      av.bg.includes("text-") ? av.bg : `${av.bg} text-white`
                    } ${
                      av.ringPurple
                        ? "ring-2 ring-dashed ring-[#7c5dfa] ring-offset-1"
                        : ""
                    }`}
                  >
                    {av.initials}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-bg-primary px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[11px]">
        <div className="flex items-center gap-2.5">
          <div className="flex -space-x-1.5">
            {virtualOffice.footerAvatars.map((av, idx) => (
              <span
                key={`${av.initials}-${idx}`}
                className={`w-5 h-5 rounded-full ring-2 ring-bg-primary text-white text-[9px] font-semibold flex items-center justify-center ${av.bg}`}
              >
                {av.initials}
              </span>
            ))}
          </div>
          <span className="text-text-sub">{virtualOffice.footerSummary}</span>
        </div>

        <Link
          to={virtualOffice.demoLinkTo}
          className="font-medium text-[#3b66f5] hover:underline"
        >
          {virtualOffice.demoLinkLabel}
        </Link>
      </div>
    </div>
  );
}
