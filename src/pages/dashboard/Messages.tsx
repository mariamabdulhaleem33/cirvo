import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import MessageComposer from "@/components/dashboard/messages/MessageComposer";
import MessagesSidebar from "@/components/dashboard/messages/MessagesSidebar";
import MessageThread from "@/components/dashboard/messages/MessageThread";
import type { UserRole } from "@/types/auth";
import type {
  ChatChannel,
  ChatMessage,
  DirectMessageThread,
  TrackKey,
} from "@/types/dashboard/messages";
import { useSettings } from "@/context/useSettings";
import {
  useConversationMessagesQuery,
  useConversationsQuery,
} from "@/hooks/queries/useOrgQueries";
import { useCurrentUserQuery } from "@/hooks/queries/useCurrentUser";
import { conversationsService } from "@/services/messaging.service";
import { getSavedOrgId } from "@/lib/auth";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import { MessagesSkeleton } from "@/components/dashboard/skeletons";

interface MessagesProps {
  role: UserRole;
  userTrack?: TrackKey;
}

export default function Messages(_props: MessagesProps) {
  const { t, language } = useSettings();
  const queryClient = useQueryClient();
  const meQuery = useCurrentUserQuery();
  const myMembershipId = meQuery.data?.activeMembership?.id ?? "";

  const conversationsQuery = useConversationsQuery();

  const { channels, directThreads } = useMemo(() => {
    const list = conversationsQuery.data?.data ?? [];
    const channels: ChatChannel[] = [];
    const directThreads: DirectMessageThread[] = [];
    for (const c of list) {
      if (c.kind === "direct") {
        const other = (c.other ?? null) as { name?: string; role?: string } | null;
        const name = other?.name ?? (c as { name?: string }).name ?? "—";
        directThreads.push({
          id: c.id,
          name,
          initials: initialsOf(name),
          avatarBg: avatarColorOf(c.id),
          roleLabel: other?.role ?? "",
        });
      } else {
        channels.push({
          id: c.id,
          name: (c as { name?: string }).name ?? "general",
          kind:
            c.kind === "general"
              ? "general"
              : c.kind === "mentors"
                ? "mentors"
                : "track",
          allowedRoles: ["admin", "mentor", "student"],
        });
      }
    }
    return { channels, directThreads };
  }, [conversationsQuery.data]);

  const routedConversationId = (
    useLocation().state as { conversationId?: string } | null
  )?.conversationId;
  const [selectedThreadId, setSelectedThreadId] = useState<string>(
    routedConversationId ?? "",
  );

  const [mobileChatOpen, setMobileChatOpen] = useState(Boolean(routedConversationId));
  const [draft, setDraft] = useState("");

  const handleSelectThread = (id: string) => {
    setSelectedThreadId(id);
    setMobileChatOpen(true);
  };

  const activeThreadId =
    selectedThreadId || channels[0]?.id || directThreads[0]?.id || "";

  const messagesQuery = useConversationMessagesQuery(activeThreadId || null);

  const threadMessages = useMemo<ChatMessage[]>(() => {
    const list = messagesQuery.data?.data ?? [];
    return list.map((m) => {
      const sender = (m.sender ?? null) as {
        id?: string;
        name?: string;
        avatar?: { color?: string } | null;
      } | null;
      const senderName = sender?.name ?? "—";
      const created = m.created_at ? new Date(m.created_at) : null;
      return {
        id: String(m.id),
        threadId: activeThreadId,
        senderName,
        senderInitials: initialsOf(senderName),
        avatarBg: avatarColorOf(String(m.id), sender?.avatar?.color),
        time: created
          ? created.toLocaleTimeString(language === "ar" ? "ar-EG" : "en-US", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "",
        text: m.body,
        isOwn: !!sender?.id && sender.id === myMembershipId,
      };
    });
  }, [messagesQuery.data, activeThreadId, myMembershipId, language]);

  const activeTitle = useMemo(() => {
    const channel = channels.find((c) => c.id === activeThreadId);
    if (channel) return `# ${channel.name}`;
    const dm = directThreads.find((d) => d.id === activeThreadId);
    return dm?.name ?? "";
  }, [channels, directThreads, activeThreadId]);

  const sendMutation = useMutation({
    mutationFn: (body: string) =>
      conversationsService.sendMessage(getSavedOrgId()!, activeThreadId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversation-messages"] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: () => toast.error(t("Couldn't send the message.", "تعذّر إرسال الرسالة.")),
  });

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed || !activeThreadId || sendMutation.isPending) return;
    sendMutation.mutate(trimmed);
    setDraft("");
  };

  if (conversationsQuery.isLoading) {
    return <MessagesSkeleton />;
  }

  return (
    <section className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
          Messages
        </h1>
        <p className="text-sm text-text-sub">{t("Channels and direct messages", "القنوات والرسائل المباشرة")}</p>
      </div>

      <div className="flex h-[calc(100dvh-10.5rem)] min-h-[28rem] max-h-190 flex-col overflow-hidden rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary md:flex-row">
        <MessagesSidebar
          channels={channels}
          directThreads={directThreads}
          activeThreadId={activeThreadId}
          onSelectThread={handleSelectThread}
          className={mobileChatOpen ? "hidden md:block" : "block"}
        />

        <div
          className={`${mobileChatOpen ? "flex" : "hidden"} min-h-0 min-w-0 flex-1 flex-col md:flex`}
        >
          <MessageThread
            title={activeTitle}
            messages={threadMessages}
            onBack={() => setMobileChatOpen(false)}
          />
          <MessageComposer
            value={draft}
            onChange={setDraft}
            onSend={handleSend}
            disabled={!activeThreadId}
          />
        </div>
      </div>
    </section>
  );
}
