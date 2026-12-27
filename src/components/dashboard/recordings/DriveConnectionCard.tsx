import { HardDrive } from "lucide-react";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/useSettings";
import type { ApiDrive } from "@/types/api";

interface DriveConnectionCardProps {
  drive: ApiDrive;

  problem?: string;
  onConnect: () => void;
  onRequestDisconnect: () => void;
}

const TONES = {
  connected: { badge: "bg-[#ecfdf5] text-[#047857]", dot: "bg-[#10b981]" },
  expired: { badge: "bg-[#fff7ed] text-[#c2410c]", dot: "bg-[#f97316]" },
  error: { badge: "bg-[#fef2f2] text-[#b91c1c]", dot: "bg-[#ef4444]" },
};

export default function DriveConnectionCard({
  drive,
  problem,
  onConnect,
  onRequestDisconnect,
}: DriveConnectionCardProps) {
  const { t } = useSettings();
  const { state } = drive;
  const linked = state !== "disconnected";

  const text = {
    connected: [t("Google Drive, connected", "Google Drive، متصل"), t("Connected", "متصل")],
    expired: [
      t("Google Drive access expired", "انتهت صلاحية الوصول إلى Google Drive"),
      t("Expired", "منتهي"),
    ],
    error: [t("Google Drive needs attention", "Google Drive يحتاج إلى انتباه"), t("Error", "خطأ")],
    disconnected: [t("Google Drive, not connected", "Google Drive، غير متصل"), ""],
  };
  const [title, label] = text[state];

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary px-5 py-4 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="h-11 w-11 rounded-2xl bg-[#eff6ff] text-[#2563eb] flex items-center justify-center shrink-0">
          <HardDrive className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-text-ink">{title}</p>
          <p className="text-xs text-text-sub wrap-anywhere">
            {linked ? (
              <>
                <bdi>{drive.account_email ?? t("Google account", "حساب Google")}</bdi>
                {" · "}
                {t("Folder", "المجلد")}: <bdi>{drive.folder_name ?? "—"}</bdi>
              </>
            ) : (
              t(
                "Connect the organization's Google account. Meetings cannot be recorded without it.",
                "اربط حساب Google الخاص بالمؤسسة. لا يمكن تسجيل الاجتماعات بدونه.",
              )
            )}
          </p>
          {linked && state !== "connected" && (
            <p className="mt-1 text-xs text-[#b91c1c] dark:text-[#f87171]">
              {problem ?? t("Reconnect to resume uploads.", "أعد الربط لاستئناف الرفع.")}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {linked ? (
          <>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${TONES[state].badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${TONES[state].dot}`} />
              {label}
            </span>
            <Btn
              type="secondary"
              width="w-auto"
              LinkLabel={
                state === "connected"
                  ? t("Change folder", "تغيير المجلد")
                  : t("Reconnect", "إعادة الربط")
              }
              onClick={onConnect}
            />
            <Btn
              type="secondary"
              width="w-auto"
              LinkLabel={t("Disconnect", "قطع الاتصال")}
              onClick={onRequestDisconnect}
            />
          </>
        ) : (
          <Btn
            type="main"
            width="w-auto"
            label={t("Connect Google Drive", "ربط Google Drive")}
            onClick={onConnect}
          />
        )}
      </div>
    </div>
  );
}
