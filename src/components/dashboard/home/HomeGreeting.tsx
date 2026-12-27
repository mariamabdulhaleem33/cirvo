import type { HomeGreetingConfig } from "@/types/dashboard/home";

export function HomeGreeting({ title, subtitle }: HomeGreetingConfig) {
  return (
    <div className="space-y-1 min-w-0">
      <h1 className="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-text-ink">
        {title}
      </h1>
      <p className="text-sm text-text-sub">{subtitle}</p>
    </div>
  );
}
