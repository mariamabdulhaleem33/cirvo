import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  MessageCircle,
  RotateCcw,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useSettings } from "@/context/useSettings";
import { getSavedOrgId } from "@/lib/auth";
import { copyTextToClipboard } from "@/lib/clipboard";import { activateStudentMembership, issueStudentLinkWithFallback } from "@/services/studentOnboarding/links";
import { buildWhatsAppShareUrl } from "@/services/studentOnboarding/onboarding";
import { studentCreateErrorDetail } from "@/services/studentOnboarding/errors";
import type { StudentOnboardingResult } from "@/services/studentOnboarding/types";

interface StudentOnboardingResultModalProps {
  result: StudentOnboardingResult;
  onClose: () => void;
  onAddAnother: () => void;
  onPendingTeamChange?: () => void;
}

export default function StudentOnboardingResultModal({
  result,
  onClose,
  onAddAnother,
  onPendingTeamChange,
}: StudentOnboardingResultModalProps) {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const [overrideResult, setOverrideResult] =
    useState<StudentOnboardingResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedReset, setCopiedReset] = useState(false);

  const current = overrideResult ?? result;
  const link = current.link;
  const membership = current.membership;

  const resetPasswordUrl = `${window.location.origin}/auth/forgot-password`;

  useEffect(() => {
    if (result.team.status === "pending_acceptance") onPendingTeamChange?.();
  }, [result, onPendingTeamChange]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
    }, 20000);
    return () => window.clearInterval(timer);
  }, [queryClient]);

  const refreshLinkMutation = useMutation({
    mutationFn: async (activateFirst: boolean) => {
      const orgId = getSavedOrgId() ?? "";
      const membershipId = membership?.id ?? null;
      if (activateFirst && membershipId) {
        await activateStudentMembership(orgId, membershipId);
      }
      const outcome = await issueStudentLinkWithFallback(orgId, {
        name: current.name,
        phone: current.phone,
        ...(membershipId ? { membershipId } : {}),
      });
      return { outcome, activated: activateFirst };
    },
    onSuccess: ({ outcome, activated }) => {
      setOverrideResult((prev) => {
        const base = prev ?? result;
        const baseMember = outcome.membership ?? base.membership;
        const nextMember =
          baseMember && activated ? { ...baseMember, status: "active" } : baseMember;
        return {
          ...base,
          membership: nextMember,
          link: outcome.link,
          existingMemberFallback: base.existingMemberFallback || outcome.fallback,
        };
      });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["access-links"] });
      if (outcome.link.status === "created") {
        toast.success(t("Link created", "تم إنشاء الرابط"));
      } else if (outcome.link.reason) {
        toast.error(outcome.link.reason);
      }
    },
    onError: (err: unknown) => {
      toast.error(
        studentCreateErrorDetail(err) ??
          t("Couldn't prepare the link.", "تعذّر تجهيز الرابط."),
      );
    },
  });

  const copyLink = async () => {
    if (link.status !== "created") return;
    const ok = await copyTextToClipboard(link.url);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(t("Link copied", "تم نسخ الرابط"));
    } else {
      toast.error(t("Couldn't copy — copy it manually.", "تعذّر النسخ — انسخ الرابط يدويًا."));
    }
  };

  const copyResetUrl = async () => {
    if (await copyTextToClipboard(resetPasswordUrl)) {
      setCopiedReset(true);
      setTimeout(() => setCopiedReset(false), 2000);
      toast.success(t("Link copied", "تم نسخ الرابط"));
    }
  };

  let whatsappMessage: string;
  if (link.status === "created" && link.kind === "invite") {
    whatsappMessage = t(
      `Hello ${current.name}, open your student invitation link:\n${link.url}\nTap "Text me a code", enter the SMS code sent to ${current.phone}, then choose your own password.`,
      `أهلًا ${current.name}، افتح رابط دعوتك كطالب:\n${link.url}\nاضغط «أرسل لي رمزًا» واكتب كود SMS اللي هيصلك على رقمك (${current.phone})، ثم اختار كلمة المرور اللي تحبها.`,
    );
  } else if (link.status === "created" && link.kind === "passwordless") {
    whatsappMessage = t(
      `Hello ${current.name}, open this one-time sign-in link to enter your student account:\n${link.url}\nTap "Sign me in" — it signs you in once without a password. To set a password afterwards use: ${resetPasswordUrl}`,
      `أهلًا ${current.name}، افتح رابط الدخول السريع ده لدخول حسابك كطالب:\n${link.url}\nاضغط «سجّل دخولي» — الرابط يسجّلك دخول مرة واحدة بدون كلمة مرور. ولتعيين باسورد للدخول لاحقًا استخدم: ${resetPasswordUrl}`,
    );
  } else {
    whatsappMessage = t(
      `Hello ${current.name}, you have been added on ${current.phone}. Please check the invitation SMS on your number to complete joining.`,
      `أهلًا ${current.name}، تمت الإضافة على الرقم ${current.phone}. من فضلك افتح دعوة الـ SMS اللي على رقمك لإكمال الانضمام.`,
    );
  }

  const whatsappUrl = buildWhatsAppShareUrl(current.phone, whatsappMessage);
  const statusText = membership
    ? t(`Membership status: ${membership.status}.`, `حالة العضوية الحالية: ${membership.status}.`)
    : t(
        "Membership is created when the student accepts the invitation link.",
        "سيتم إنشاء عضوية الطالب وإضافته للقائمة فور قبوله رابط الدعوة.",
      );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            {link.status === "created" || membership ? (
              <CheckCircle2 className="w-7 h-7 text-[#10b981] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-7 h-7 text-amber-500 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-text-ink dark:text-white">
                {link.status === "created" || membership
                  ? membership && current.existingMemberFallback && !overrideResult
                    ? t("Phone is already in the organization", "الرقم موجود بالفعل في المؤسسة")
                    : current.mode === "invite_link" && !membership
                      ? t("Invitation link is ready", "رابط الدعوة جاهز")
                      : t("Student added", "تمت إضافة الطالب")
                  : t("Couldn't create link for this phone", "تعذّر إنشاء رابط لهذا الرقم")}
              </h2>
              <p className="text-xs text-text-sub">{statusText}</p>
            </div>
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

        {current.existingMemberFallback && (
          <div className="rounded-xl bg-[#eff6ff] dark:bg-blue-500/10 px-4 py-3 text-xs leading-relaxed text-[#1d4ed8] dark:text-blue-300">
            {t(
              "We found this phone in your organization, so we didn't duplicate the member — we reused the existing membership and prepared a passwordless sign-in link.",
              "لقينا الرقم ده عضو موجود بالفعل في المؤسسة، فما كررناهوش — استخدمنا العضوية الموجودة وجهزنا له رابط دخول سريع بدون باسورد.",
            )}
          </div>
        )}

        <div className="rounded-2xl border border-[#eef2f7] dark:border-white/10 bg-[#f8fafc] dark:bg-white/5 p-4 space-y-1 text-sm">
          <p className="font-semibold text-text-ink dark:text-white">{current.name}</p>
          <p dir="ltr" className={`text-xs text-text-sub tabular-nums ${language === "ar" ? "text-right" : "text-left"}`}>
            {current.phone}
          </p>
        </div>

        {current.team.status === "assigned" && (
          <div className="rounded-xl bg-[#ecfdf5] dark:bg-emerald-500/10 px-4 py-3 text-xs text-[#047857] dark:text-emerald-300 font-medium">
            {t("Added to the selected team.", "تمت إضافة الطالب للفريق الذي اخترته.")}
          </div>
        )}

        {current.team.status === "pending_acceptance" && (
          <div className="rounded-xl bg-[#eff6ff] dark:bg-blue-500/10 px-4 py-3 text-xs leading-relaxed text-[#1d4ed8] dark:text-blue-300">
            {t(
              "Team choice saved — the student will be added to the team automatically once they accept and appear in the Students list.",
              "الفريق اللي اخترته محفوظ — هيُضاف له الطالب تلقائيًا أول ما يقبل الدعوة ويظهر في قائمة الطلاب.",
            )}
          </div>
        )}

        {current.team.status === "failed" && (
          <div className="flex items-start gap-2.5 rounded-xl bg-[#fffbeb] dark:bg-amber-500/10 px-4 py-3 text-xs text-[#b45309] dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">
                {t(
                  "Student step finished, but team assignment did not complete.",
                  "تمت خطوة الطالب، لكن إضافته للفريق لم تكتمل.",
                )}
              </p>
              {current.team.reason && <p dir="auto">{current.team.reason}</p>}
              <p>{t("You can assign them from the Teams page.", "يمكنك إضافته للفريق من صفحة الفرق.")}</p>
            </div>
          </div>
        )}

        {link.status === "created" ? (
          <>
            <div className="space-y-3 rounded-2xl border border-[#bbf7d0] dark:border-emerald-500/25 bg-[#f0fdf4] dark:bg-emerald-500/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-text-ink dark:text-white flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" />
                  {link.kind === "invite"
                    ? t("One-time invitation link (set password)", "رابط الدعوة (اختيار باسورد جديد)")
                    : t("One-time quick sign-in link (Passwordless)", "رابط دخول سريع بدون باسورد (Passwordless)")}
                </p>
                <span className="text-[11px] font-semibold text-[#b45309]">
                  {t("Shown once — copy now", "يظهر مرة واحدة فقط — انسخه الآن")}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  readOnly
                  dir="ltr"
                  value={link.url}
                  onFocus={(e) => e.target.select()}
                  className="flex-1 h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3 text-xs font-mono text-text-ink dark:text-white focus:outline-none focus:border-[#2589f5]"
                />
                <button
                  type="button"
                  onClick={copyLink}
                  className="h-11 px-3.5 rounded-xl bg-[#2589f5] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-95 cursor-pointer shrink-0"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? t("Copied", "اتنسخ") : t("Copy", "نسخ")}
                </button>
              </div>

              {link.expiresAt && (
                <p className="text-[11px] font-semibold text-[#b45309]">
                  {t("Expires at:", "صلاحية الرابط حتى:")}{" "}
                  {new Date(link.expiresAt).toLocaleString(
                    language === "ar" ? "ar-EG" : "en-US",
                  )}
                </p>
              )}

              <ol className="list-decimal ps-5 space-y-1 text-xs leading-relaxed text-text-sub dark:text-slate-300">
                {link.kind === "invite" ? (
                  <>
                    <li>{t("Student opens the link and taps “Text me a code”.", "الطالب يفتح الرابط ويضغط «أرسل لي رمزًا».")}</li>
                    <li>{t("Receives a 6-digit code on their phone by SMS.", "يستلم كود من 6 أرقام في SMS على رقمه.")}</li>
                    <li>{t("Chooses their own password and joins the organization.", "يختار كلمة المرور الجديدة وينضم للمؤسسة.")}</li>
                  </>
                ) : (
                  <>
                    <li>{t("Student opens the link and taps “Sign me in” — enters immediately without a password.", "الطالب يفتح الرابط ويضغط «سجّل دخولي» — يدخل فورًا بدون باسورد.")}</li>
                    <li>{t("Link works once only. Afterwards they can sign in with phone + password after setting one via SMS.", "الرابط يعمل مرة واحدة فقط. وللدخول لاحقًا يقدر يعيّن باسورد برقم الموبايل عبر كود SMS.")}</li>
                  </>
                )}
              </ol>

              {link.kind === "passwordless" && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/70 dark:bg-black/20 px-3 py-2 text-[11px]">
                  <span className="text-text-sub">
                    {t("Password setting page:", "رابط تعيين/نسيان كلمة المرور:")}
                  </span>
                  <button
                    type="button"
                    onClick={copyResetUrl}
                    className="inline-flex items-center gap-1 font-semibold text-[#2589f5] hover:underline cursor-pointer"
                  >
                    {copiedReset ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedReset ? t("Copied", "اتنسخ") : t("Copy reset link", "نسخ رابط الباسورد")}
                  </button>
                </div>
              )}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-[#16a34a] text-white text-xs font-semibold hover:bg-[#15803d] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                {t("Send via WhatsApp", "إرسال عبر واتساب")}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </>
        ) : (
          <div className="space-y-3 rounded-2xl border border-[#fde68a] dark:border-amber-500/25 bg-[#fffbeb] dark:bg-amber-500/5 p-4 text-xs text-[#92400e] dark:text-amber-200">
            <p className="font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {membership
                ? t("The membership exists, but link creation was refused:", "العضوية موجودة، لكن الباك إند رفض إنشاء الرابط:")
                : t("Link creation was refused:", "الباك إند رفض إنشاء رابط الدعوة:")}
            </p>
            {link.reason && (
              <p dir="auto" className="rounded-lg bg-white/60 dark:bg-black/20 px-3 py-2">
                {link.reason}
              </p>
            )}
            <p className="leading-relaxed">
              {current.mode === "direct_member"
                ? t(
                    "A direct member receives the backend SMS invitation on their phone, or you can activate them / retry a sign-in link below.",
                    "العضو المُضاف مباشرة تصله دعوة SMS من الباك إند على رقمه، أو يمكنك تفعيله / إعادة توليد رابط الدخول بالأسفل.",
                  )
                : t(
                    "For a brand-new phone, leave them as an invite link. If they were already added via Direct add (membership exists), we can issue a passwordless sign-in link instead.",
                    "لو الرقم جديد يفضل رابط دعوة. ولو الطالب كان اتضاف قبل كده بإضافة مباشرة فله عضوية موجودة — نقدر نولّد له رابط دخول سريع بدلًا من دعوة invite.",
                  )}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {membership && membership.status === "invited" && (
                <button
                  type="button"
                  onClick={() => refreshLinkMutation.mutate(true)}
                  disabled={refreshLinkMutation.isPending}
                  className="h-9 px-3.5 rounded-xl bg-[#2589f5] text-white font-semibold hover:opacity-95 cursor-pointer disabled:opacity-50"
                >
                  {refreshLinkMutation.isPending
                    ? t("Working...", "جاري التنفيذ...")
                    : t("Activate & create sign-in link", "تفعيل كعضو نشط وإنشاء رابط دخول")}
                </button>
              )}
              <button
                type="button"
                onClick={() => refreshLinkMutation.mutate(false)}
                disabled={refreshLinkMutation.isPending}
                className="h-9 px-3.5 rounded-xl bg-white dark:bg-bg-secondary border border-[#f59e0b] text-[#92400e] dark:text-amber-200 font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t("Try again", "حاول مجددًا")}
              </button>
              {membership && (
                <button
                  type="button"
                  onClick={copyResetUrl}
                  className="h-9 px-3.5 rounded-xl bg-white dark:bg-bg-secondary border border-[#e2e8f0] dark:border-white/15 text-text-ink dark:text-white font-semibold cursor-pointer"
                >
                  {t("Copy password-reset link", "نسخ رابط تعيين الباسورد")}
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onAddAnother}
            className="h-10 px-5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink dark:text-white hover:bg-[#f8fafc] dark:hover:bg-white/5 cursor-pointer"
          >
            {t("Add another student", "إضافة طالب آخر")}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-6 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
          >
            {t("Done", "تم")}
          </button>
        </div>
      </div>
    </div>
  );
}
