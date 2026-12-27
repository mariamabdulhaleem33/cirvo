import { useSettings } from "@/context/useSettings";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import Btn from "@/components/ui/Btn";
import type { ApiErrorShape } from "@/services/apiClient";
import { useAccept, useOpenOrganization, useSignIn } from "./logic";
import type { LinkProps } from "./logic";
import { Loading, Problem, Refusal } from "./ui";

export function PrivateLink({ token, link }: LinkProps) {
  const { t } = useSettings();
  const signIn = useSignIn();
  const openOrganization = useOpenOrganization();
  const me = useCurrentUserQuery();
  const accept = useAccept(token);

  if (me.isPending) return <Loading />;
  if (!me.data) {
    return (
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-text-ink">
          {t("This link is for members. Sign in to open it.", "هذا الرابط للأعضاء. سجّل الدخول لتفتحه.")}
        </p>
        <Btn type="main" label={t("Sign in", "تسجيل الدخول")} onClick={signIn} />
      </div>
    );
  }

  const refused = (accept.error as Partial<ApiErrorShape> | null)?.status === 404;
  if (refused || !me.data.memberships.some(({ organization }) => organization?.id === link.organization.id)) {
    return (
      <Problem>
        {t(
          `This link is for members of ${link.organization.name}, and ${me.data.name} is not one of them.`,
          `هذا الرابط لأعضاء ${link.organization.name}، و${me.data.name} ليس منهم.`,
        )}
      </Problem>
    );
  }
  return (
    <div className="space-y-5">
      <Refusal error={accept.error} />
      <Btn
        type="main"
        label={
          link.room ? t(`Go to “${link.room.name}”`, `الذهاب إلى «${link.room.name}»`) : t("Open the office", "فتح المكتب")
        }
        isLoading={accept.isPending}
        onClick={() => accept.mutate({}, { onSuccess: () => openOrganization(link, true) })}
      />
    </div>
  );
}
