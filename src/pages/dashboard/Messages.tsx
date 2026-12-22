import { useEffect, useMemo, useState } from "react";
import MessageComposer from "@/components/dashboard/messages/MessageComposer";
import MessagesSidebar from "@/components/dashboard/messages/MessagesSidebar";
import MessageThread from "@/components/dashboard/messages/MessageThread";
import {
  DIRECT_THREADS,
  getAllowedChannels,
  INITIAL_MESSAGES,
} from "@/constants/dashboard/messagesData";
import type { UserRole } from "@/types/auth";
import type { ChatMessage, TrackKey } from "@/types/dashboard/messages";
import { useSettings } from "@/context/SettingsContext";

interface MessagesProps {
  role: UserRole;
  userTrack?: TrackKey;
}

export default function Messages({ role, userTrack }: MessagesProps) {
  const { t } = useSettings();

  const channels = useMemo(
    () => getAllowedChannels(role, userTrack),
    [role, userTrack],
  );

  const [activeThreadId, setActiveThreadId] = useState<string>(
    channels[0]?.id ?? "ch-general",
  );
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const stillAllowed =
      channels.some((c) => c.id === activeThreadId) ||
      DIRECT_THREADS.some((d) => d.id === activeThreadId);
    if (!stillAllowed && channels[0]) {
      setActiveThreadId(channels[0].id);
    }
  }, [channels, activeThreadId]);

  const activeTitle = useMemo(() => {
    const channel = channels.find((c) => c.id === activeThreadId);
    if (channel) return `# ${channel.name}`;
    const dm = DIRECT_THREADS.find((d) => d.id === activeThreadId);
    return dm ? dm.name : "# general";
  }, [channels, activeThreadId]);

  const threadMessages = useMemo(
    () => messages.filter((m) => m.threadId === activeThreadId),
    [messages, activeThreadId],
  );

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;

    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes(),
    ).padStart(2, "0")}`;

    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        threadId: activeThreadId,
        senderName: "You",
        senderInitials: "MA",
        avatarBg: "#2563eb",
        time,
        text: trimmed,
        isOwn: true,
      },
    ]);
    setDraft("");
  };

  return (
    <section className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
          Messages
        </h1>
        <p className="text-sm text-text-sub">{t("Channels and direct messages", "القنوات والرسائل المباشرة")}</p>
      </div>

      <div className="h-190 max-h-[calc(100vh-9.5rem)] rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary overflow-hidden flex flex-col md:flex-row">
        <MessagesSidebar
          channels={channels}
          directThreads={DIRECT_THREADS}
          activeThreadId={activeThreadId}
          onSelectThread={setActiveThreadId}
        />

        <div className="flex-1 min-h-0 min-w-0 flex flex-col">
          <MessageThread title={activeTitle} messages={threadMessages} />
          <MessageComposer
            value={draft}
            onChange={setDraft}
            onSend={handleSend}
          />
        </div>
      </div>
    </section>
  );
}
