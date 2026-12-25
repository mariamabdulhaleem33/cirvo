import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import type { ApiTeam } from "@/types/api";

export interface AddStudentPayload {
  name: string;
  phone: string;
  teamId?: string;
}

interface AddStudentModalProps {
  teams: ApiTeam[];
  onClose: () => void;
  onAdd: (payload: AddStudentPayload) => void;
  isSubmitting?: boolean;
}

/** Add-a-student modal — fields match POST /orgs/{org}/members (role fixed to student) + optional team. */
export default function AddStudentModal({
  teams,
  onClose,
  onAdd,
  isSubmitting = false,
}: AddStudentModalProps) {
  const { t } = useSettings();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [teamId, setTeamId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim().replace(/\s+/g, "");
    if (!cleanName || !cleanPhone) return;
    onAdd({
      name: cleanName,
      phone: cleanPhone,
      teamId: teamId || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink dark:text-white">
              {t("Add student", "إضافة طالب")}
            </h2>
            <p className="text-sm text-text-sub">
              {t(
                "The student receives an SMS invitation and counts against the plan's seats.",
                "يصل الطالب دعوة برسالة نصية ويُحتسب ضمن مقاعد الخطة.",
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close modal", "إغلاق النافذة")}
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:hover:bg-white/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink dark:text-white">
              {t("Full name", "الاسم الكامل")}
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("e.g. Sara Ahmed", "مثال: سارة أحمد")}
              className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm font-medium text-text-ink dark:text-white focus:outline-none focus:border-[#2589f5]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink dark:text-white">
              {t("Phone number", "رقم الهاتف")}
            </label>
            <input
              type="tel"
              required
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+201055550101"
              className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm font-medium text-text-ink dark:text-white focus:outline-none focus:border-[#2589f5]"
            />
            <p className="text-[11px] text-text-sub">
              {t(
                "Include the country code before the number (e.g. +20 for Egypt).",
                "يجب إضافة رمز الدولة قبل الرقم (مثال: +20 لمصر).",
              )}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink dark:text-white">
              {t("Team (optional)", "الفريق (اختياري)")}
            </label>
            <div className="relative">
              <select
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                aria-label={t("Team", "الفريق")}
                className="w-full h-11 appearance-none rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 pe-9 text-sm text-text-ink dark:text-white focus:outline-none focus:border-[#2589f5]"
              >
                <option value="">{t("No team", "بدون فريق")}</option>
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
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
              className="h-10 px-5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink dark:text-white hover:bg-[#f8fafc] dark:hover:bg-white/5 cursor-pointer"
            >
              {t("Cancel", "إلغاء")}
            </button>
            <button
              type="submit"
              disabled={!name.trim() || !phone.trim() || isSubmitting}
              className="h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting
                ? t("Please wait...", "لحظة من فضلك...")
                : t("Add student", "إضافة الطالب")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
