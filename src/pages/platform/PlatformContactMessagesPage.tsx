import { useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Inbox,
  LoaderCircle,
  Mail,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import ContactMessageDetailsModal from "@/components/platform/ContactMessageDetailsModal";
import { CardListSkeleton } from "@/components/dashboard/skeletons";
import { useSettings } from "@/context/useSettings";
import {
  usePlatformContactMessagesQuery,
  useSetContactMessageHandledMutation,
} from "@/hooks/queries/usePlatformQueries";
import { apiErrorMessage } from "@/lib/apiError";
import type {
  PlatformContactMessage,
  PlatformContactMessageStatus,
} from "@/services/platform.service";

type MessageFilter = "all" | PlatformContactMessageStatus;

function formatDateTime(iso: string | undefined, language: string): string {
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

export default function PlatformContactMessagesPage() {
  const { t, language, isRtl } = useSettings();
  const [filter, setFilter] = useState<MessageFilter>("all");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<PlatformContactMessage | null>(null);

  const queryParams = useMemo(
    () => ({ ...(filter === "all" ? {} : { status: filter }), page }),
    [filter, page],
  );
  const messagesQuery = usePlatformContactMessagesQuery(queryParams);
  const handledMutation = useSetContactMessageHandledMutation();

  const messages = useMemo(() => messagesQuery.data?.data ?? [], [messagesQuery.data]);
  const filteredMessages = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    if (!term) return messages;
    return messages.filter((message) =>
      [message.name, message.organization, message.email, message.phone, message.message]
        .filter(Boolean)
        .some((value) => String(value).toLocaleLowerCase().includes(term)),
    );
  }, [messages, search]);

  const meta = messagesQuery.data?.meta;
  const currentPage = meta?.current_page ?? page;
  const lastPage = Math.max(1, meta?.last_page ?? 1);
  const viewTotal = meta?.total ?? messages.length;
  const openCount = meta?.open ?? messages.filter((message) => !message.handled_at).length;
  const BackIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  const selectFilter = (next: MessageFilter) => {
    setFilter(next);
    setPage(1);
    setSelectedMessage(null);
  };

  const isUpdating = (messageId: string) =>
    handledMutation.isPending && handledMutation.variables?.messageId === messageId;

  const toggleHandled = async (message: PlatformContactMessage) => {
    const handled = !message.handled_at;
    try {
      const response = await handledMutation.mutateAsync({ messageId: message.id, handled });
      setSelectedMessage((current) =>
        current?.id === message.id ? response.data : current,
      );
      toast.success(
        handled
          ? t("Message marked as handled", "تم تحديد الرسالة كتمت معالجتها")
          : t("Message reopened", "تمت إعادة فتح الرسالة"),
      );
    } catch (error) {
      toast.error(
        apiErrorMessage(error, t("Couldn't update the message.", "تعذّر تحديث الرسالة.")),
      );
    }
  };

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-text-ink dark:text-white sm:text-[28px]">
              {t("Contact inbox", "صندوق التواصل")}
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              {openCount} {t("open", "مفتوحة")}
            </span>
          </div>
          <p className="max-w-2xl text-sm text-text-sub">
            {t(
              "Messages sent from Help → Contact the platform are stored here for platform admins.",
              "الرسائل المرسلة من المساعدة ← تواصل مع المنصة تظهر هنا لأدمن المنصة.",
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void messagesQuery.refetch()}
          disabled={messagesQuery.isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-4 text-xs font-semibold text-text-ink dark:text-white hover:bg-[#f8fafc] dark:hover:bg-white/5 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${messagesQuery.isFetching ? "animate-spin" : ""}`} />
          {t("Refresh", "تحديث")}
        </button>
      </div>

      <div className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-3 rounded-xl bg-[#f1f5f9] dark:bg-white/5 p-1 sm:inline-flex sm:w-auto">
            {(["all", "open", "handled"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => selectFilter(item)}
                className={`h-9 rounded-lg px-3 text-xs font-semibold transition-colors sm:px-4 ${
                  filter === item
                    ? "bg-white dark:bg-white/10 text-[#4f46e5] dark:text-[#a5b4fc] shadow-sm"
                    : "text-text-sub hover:text-text-ink dark:hover:text-white"
                }`}
              >
                {item === "all"
                  ? t("All", "الكل")
                  : item === "open"
                    ? t("Open", "مفتوحة")
                    : t("Handled", "تمت معالجتها")}
              </button>
            ))}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
            <p className="shrink-0 text-[11px] text-text-sub">
              {viewTotal} {t("messages in this view", "رسالة في هذا العرض")}
            </p>
            <label className="relative block w-full sm:w-72">
              <span className="sr-only">{t("Search loaded messages", "بحث في الرسائل المحمّلة")}</span>
              <Search className="pointer-events-none absolute inset-s-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-sub" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("Search this page…", "ابحث في هذه الصفحة…")}
                className="h-10 w-full rounded-xl border border-[#dce3ef] dark:border-white/15 bg-[#f8fafc] dark:bg-white/5 ps-9 pe-3 text-xs text-text-ink dark:text-white placeholder:text-text-sub focus:border-[#4f46e5] focus:outline-none"
              />
            </label>
          </div>
        </div>
      </div>

      {messagesQuery.isError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 p-4">
          <div className="flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{apiErrorMessage(messagesQuery.error, t("Couldn't load contact messages.", "تعذّر تحميل رسائل التواصل."))}</span>
          </div>
          <button
            type="button"
            onClick={() => void messagesQuery.refetch()}
            className="text-xs font-semibold text-red-700 dark:text-red-300 hover:underline"
          >
            {t("Retry", "إعادة المحاولة")}
          </button>
        </div>
      )}

      {messagesQuery.isLoading ? (
        <CardListSkeleton count={4} />
      ) : messagesQuery.isError ? null : filteredMessages.length === 0 ? (
        <div className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-10 text-center">
          <Inbox className="mx-auto mb-3 h-9 w-9 text-text-sub" />
          <h2 className="text-sm font-bold text-text-ink dark:text-white">
            {messages.length > 0
              ? t("No matching messages", "لا توجد رسائل مطابقة")
              : t("No messages here", "لا توجد رسائل هنا")}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-text-sub">
            {messages.length > 0
              ? t("Try another search on this page.", "جرّب بحثًا آخر في هذه الصفحة.")
              : filter === "open"
                ? t("There are no open contact messages.", "لا توجد رسائل تواصل مفتوحة.")
                : filter === "handled"
                  ? t("No contact messages have been handled yet.", "لم تتم معالجة أي رسائل تواصل بعد.")
                  : t("New website contact messages will appear here automatically.", "رسائل التواصل الجديدة من الموقع ستظهر هنا تلقائيًا.")}
          </p>
        </div>
      ) : (
        <div className="grid min-w-0 gap-3">
          {filteredMessages.map((message) => {
            const handled = Boolean(message.handled_at);
            const updating = isUpdating(message.id);
            return (
              <article
                key={message.id}
                className="min-w-0 rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-4 sm:p-5"
              >
                <div className="flex min-w-0 flex-col gap-4">
                  <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <h2 className="break-words text-sm font-bold text-text-ink dark:text-white">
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
                      <p className="flex items-center gap-1.5 break-words text-xs text-text-sub">
                        <Building2 className="h-3.5 w-3.5 shrink-0" />
                        {message.organization || "—"}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-text-sub">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDateTime(message.created_at, language)}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-2 text-[11px]">
                    <a href={`mailto:${message.email}`} className="inline-flex min-w-0 items-center gap-1.5 font-medium text-[#2563eb] dark:text-[#8b9aff] hover:underline">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span dir="ltr" className="break-all">{message.email}</span>
                    </a>
                    {message.phone && (
                      <a href={`tel:${message.phone}`} className="inline-flex items-center gap-1.5 font-medium text-[#2563eb] dark:text-[#8b9aff] hover:underline">
                        <Phone className="h-3.5 w-3.5" />
                        <span dir="ltr">{message.phone}</span>
                      </a>
                    )}
                    {message.team_size && (
                      <span className="inline-flex items-center gap-1.5 text-text-sub">
                        <Users className="h-3.5 w-3.5" />
                        {message.team_size} {t("team size", "حجم الفريق")}
                      </span>
                    )}
                  </div>

                  <p dir="auto" className="line-clamp-3 whitespace-pre-wrap break-words text-sm leading-6 text-text-ink dark:text-slate-200">
                    {message.message}
                  </p>

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#f1f5f9] dark:border-white/5 pt-3">
                    <button
                      type="button"
                      onClick={() => setSelectedMessage(message)}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-[#dce3ef] dark:border-white/15 px-3 text-xs font-semibold text-text-ink dark:text-white hover:bg-[#f8fafc] dark:hover:bg-white/5"
                    >
                      <Eye className="h-4 w-4" />
                      {t("View message", "عرض الرسالة")}
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleHandled(message)}
                      disabled={updating}
                      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-white disabled:opacity-50 ${
                        handled ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"
                      }`}
                    >
                      {updating ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      ) : handled ? (
                        <RotateCcw className="h-4 w-4" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      {handled ? t("Reopen", "إعادة فتح") : t("Mark handled", "تمت المعالجة")}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!messagesQuery.isLoading && !messagesQuery.isError && lastPage > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary px-4 py-3">
          <p className="text-xs text-text-sub">
            {t("Page", "صفحة")} {currentPage} {t("of", "من")} {lastPage}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1 || messagesQuery.isFetching}
              onClick={() => setPage(Math.max(1, currentPage - 1))}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#dce3ef] dark:border-white/15 px-3 text-xs font-medium text-text-ink dark:text-white disabled:opacity-40"
            >
              <BackIcon className="h-4 w-4" /> {t("Previous", "السابق")}
            </button>
            <button
              type="button"
              disabled={currentPage >= lastPage || messagesQuery.isFetching}
              onClick={() => setPage(Math.min(lastPage, currentPage + 1))}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#dce3ef] dark:border-white/15 px-3 text-xs font-medium text-text-ink dark:text-white disabled:opacity-40"
            >
              {t("Next", "التالي")} <NextIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {selectedMessage && (
        <ContactMessageDetailsModal
          message={selectedMessage}
          isUpdating={isUpdating(selectedMessage.id)}
          onClose={() => setSelectedMessage(null)}
          onToggleHandled={(message) => void toggleHandled(message)}
        />
      )}
    </section>
  );
}
