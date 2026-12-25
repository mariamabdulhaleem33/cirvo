import { Link } from "react-router-dom";
import { useSettings } from "@/context/SettingsContext";
import type { LiveOfficeMember } from "@/types/dashboard/admin/adminOverview";

interface LiveInOfficeCardProps {
  members: LiveOfficeMember[];
}

export default function LiveInOfficeCard({ members }: LiveInOfficeCardProps) {
  const { t } = useSettings();

  return (
    <section className="rounded-2xl bg-white dark:bg-bg-secondary border border-[#e8ecf5] dark:border-white/10 p-6 space-y-5 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-text-ink">
          {t("Live in the office now", "المتواجدون في المكتب الآن")}
        </h2>
        <Link
          to="/admin/virtual-office"
          className="text-xs font-medium text-[#2563eb] dark:text-[#8b9aff] hover:underline"
        >
          {t("Enter office", "ادخل المكتب")}
        </Link>
      </div>

      {members.length === 0 ? (
        <p className="text-xs text-text-sub py-6 text-center">
          {t(
            "No one is in the office right now.",
            "لا يوجد أحد في المكتب الآن."
          )}
        </p>
      ) : (
        <div className="space-y-4">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  style={{
                    backgroundColor: member.avatarBg,
                    color: member.avatarColor,
                  }}
                  className="w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
                >
                  {member.initials}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-text-ink truncate">
                    {member.name}
                  </p>
                  <p className="text-xs text-text-sub truncate">
                    {member.room && member.room !== "—"
                      ? `${member.room} · ${member.statusText}`
                      : member.statusText}
                  </p>
                </div>
              </div>

              <span
                style={{ backgroundColor: member.statusDotColor }}
                className="w-2 h-2 rounded-full shrink-0"
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}