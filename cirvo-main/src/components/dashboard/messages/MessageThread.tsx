import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/types/dashboard/messages";
import { useSettings } from "@/context/SettingsContext";

interface MessageThreadProps {
  title: string;
  messages: ChatMessage[];
}

export default function MessageThread({ title, messages }: MessageThreadProps) {
  const { t } = useSettings();

  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    el.scrollTo({
      top: el.scrollHeight,
      behavior: messages.length > 1 ? "smooth" : "auto",
    });
  }, [messages.length, title]);

  return (
    <div className="flex-1 min-h-0 flex flex-col h-full">
      <div className="px-5 py-3.5 border-b border-[#e8ecf5] dark:border-white/10 shrink-0">
        <h2 className="text-sm font-bold text-text-ink">{title}</h2>
      </div>

      <div
        ref={listRef}
        className="flex-1 min-h-0 p-5 space-y-4 overflow-y-auto"
      >
        {messages.length === 0 ? (
          <p className="text-xs text-text-sub">{t("No messages in this thread yet.", "لا توجد رسائل في هذه المحادثة بعد.")}</p>
        ) : (
          messages.map((msg) =>
            msg.isOwn ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-md rounded-2xl bg-[#2589f5] px-4 py-2.5 text-sm text-white">
                  {msg.text}
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex items-start gap-3">
                <span
                  style={{ backgroundColor: msg.avatarBg }}
                  className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                >
                  {msg.senderInitials}
                </span>
                <div className="space-y-1 max-w-lg">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-text-sub tabular-nums">{msg.time}</span>
                    <span className="font-semibold text-text-ink">
                      {msg.senderName}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-[#f1f5f9] dark:bg-white/5 px-4 py-2.5 text-sm text-text-ink">
                    {msg.text}
                  </div>
                </div>
              </div>
            )
          )
        )}
      </div>
    </div>
  );
}