import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Link2 } from "lucide-react";
import { toast } from "sonner";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/useSettings";
import { getSavedOrgId } from "@/lib/auth";
import { copyTextToClipboard } from "@/lib/clipboard";import { buildWhatsAppShareUrl } from "@/services/studentOnboarding/onboarding";
import { createPasswordlessAccessLink } from "@/services/studentOnboarding/links";
import type { StudentLinkOutcome } from "@/services/studentOnboarding/types";

interface StudentInviteLinkActionProps {
  name: string;
  phone: string;
  membershipId: string;
}

export default function StudentInviteLinkAction({
  name,
  phone,
  membershipId,
}: StudentInviteLinkActionProps) {
  const { t } = useSettings();
  const queryClient = useQueryClient();
  const [outcome, setOutcome] = useState<StudentLinkOutcome | null>(null);
  const [copied, setCopied] = useState(false);

  const linkMutation = useMutation({
    mutationFn: () =>
      createPasswordlessAccessLink(
        getSavedOrgId() ?? "",
        membershipId,
        `Student sign-in — ${name}`,
      ),
    onSuccess: (next) => {
      setOutcome(next);
      if (next.status === "created") {
        queryClient.invalidateQueries({ queryKey: ["access-links"] });
      }
    },
  });

  const copy = async () => {
    if (outcome?.status !== "created") return;
    if (await copyTextToClipboard(outcome.url)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error(t("Couldn't copy the link.", "تعذّر نسخ الرابط."));
    }
  };

  if (!outcome) {
    return (
      <div className="space-y-1.5 rounded-xl border border-[#dbeafe] dark:border-white/10 bg-[#f8fbff] dark:bg-white/5 p-3">
        <Btn
          type="secondary"
          LinkLabel={t("Quick sign-in link (no password)", "رابط دخول سريع للطالب (بدون باسورد)")}
          ico={<Link2 className="w-4 h-4" />}
          isLoading={linkMutation.isPending}
          onClick={() => linkMutation.mutate()}
        />
        <p className="text-[11px] leading-relaxed text-text-sub text-center">
          {t(
            "One-time passwordless link by membership ID. Student can set a password later via SMS reset.",
            "رابط دخول مرة واحدة بدون باسورد مرتبط بالعضوية. الطالب يقدر يعيّن باسورد لاحقًا برسالة SMS.",
          )}
        </p>
      </div>
    );
  }

  if (outcome.status === "unavailable") {
    return (
      <div className="space-y-2 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
        <p className="font-semibold">
          {t("Couldn't create the sign-in link.", "تعذّر إنشاء رابط الدخول.")}
        </p>
        {outcome.reason && (
          <p dir="auto" className="opacity-90">{outcome.reason}</p>
        )}
        <button
          type="button"
          onClick={() => linkMutation.mutate()}
          disabled={linkMutation.isPending}
          className="text-xs font-semibold underline cursor-pointer disabled:opacity-50"
        >
          {linkMutation.isPending
            ? t("Trying...", "جاري المحاولة...")
            : t("Try again", "حاول مجددًا")}
        </button>
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppShareUrl(
    phone,
    t(
      `Hello ${name}, open this one-time link and tap "Sign me in" to enter your account: ${outcome.url}`,
      `أهلًا ${name}، افتح الرابط ده واضغط «سجّل دخولي» لدخول حسابك: ${outcome.url}`,
    ),
  );

  return (
    <div className="space-y-2 rounded-xl border border-[#dbeafe] dark:border-white/10 bg-[#f8fbff] dark:bg-white/5 p-3">
      <p className="text-[11px] font-semibold text-text-ink">
        {t("Copy now — shown once only:", "انسخه الآن — لا يظهر مجددًا:")}
      </p>
      <div className="flex items-center gap-1.5">
        <input
          readOnly
          dir="ltr"
          value={outcome.url}
          onFocus={(e) => e.target.select()}
          className="min-w-0 flex-1 h-9 rounded-lg border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-2 text-[11px] font-mono text-text-ink dark:text-white"
        />
        <button
          type="button"
          onClick={copy}
          aria-label={t("Copy link", "نسخ الرابط")}
          className="h-9 w-9 rounded-lg bg-[#2589f5] text-white flex items-center justify-center shrink-0 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
      <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#15803d] dark:text-emerald-400 hover:underline"
        >
          {t("Share via WhatsApp", "مشاركة عبر واتساب")}
        </a>
        <button
          type="button"
          onClick={() => linkMutation.mutate()}
          disabled={linkMutation.isPending}
          className="text-text-sub hover:text-text-ink underline cursor-pointer disabled:opacity-50"
        >
          {linkMutation.isPending ? t("Working...", "لحظة...") : t("New link", "رابط جديد")}
        </button>
      </div>
    </div>
  );
}
