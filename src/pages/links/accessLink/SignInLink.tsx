import { useSettings } from "@/context/useSettings";
import Btn from "@/components/ui/Btn";
import { useAccept, useOpenOrganization } from "./logic";
import type { LinkProps } from "./logic";
import { Refusal } from "./ui";

export function SignInLink({ token, link }: LinkProps) {
  const { t } = useSettings();
  const openOrganization = useOpenOrganization();
  const accept = useAccept(token);
  return (
    <div className="space-y-5">
      <p className="text-sm leading-relaxed text-text-ink">
        {t("This link signs you in without a password. It works once.", "هذا الرابط يسجّل دخولك بدون كلمة مرور. يعمل مرة واحدة.")}
      </p>
      <Refusal error={accept.error} />
      <Btn
        type="main"
        label={t("Sign me in", "سجّل دخولي")}
        isLoading={accept.isPending}
        onClick={() => accept.mutate({}, { onSuccess: () => openOrganization(link) })}
      />
    </div>
  );
}
