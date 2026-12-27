import type { ChatChannel, DirectMessageThread } from "@/types/dashboard/messages";
import { useSettings } from "@/context/useSettings";

interface MessagesSidebarProps {
  channels: ChatChannel[];
  directThreads: DirectMessageThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;

  className?: string;
}

export default function MessagesSidebar({
  channels,
  directThreads,
  activeThreadId,
  onSelectThread,
  className = "block",
}: MessagesSidebarProps) {
  const { t } = useSettings();
  const isEmpty = channels.length === 0 && directThreads.length === 0;

  return (
    <aside
      aria-label={t("Conversations", "المحادثات")}
      className={`${className} h-full min-h-0 w-full shrink-0 overflow-y-auto border-b md:border-b-0 md:border-e border-[#e8ecf5] dark:border-white/10 bg-[#fcfdff] dark:bg-bg-secondary p-4 md:w-64`}
    >
      {isEmpty ? (
        <div className="flex h-full min-h-48 items-center justify-center px-4 text-center">
          <p className="text-sm text-text-sub">
            {t("No conversations yet.", "لا توجد محادثات بعد.")}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {channels.length > 0 && (
            <div className="space-y-1.5">
              <p className="px-2.5 text-xs font-medium text-text-sub">
                {t("Channels", "القنوات")}
              </p>
              <div className="space-y-1">
                {channels.map((channel) => {
                  const active = activeThreadId === channel.id;
                  return (
                    <button
                      key={channel.id}
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => onSelectThread(channel.id)}
                      className={`w-full rounded-xl px-3 py-2 text-start text-sm transition-colors cursor-pointer ${
                        active
                          ? "bg-[#e8edf9] dark:bg-white/10 text-[#202226] dark:text-[#f2f3f8] font-semibold"
                          : "text-[#5e678a] dark:text-[#c0c7db] hover:bg-[#f1f5f9] dark:hover:bg-white/5 hover:text-[#202226] dark:hover:text-white"
                      }`}
                    >
                      <span className="block truncate"># {channel.name}</span>
                      <span className="block text-[10px] font-normal text-[#5e678a] dark:text-[#aab3cd]">
                        {channel.kind === "general"
                          ? t("Everyone", "للجميع")
                          : channel.kind === "mentors"
                            ? t("Mentors only", "للمنتورز فقط")
                            : t("Team", "فريق")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {directThreads.length > 0 && (
            <div className="space-y-2">
              <p className="px-2.5 text-xs font-medium text-text-sub">
                {t("Direct messages", "الرسائل المباشرة")}
              </p>
              <div className="space-y-1">
                {directThreads.map((dm) => {
                  const active = activeThreadId === dm.id;
                  return (
                    <button
                      key={dm.id}
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => onSelectThread(dm.id)}
                      className={`w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-start text-sm transition-colors cursor-pointer ${
                        active
                          ? "bg-[#e8edf9] dark:bg-white/10 text-[#202226] dark:text-[#f2f3f8] font-semibold"
                          : "text-[#202226] dark:text-[#f2f3f8] hover:bg-[#f1f5f9] dark:hover:bg-white/5"
                      }`}
                    >
                      <span
                        style={{ backgroundColor: dm.avatarBg }}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                      >
                        {dm.initials}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{dm.name}</span>
                        {dm.roleLabel && (
                          <span className="block truncate text-[10px] font-normal text-[#5e678a] dark:text-[#aab3cd]">
                            {dm.roleLabel}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
