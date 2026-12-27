import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { useSettings } from "@/context/useSettings";import { isValidInternationalPhone, normalizeStudentPhone } from "@/services/studentOnboarding/phone";
import type { StudentOnboardingMode } from "@/services/studentOnboarding/types";
import type { ApiTeam } from "@/types/api";

export interface AddStudentPayload {
  name: string;
  phone: string;
  mode: StudentOnboardingMode;
  teamId?: string;
}

interface AddStudentModalProps {
  teams: ApiTeam[];
  onClose: () => void;
  onAdd: (payload: AddStudentPayload) => void;
  isSubmitting?: boolean;
  submitError?: string | null;
}

export default function AddStudentModal({
  teams,
  onClose,
  onAdd,
  isSubmitting = false,
  submitError = null,
}: AddStudentModalProps) {
  const { t } = useSettings();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [mode, setMode] = useState<StudentOnboardingMode>("invite_link");
  const [teamId, setTeamId] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const phoneErrorText = () =>
    t(
      "Enter a valid phone number with country code, e.g. +201055550101 or 01055550101.",
      "اكتب رقم هاتف صحيح مع كود الدولة، مثل +201055550101 أو 01055550101.",
    );

  const handleBlurPhone = () => {
    if (!phone.trim()) {
      setPhoneError(null);
      return;
    }
    const normalized = normalizeStudentPhone(phone);
    setPhone(normalized || phone.trim());
    setPhoneError(isValidInternationalPhone(normalized) ? null : phoneErrorText());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanName = name.trim().slice(0, 120);
    const normalizedPhone = normalizeStudentPhone(phone);
    if (!cleanName || !normalizedPhone) return;

    if (!isValidInternationalPhone(normalizedPhone)) {
      setPhoneError(phoneErrorText());
      return;
    }

    setPhoneError(null);
    onAdd({
      name: cleanName,
      phone: normalizedPhone,
      mode,
      teamId: teamId || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink dark:text-white">
              {t("Add student", "إضافة طالب")}
            </h2>
            <p className="text-sm text-text-sub leading-relaxed">
              {t(
                "No default password. Choose how to onboard the student by phone — and if the phone is already a member, we use that membership automatically.",
                "مفيش باسورد افتراضي. اختار طريقة دخول الطالب برقم الموبايل — ولو الرقم مسجّل بالفعل في المؤسسة هنتعامل مع العضوية الموجودة تلقائيًا.",
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label={t("Close modal", "إغلاق النافذة")}
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:hover:bg-white/5 cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
          >
            {submitError}
          </div>
        )}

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
              aria-invalid={phoneError ? true : undefined}
              onChange={(e) => {
                setPhone(e.target.value);
                if (phoneError) setPhoneError(null);
              }}
              onBlur={handleBlurPhone}
              placeholder="+201055550101"
              className={`w-full h-11 rounded-xl border bg-white dark:bg-bg-secondary px-3.5 text-sm font-medium text-text-ink dark:text-white focus:outline-none focus:border-[#2589f5] ${
                phoneError
                  ? "border-red-400 dark:border-red-400"
                  : "border-[#dce3ef] dark:border-white/15"
              }`}
            />
            {phoneError ? (
              <p className="text-xs text-red-600 dark:text-red-400">{phoneError}</p>
            ) : (
              <p className="text-[11px] text-text-sub">
                {t(
                  "Country code required (e.g. +20 for Egypt). Local 010... or Arabic digits are converted automatically.",
                  "مع كود الدولة (مثل +20 لمصر). أرقام 010... أو الأرقام العربية تتحول تلقائيًا للصيغة الدولية.",
                )}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-text-ink dark:text-white">
              {t("Onboarding method", "طريقة إضافة الطالب ودخوله")}
            </label>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setMode("invite_link")}
                className={`text-start rounded-xl border p-3.5 transition-colors cursor-pointer ${
                  mode === "invite_link"
                    ? "border-[#2589f5] bg-[#f0f7ff] dark:bg-blue-500/10"
                    : "border-[#dce3ef] dark:border-white/15 hover:bg-[#f8fafc] dark:hover:bg-white/5"
                }`}
              >
                <p className="text-xs font-bold text-text-ink dark:text-white">
                  {t("Invitation link — student sets password (recommended)", "رابط دعوة — الطالب يختار باسورده (مُوصى به)")}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-text-sub">
                  {t(
                    "For a phone not in the org yet. Creates an invite link first (no duplicate member). Student opens it, gets an SMS code, sets a password and joins.",
                    "لرقم جديد لسه مش في المؤسسة. ينشئ رابط دعوة أولًا من غير ما يكرر العضوية — الطالب يفتحه ويستلم كود SMS ويختار باسورده وينضم.",
                  )}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode("direct_member")}
                className={`text-start rounded-xl border p-3.5 transition-colors cursor-pointer ${
                  mode === "direct_member"
                    ? "border-[#2589f5] bg-[#f0f7ff] dark:bg-blue-500/10"
                    : "border-[#dce3ef] dark:border-white/15 hover:bg-[#f8fafc] dark:hover:bg-white/5"
                }`}
              >
                <p className="text-xs font-bold text-text-ink dark:text-white">
                  {t("Direct add to list + one-time quick sign-in link", "إضافة مباشرة للقائمة + رابط دخول سريع لمرة واحدة")}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-text-sub">
                  {t(
                    "Creates the membership immediately (backend SMS invitation) and a short-lived passwordless sign-in link by membership ID.",
                    "يُنشئ العضوية فورًا (يظهر في القائمة مع دعوة SMS من الباك إند) وينشئ رابط دخول سريع بدون باسورد مرتبط بـ membership ID.",
                  )}
                </p>
              </button>
            </div>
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
            {teamId && mode === "invite_link" && (
              <p className="text-[11px] leading-relaxed text-text-sub">
                {t(
                  "The student is assigned to this team automatically once they accept the invite and appear in the list (while the Students page is open on this browser, or when you revisit it).",
                  "سيتم إضافة الطالب لهذا الفريق تلقائيًا فور قبوله الدعوة وظهوره في القائمة (طالما صفحة الطلاب مفتوحة على نفس المتصفح أو عند رجوعك لها).",
                )}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-10 px-5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink dark:text-white hover:bg-[#f8fafc] dark:hover:bg-white/5 cursor-pointer disabled:opacity-50"
            >
              {t("Cancel", "إلغاء")}
            </button>
            <button
              type="submit"
              disabled={!name.trim() || !phone.trim() || isSubmitting}
              className="h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting
                ? t("Adding & preparing invite...", "جاري الإضافة وتجهيز الدعوة...")
                : t("Add student", "إضافة الطالب")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
