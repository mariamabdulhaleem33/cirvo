import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import type { MemberRole } from "@/types/dashboard/admin/members";
import { useSettings } from "@/context/useSettings";

export interface AddMemberPayload {
  name: string;
  phone: string;
  role: MemberRole;
  team?: string;
}

interface InviteMembersModalProps {
  open: boolean;
  onClose: () => void;
  onAddMember: (payload: AddMemberPayload) => void;
  teams: string[];
  isSubmitting?: boolean;
}

export default function InviteMembersModal({
  open,
  onClose,
  onAddMember,
  teams,
  isSubmitting = false,
}: InviteMembersModalProps) {
  const { t } = useSettings();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<MemberRole>("Student");
  const [team, setTeam] = useState<string>("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim().replace(/\s+/g, "");
    if (!cleanName || !cleanPhone) return;

    onAddMember({
      name: cleanName,
      phone: cleanPhone,
      role,
      team: team || undefined,
    });
    setName("");
    setPhone("");
    setRole("Student");
    setTeam("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">
              {t("Add member", "إضافة عضو")}
            </h2>
            <p className="text-sm text-text-sub">
              {t(
                "Add an admin, mentor, or student by phone number. The backend sends an SMS invitation and the member sets their own password.",
                "أضف أدمن أو منتور أو طالب برقم الموبايل. الباك إند يرسل دعوة SMS والعضو يختار كلمة مروره بنفسه.",
              )}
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
            <label className="block text-xs font-semibold text-text-ink">
              {t("Full name", "الاسم الكامل")}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("e.g. Sara Ahmed", "مثال: سارة أحمد")}
              className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm font-medium text-text-ink focus:outline-none focus:border-[#2589f5]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink">
              {t("Phone number", "رقم الموبايل")}
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+201055550101"
              className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm font-medium text-text-ink focus:outline-none focus:border-[#2589f5]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="relative">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as MemberRole)}
                aria-label={t("Role", "الدور")}
                className="w-full h-11 appearance-none rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 pe-9 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
              >
                <option value="Admin">{t("Admin", "أدمن")}</option>
                <option value="Mentor">{t("Mentor", "منتور")}</option>
                <option value="Student">{t("Student", "طالب")}</option>
              </select>
              <ChevronDown className="w-4 h-4 text-text-sub pointer-events-none absolute end-3 top-1/2 -translate-y-1/2" />
            </div>

            <div className="relative">
              <select
                value={team}
                onChange={(e) => setTeam(e.target.value)}
                aria-label={t("Team", "الفريق")}
                className="w-full h-11 appearance-none rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 pe-9 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
              >
                <option value="">{t("Team (optional)", "الفريق (اختياري)")}</option>
                {teams.map((tm) => (
                  <option key={tm} value={tm}>
                    {tm}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-text-sub pointer-events-none absolute end-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
            >
              {t("Close", "إغلاق")}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting
                ? t("Adding…", "جاري الإضافة…")
                : t("Add member", "إضافة عضو")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
