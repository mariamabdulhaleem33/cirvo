import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSettings } from "@/context/useSettings";
import { apiErrorMessage } from "@/lib/apiError";
import { integrationsService } from "@/services/billing.service";
import { toast } from "../lib/toast";
import { useOffice } from "./office-context";
import OfficeDialog from "./OfficeDialog";
import { Action } from "./parts";

export default function CalendarDialog({ onClose }: { onClose: () => void }) {
  const { t, language } = useSettings();
  const client = useQueryClient();
  const orgId = useOffice().orgId!;
  const key = ["calendar", orgId];
  const query = useQuery({
    queryKey: key,
    queryFn: async () => (await integrationsService.getCalendar(orgId)).data,
  });

  const connect = useMutation({
    mutationFn: () => integrationsService.connectCalendar(orgId, window.location.pathname),
    onSuccess: ({ data }) => window.location.assign(data.authorization_url),
    onError: (error) =>
      toast.error(apiErrorMessage(error, t("Couldn't open Google.", "تعذّر فتح Google."))),
  });
  const disconnect = useMutation({
    mutationFn: () => integrationsService.disconnectCalendar(orgId),
    onSuccess: () => {
      toast.success(t("Google Calendar is disconnected.", "تم فصل تقويم Google."));
      return client.invalidateQueries({ queryKey: key });
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t("Couldn't disconnect.", "تعذّر الفصل."))),
  });

  const calendar = query.data;
  const linked = !!calendar?.state && calendar.state !== "disconnected";
  const working = connect.isPending || disconnect.isPending;
  const synced =
    calendar?.last_synced_at &&
    new Date(calendar.last_synced_at).toLocaleString(language === "ar" ? "ar-EG" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <OfficeDialog
      title={t("Google Calendar", "تقويم Google")}
      description={t(
        "Connect your own calendar and your sessions here appear in it.",
        "اربط تقويمك الشخصي لتظهر فيه جلساتك هنا.",
      )}
      onClose={onClose}
    >
      {query.isPending ? (
        <p role="status" className="text-text-sub">
          {t("Checking the connection…", "جارٍ التحقق من الربط…")}
        </p>
      ) : query.isError ? (
        <p role="alert" className="text-text-sub">
          {apiErrorMessage(query.error, t("Couldn't check the connection.", "تعذّر التحقق من الربط."))}
        </p>
      ) : (
        <div className="space-y-4">
          <div className="space-y-1 rounded-2xl bg-[#f1f5f9] p-4 dark:bg-white/5">
            <p className="font-bold text-text-ink">
              {!linked
                ? t("Not connected", "غير مربوط")
                : calendar.state === "connected"
                  ? t("Connected", "مربوط")
                  : t("Needs to be connected again", "يحتاج إلى إعادة الربط")}
            </p>
            {linked && calendar.account_email && (
              <p dir="ltr" className="text-text-sub rtl:text-end">
                {calendar.account_email}
              </p>
            )}
            {linked && synced && (
              <p className="text-text-sub">
                {t("Last updated", "آخر تحديث")}: <bdi>{synced}</bdi>
              </p>
            )}
            {linked && calendar.last_error && <p className="text-[#a11a1a] dark:text-[#fecaca]">{calendar.last_error}</p>}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            {linked && (
              <Action disabled={working} onClick={() => disconnect.mutate()}>
                {t("Disconnect", "فصل")}
              </Action>
            )}
            {calendar?.state !== "connected" && (
              <Action tone="solid" disabled={working} onClick={() => connect.mutate()}>
                {connect.isPending
                  ? t("Opening Google…", "جارٍ فتح Google…")
                  : linked
                    ? t("Connect again", "إعادة الربط")
                    : t("Connect", "ربط")}
              </Action>
            )}
          </div>
        </div>
      )}
    </OfficeDialog>
  );
}
