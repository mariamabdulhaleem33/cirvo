import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { MEMBER_TEAMS } from "@/constants/dashboard/admin/membersData";
import type { InviteMembersPayload, MemberRole } from "@/types/dashboard/admin/members";
import { useSettings } from "@/context/SettingsContext";

interface InviteMembersModalProps {
  open: boolean;
  onClose: () => void;
  onInvite: (payload: InviteMembersPayload) => void;
}

export default function InviteMembersModal({
  open,
  onClose,
  onInvite,
}: InviteMembersModalProps) {
  const { t } = useSettings();

  const [phonesText, setPhonesText] = useState("+20 10 5555 0101\n+20 11 5555 0202");
  const [team, setTeam] = useState<string>("");
  const [role, setRole] = useState<MemberRole | "">("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const phones = phonesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (phones.length === 0) return;

    onInvite({
      phones,
      team: team || MEMBER_TEAMS[0],
      role: role || "Student",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">{t("Invite members", "دعوة أعضاء")}</h2>
            <p className="text-sm text-text-sub">
              They’ll get an SMS invite to join Masar Bootcamp.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close modal", "إغلاق النافذة")}
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:bg-white/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink">{t("Phone numbers, one per line", "أرقام الموبايلات، رقم في كل سطر")}</label>
            <textarea
              rows={4}
              value={phonesText}
              onChange={(e) => setPhonesText(e.target.value)}
              className="w-full rounded-2xl border border-[#1e293b]/70 bg-white dark:bg-bg-secondary p-3.5 text-xs font-medium text-text-ink leading-relaxed focus:outline-none focus:border-[#2589f5]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="relative">
              <select
                value={team}
                onChange={(e) => setTeam(e.target.value)}
                className="w-full h-11 appearance-none rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 pe-9 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
              >
                <option value="">{t("Team", "الفريق")}</option>
                {MEMBER_TEAMS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-text-sub pointer-events-none absolute end-3 top-1/2 -translate-y-1/2" />
            </div>

            <div className="relative">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as MemberRole | "")}
                className="w-full h-11 appearance-none rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 pe-9 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
              >
                <option value="">{t("Role", "الدور")}</option>
                <option value="Mentor">{t("Mentor", "منتور")}</option>
                <option value="Student">{t("Student", "طالب")}</option>
              </select>
              <ChevronDown className="w-4 h-4 text-text-sub pointer-events-none absolute end-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
            >{t("Close", "إغلاق")}</button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
            >{t("Send invitation", "إرسال الدعوة")}</button>
          </div>
        </form>
      </div>
    </div>
  );
}