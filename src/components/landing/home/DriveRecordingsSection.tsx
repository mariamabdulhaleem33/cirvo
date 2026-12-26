import { Video } from "lucide-react";
import {
  DRIVE_RECORDINGS_FEATURE,
  STATUS_STYLES,
} from "@/constants/landing/LandingHome";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import Check from "@/components/ui/Check";

export default function DriveRecordingsSection() {
  const feature = useSiteSection(
    "home",
    "driveRecordingsFeature",
    DRIVE_RECORDINGS_FEATURE
  );

  return (
    <section className="w-full bg-bg-primary py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col-reverse lg:flex-row items-center justify-between gap-10 lg:gap-12">
        <div className="w-full lg:w-[52%] flex justify-center lg:justify-start">
          <div className="w-full max-w-135 rounded-3xl bg-linear-to-br from-[#eaf5fb] to-[#e1eefb] dark:from-white/5 dark:to-white/10 p-4 sm:p-6">
            <div className="rounded-2xl bg-white dark:bg-bg-secondary p-4 space-y-3 shadow-2xs">
              {feature.items.map((item) => {
                const style = STATUS_STYLES[item.statusType];

                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#f4f6f9] dark:bg-white/5 px-4 py-3 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-lg bg-[#e2f1f8] dark:bg-[#2b8a9e]/20 text-[#2b8a9e] dark:text-[#67e8f9] flex items-center justify-center shrink-0 mt-0.5">
                        <Video className="w-4 h-4" />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-xs font-semibold text-text-ink truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-text-sub">
                          {item.subtitle}
                        </p>

                        {typeof item.progress === "number" && (
                          <div className="w-full max-w-44 h-1.5 rounded-full bg-[#dde2ec] dark:bg-white/10 overflow-hidden mt-1.5">
                            <div
                              style={{ width: `${item.progress}%` }}
                              className={`h-full rounded-full ${style.bar ?? "bg-[#2563eb]"}`}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium shrink-0 ${style.badge}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${style.dot}`}
                      />
                      {item.statusLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="w-full lg:w-[46%] space-y-4 text-center lg:text-start flex flex-col items-center lg:items-start">
          <h2 className="text-2xl sm:text-[2rem] leading-tight font-bold tracking-tight text-text-ink max-w-md">
            {feature.title}
          </h2>

          <p className="text-md leading-relaxed text-text-sub max-w-md">
            {feature.description}
          </p>

          <ul className="space-y-3 pt-2 text-start">
            {feature.bullets.map((bullet) => (
              <li
                key={bullet}
                className="flex items-start gap-3 text-sm leading-relaxed text-text-ink"
              >
                <Check />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
