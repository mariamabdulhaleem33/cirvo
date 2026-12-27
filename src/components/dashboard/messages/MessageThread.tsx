import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ChatMessage } from "@/types/dashboard/messages";
import { useSettings } from "@/context/useSettings";

interface MessageThreadProps {
  title: string;
  messages: ChatMessage[];

  onBack?: () => void;
}

export default function MessageThread({ title, messages, onBack }: MessageThreadProps) {
  const { t, language } = useSettings();
  const listRef = useRef<HTMLDivElement | null>(null);
  const BackIcon = language === "ar" ? ArrowRight : ArrowLeft;

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    el.scrollTo({
      top: el.scrollHeight,
      behavior: messages.length > 1 ? "smooth" : "auto",
    });
  }, [messages.length, title]);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-2 border-b border-[#e8ecf5] dark:border-white/10 px-3 py-3 sm:px-5 sm:py-3.5">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label={t("Back to conversations", "الرجوع إلى المحادثات")}
            title={t("Back to conversations", "الرجوع إلى المحادثات")}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-text-ink hover:bg-[#f1f5f9] dark:hover:bg-white/5 md:hidden"
          >
            <BackIcon className="h-5 w-5" />
          </button>
        )}
        <h2 className="min-w-0 truncate text-sm font-bold text-text-ink">
          {title || t("Select a conversation", "اختر محادثة")}
        </h2>
      </div>

      <div
        ref={listRef}
        className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3 sm:p-5"
      >
        {messages.length === 0 ? (
          <div className="flex h-full min-h-32 items-center justify-center text-center">
            <p className="text-xs text-text-sub">
              {title
                ? t("No messages in this thread yet.", "لا توجد رسائل في هذه المحادثة بعد.")
                : t("Choose a conversation to view its messages.", "اختر محادثة لعرض رسائلها.")}
            </p>
          </div>
        ) : (
          messages.map((msg) =>
            msg.isOwn ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl bg-[#2589f5] px-4 py-2.5 text-sm break-words text-white sm:max-w-md">
                  {msg.text}
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex items-start gap-2.5 sm:gap-3">
                <span
                  style={{ backgroundColor: msg.avatarBg }}
                  className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                >
                  {msg.senderInitials}
                </span>
                <div className="min-w-0 max-w-[85%] space-y-1 sm:max-w-lg">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-text-sub tabular-nums">{msg.time}</span>
                    <span className="font-semibold text-text-ink">{msg.senderName}</span>
                  </div>
                  <div className="rounded-2xl bg-[#f1f5f9] dark:bg-white/5 px-4 py-2.5 text-sm break-words text-text-ink">
                    {msg.text}
                  </div>
                </div>
              </div>
            ),
          )
        )}
      </div>
    </div>
  );
}
