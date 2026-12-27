import type { ReactNode } from "react";
import type { NextSessionBannerConfig } from "@/types/dashboard/home";

interface NextSessionBannerProps extends NextSessionBannerConfig {
  actions?: ReactNode;
}

export function NextSessionBanner({
  eyebrow,
  title,
  meta,
  actions,
}: NextSessionBannerProps) {
  return (
    <section className="w-full rounded-2xl bg-linear-to-r from-[#0b132b] via-[#132247] to-[#1e3569] px-5 py-5 sm:px-7 sm:py-6 text-white flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between min-w-0">
      <div className="space-y-1.5 min-w-0">
        <p className="text-xs font-medium text-white/75">{eyebrow}</p>
        <h2 className="text-lg sm:text-xl font-semibold leading-snug">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-white/80">{meta}</p>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {actions}
        </div>
      )}
    </section>
  );
}
