import "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import "@/assets/images/authLogo.png";
import Btn from "@/components/ui/Btn";
import "@/components/ui/input";
import "@/components/ui/label";
import { useSettings } from "@/context/useSettings";
import "@/hooks/queries/useCurrentUser";
import type { ApiErrorShape } from "@/services/apiClient";
import { guestService } from "@/services/officeExtras.service";
import { GuestLink } from "./accessLink/GuestLink";
import { InviteLink } from "./accessLink/InviteLink";
import { PrivateLink } from "./accessLink/PrivateLink";
import { SignInLink } from "./accessLink/SignInLink";
import { Loading, Sheet } from "./accessLink/ui";

const FORMS = {
  guest: GuestLink,
  invite: InviteLink,
  private: PrivateLink,
  passwordless: SignInLink,
};

export default function AccessLinkPage() {
  const { t, language } = useSettings();
  const { token = "" } = useParams();
  const link = useQuery({
    queryKey: ["link", token],
    queryFn: async () => (await guestService.getLink(token)).data,

    staleTime: Infinity,
    gcTime: 0,
  });

  if (link.isPending) {
    return (
      <Sheet title={t("Opening your link", "جارٍ فتح الرابط")}>
        <Loading />
      </Sheet>
    );
  }
  if (link.isError) {
    const { status = 0 } = link.error as Partial<ApiErrorShape>;
    const temporary = status === 0 || status === 429 || status >= 500;
    return temporary ? (
      <Sheet
        title={t("Couldn't open the link", "تعذّر فتح الرابط")}
        note={
          status === 429
            ? t("Too many tries. Wait a minute, then try again.", "محاولات كثيرة. انتظر دقيقة ثم حاول مرة أخرى.")
            : t("Check your connection, then try again.", "تحقق من اتصالك ثم حاول مرة أخرى.")
        }
      >
        <Btn type="main" label={t("Try again", "حاول مرة أخرى")} isLoading={link.isFetching} onClick={() => void link.refetch()} />
      </Sheet>
    ) : (
      <Sheet
        title={t("This link does not work", "هذا الرابط لا يعمل")}
        note={t(
          "It may have expired, been used already or been cancelled. Ask whoever sent it for a new one.",
          "ربما انتهت صلاحيته أو استُخدم من قبل أو أُلغي. اطلب رابطًا جديدًا ممن أرسله إليك.",
        )}
      >
        <Btn type="secondary" LinkLabel={t("Go to sign in", "الذهاب إلى تسجيل الدخول")} LinkTo="/auth/signin" />
      </Sheet>
    );
  }

  const Form = FORMS[link.data.type];
  const until =
    link.data.expires_at &&
    new Date(link.data.expires_at).toLocaleString(language === "ar" ? "ar-EG" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  return (
    <Sheet
      title={link.data.organization.name}
      note={[link.data.label, until && t(`Valid until ${until}`, `صالح حتى ${until}`)].filter(Boolean).join(" · ")}
    >
      <Form token={token} link={link.data} />
    </Sheet>
  );
}
