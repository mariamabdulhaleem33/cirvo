import { OUR_TEAM_DATA } from "@/constants/landing/About";
import { useSiteSection } from "@/hooks/queries/useSiteQueries";
import type { TeamStatusTone } from "@/types/landing";

const STATUS_DOT_MAP: Record<TeamStatusTone, string> = {
  available: "bg-[#22c55e]",
  focusing: "bg-[#ef4444]",
  call: "bg-[#f97316]",
};

export default function TeamSection() {
  const team = useSiteSection("about", "ourTeam", OUR_TEAM_DATA);

  return (
    <section className="w-full bg-bg-secondary py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        <h2 className="text-center text-2xl sm:text-[2.15rem] font-bold tracking-tight text-text-ink">
          {team.heading}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {team.members.map((member) => (
            <article
              key={member.id}
              className="rounded-2xl border border-[#e5e7eb] dark:border-white/10 bg-white dark:bg-bg-primary overflow-hidden flex flex-col shadow-[0_6px_24px_rgba(15,23,42,0.04)] dark:shadow-none"
            >
              <div className="relative h-48 bg-linear-to-b from-[#6a72f5] via-[#2b7be9] to-[#1e88e5] p-4 flex items-center justify-center">
                <span className="text-3xl font-bold tracking-wide text-white">
                  {member.initials}
                </span>

                <span className="absolute bottom-3.5 start-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#0f172a]/70 backdrop-blur-xs px-2.5 py-1 text-[10px] font-medium text-white max-w-[calc(100%-1.75rem)]">
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      STATUS_DOT_MAP[member.statusTone]
                    }`}
                  />
                  <span className="truncate">{member.statusLabel}</span>
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-2.5">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-text-ink">
                    {member.name}
                  </h3>
                  <p className="text-xs font-medium text-[#2563eb] dark:text-[#8b9aff]">
                    {member.role}
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-text-sub">
                  {member.bio}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
