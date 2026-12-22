import type { ChatChannel, DirectMessageThread } from "@/types/dashboard/messages";

interface MessagesSidebarProps {
  channels: ChatChannel[];
  directThreads: DirectMessageThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
}

export default function MessagesSidebar({
  channels,
  directThreads,
  activeThreadId,
  onSelectThread,
}: MessagesSidebarProps) {
  return (
    <aside className="w-full h-full md:w-64 shrink-0 border-b md:border-b-0 md:border-r border-[#e8ecf5] p-4 space-y-5 bg-[#fcfdff]">
      <div className="space-y-1.5">
        <p className="px-2.5 text-xs font-medium text-text-sub">Channels</p>
        <div className="space-y-1">
          {channels.map((channel) => {
            const active = activeThreadId === channel.id;
            return (
              <button
                key={channel.id}
                type="button"
                onClick={() => onSelectThread(channel.id)}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ${
                  active
                    ? "bg-[#e8edf9] text-text-ink font-semibold"
                    : "text-text-sub hover:bg-[#f1f5f9] hover:text-text-ink"
                }`}
              >
                {channel.name}#
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <p className="px-2.5 text-xs font-medium text-text-sub">
          Direct messages
        </p>
        <div className="space-y-1">
          {directThreads.map((dm) => {
            const active = activeThreadId === dm.id;
            return (
              <button
                key={dm.id}
                type="button"
                onClick={() => onSelectThread(dm.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-sm transition-colors cursor-pointer ${
                  active
                    ? "bg-[#e8edf9] text-text-ink font-semibold"
                    : "text-text-ink hover:bg-[#f1f5f9]"
                }`}
              >
                <span
                  style={{ backgroundColor: dm.avatarBg }}
                  className="w-7 h-7 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0"
                >
                  {dm.initials}
                </span>
                <span className="truncate">{dm.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}