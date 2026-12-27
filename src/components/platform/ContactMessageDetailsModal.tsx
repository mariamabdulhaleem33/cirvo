import { useEffect } from "react";
import {
  Building2,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Mail,
  Phone,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import { useSettings } from "@/context/useSettings";
import type { PlatformContactMessage } from "@/services/platform.service";

interface ContactMessageDetailsModalProps {
  message: PlatformContactMessage;
  isUpdating?: boolean;
  onClose: () => void;
  onToggleHandled: (message: PlatformContactMessage) => void;
}

function formatDateTime(iso: string | null | undefined, language: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(language === "ar" ? "ar-EG" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ContactMessageDetailsModal({
  message,
  isUpdating = false,
  onClose,
  onToggleHandled,
}: ContactMessageDetailsModalProps) {
  const { t, language } = useSettings();
  const handled = Boolean(message.handled_at);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isUpdating) onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isUpdating, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isUpdating) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-message-title"
        className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#e8ecf5] dark:border-white/10 p-5 sm:p-6">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="contact-message-title" className="truncate text-lg font-bold text-text-ink dark:text-white">
                {message.name}
              </h2>
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                  handled
                    ? "border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300"
                }`}
              >
                {handled ? t("Handled", "تمت المعالجة") : t("Open", "مفتوحة")}
              </span>
            </div>
            <p className="text-xs text-text-sub">
              {t("Received", "وصلت")} {formatDateTime(message.created_at, language)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            aria-label={t("Close message", "إغلاق الرسالة")}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-text-sub hover:bg-[#f1f5f9] dark:hover:bg-white/5 hover:text-text-ink disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[#f8fafc] dark:bg-white/5 p-3">
              <p className="mb-1 flex items-center gap-1.5 text-[11px] text-text-sub">
                <Building2 className="h-3.5 w-3.5" /> {t("Organization", "المؤسسة")}
              </p>
              <p className="break-words text-sm font-medium text-text-ink dark:text-white">
                {message.organization || "—"}
              </p>
            </div>
            <div className="rounded-xl bg-[#f8fafc] dark:bg-white/5 p-3">
              <p className="mb-1 flex items-center gap-1.5 text-[11px] text-text-sub">
                <Users className="h-3.5 w-3.5" /> {t("Team size", "حجم الفريق")}
              </p>
              <p className="text-sm font-medium text-text-ink dark:text-white">
                {message.team_size || "—"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={`mailto:${message.email}`}
              className="inline-flex max-w-full items-center gap-2 rounded-xl border border-[#dce3ef] dark:border-white/15 px-3 py-2 text-xs font-medium text-[#2563eb] dark:text-[#8b9aff] hover:bg-[#f8fafc] dark:hover:bg-white/5"
            >
              <Mail className="h-4 w-4 shrink-0" />
              <span dir="ltr" className="truncate">{message.email}</span>
            </a>
            {message.phone && (
              <a
                href={`tel:${message.phone}`}
                className="inline-flex items-center gap-2 rounded-xl border border-[#dce3ef] dark:border-white/15 px-3 py-2 text-xs font-medium text-[#2563eb] dark:text-[#8b9aff] hover:bg-[#f8fafc] dark:hover:bg-white/5"
              >
                <Phone className="h-4 w-4" />
                <span dir="ltr">{message.phone}</span>
              </a>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-ink dark:text-white">
              {t("Message", "الرسالة")}
            </p>
            <p dir="auto" className="whitespace-pre-wrap break-words rounded-2xl bg-[#f8fafc] dark:bg-white/5 p-4 text-sm leading-7 text-text-ink dark:text-white">
              {message.message}
            </p>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-text-sub">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" />
              {t("Language:", "اللغة:")} {message.locale?.toUpperCase() || "—"}
            </span>
            {message.handled_at && (
              <span>
                {t("Handled at:", "تمت المعالجة:")} {formatDateTime(message.handled_at, language)}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#e8ecf5] dark:border-white/10 p-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            className="h-10 rounded-xl border border-[#dce3ef] dark:border-white/15 px-4 text-xs font-medium text-text-ink dark:text-white hover:bg-[#f8fafc] dark:hover:bg-white/5 disabled:opacity-50"
          >
            {t("Close", "إغلاق")}
          </button>
          <button
            type="button"
            onClick={() => onToggleHandled(message)}
            disabled={isUpdating}
            className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold text-white disabled:opacity-50 ${
              handled ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {isUpdating ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : handled ? (
              <RotateCcw className="h-4 w-4" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {handled ? t("Reopen message", "إعادة فتح الرسالة") : t("Mark as handled", "تحديد كتمت المعالجة")}
          </button>
        </div>
      </div>
    </div>
  );
}
