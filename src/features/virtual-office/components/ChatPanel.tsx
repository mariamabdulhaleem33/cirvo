import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSettings } from "@/context/useSettings";
import { apiErrorMessage } from "@/lib/apiError";
import { useConversationsQuery } from "@/hooks/queries/useOrgQueries";
import type { ApiChatMessage } from "@/types/api";
import { conversationThread, type ChatThread } from "../api";
import { toast } from "../lib/toast";
import { plainId, useOffice, useWorld } from "./office-context";
import { Action, Portrait } from "./parts";

const PAGE = 50;

function merge(known: ApiChatMessage[], more: ApiChatMessage[]): ApiChatMessage[] {
  const byId = new Map([...known, ...more].map((message) => [String(message.id), message]));
  return [...byId.values()].sort((a, b) => Number(a.id) - Number(b.id));
}

interface ThreadProps {
  thread: ChatThread;

  ownId: string;
  title: string;
}

function Thread({ thread, ownId, title }: ThreadProps) {
  const { t, language } = useSettings();
  const client = useQueryClient();
  const [draft, setDraft] = useState("");
  const [reachedStart, setReachedStart] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const key = ["office-chat", thread.key];
  const known = () => client.getQueryData<ApiChatMessage[]>(key) ?? [];

  const query = useQuery({
    queryKey: key,
    queryFn: async () => {
      const newest = known().at(-1)?.id;
      const fresh = await thread.list(newest === undefined ? undefined : { after: newest });
      return merge(known(), fresh);
    },
    refetchInterval: 4000,
  });
  const messages = query.data ?? [];

  const older = useMutation({
    mutationFn: (before: string | number) => thread.list({ before }),
    onSuccess: (page) => {
      if (page.length < PAGE) setReachedStart(true);
      const list = listRef.current;
      const fromBottom = list ? list.scrollHeight - list.scrollTop : 0;
      client.setQueryData(key, merge(known(), page));

      requestAnimationFrame(() => list?.scrollTo({ top: list.scrollHeight - fromBottom }));
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t("Couldn't load earlier messages.", "تعذّر تحميل الرسائل الأقدم."))),
  });

  const send = useMutation({
    mutationFn: thread.send,
    onSuccess: (message) => {
      client.setQueryData(key, merge(known(), [message]));
      void client.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: (error, body) => {
      setDraft((current) => current || body);
      toast.error(apiErrorMessage(error, t("Couldn't send the message.", "تعذّر إرسال الرسالة.")));
    },
  });

  const newest = messages.at(-1)?.id;
  useEffect(() => {
    const list = listRef.current;
    list?.scrollTo({ top: list.scrollHeight });
  }, [newest]);

  const submit = () => {
    const body = draft.trim();
    if (!body || send.isPending) return;
    setDraft("");
    send.mutate(body);
  };

  const time = (value: string | undefined) =>
    value
      ? new Date(value).toLocaleTimeString(language === "ar" ? "ar-EG" : "en-US", { hour: "2-digit", minute: "2-digit" })
      : "";

  return (
    <>
      <div ref={listRef} role="log" aria-label={title} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {!reachedStart && messages.length >= PAGE && (
          <div className="text-center">
            <Action disabled={older.isPending} onClick={() => older.mutate(messages[0].id)}>
              {t("Earlier messages", "رسائل أقدم")}
            </Action>
          </div>
        )}
        {query.isError && messages.length === 0 && (
          <p className="text-sm text-text-sub">
            {apiErrorMessage(query.error, t("Couldn't load the messages.", "تعذّر تحميل الرسائل."))}
          </p>
        )}
        {query.isSuccess && messages.length === 0 && (
          <p className="text-sm text-text-sub">{t("No messages yet. Say hello!", "لا توجد رسائل بعد. ابدأ بالتحية!")}</p>
        )}
        {messages.map((message, index) => {
          const own = message.sender?.id === ownId;
          const first = messages[index - 1]?.sender?.id !== message.sender?.id;
          return own ? (
            <div key={message.id} className="flex flex-col items-end">
              <p dir="auto" className="max-w-[85%] rounded-2xl rounded-ee-md bg-[#4f3fe3] px-3.5 py-2 text-sm whitespace-pre-wrap wrap-break-word text-white">
                {message.body}
              </p>
              <span className="mt-0.5 text-[11px] text-text-sub tabular-nums">{time(message.created_at)}</span>
            </div>
          ) : (
            <div key={message.id} className="flex items-start gap-2">
              {first ? (
                <Portrait
                  id={`${message.sender?.role === "guest" ? "g" : "m"}:${message.sender?.id ?? ""}`}
                  avatar={message.sender?.avatar}
                  className="size-8"
                />
              ) : (
                <span className="w-8 shrink-0" />
              )}
              <div className="min-w-0">
                {first && (
                  <p className="mb-0.5 text-xs font-semibold text-text-ink">
                    <bdi>{message.sender?.name ?? t("Former member", "عضو سابق")}</bdi>
                    <span className="ms-2 font-normal text-text-sub tabular-nums">{time(message.created_at)}</span>
                  </p>
                )}
                <p dir="auto" className="w-fit max-w-full rounded-2xl rounded-ss-md bg-[#eef1f8] px-3.5 py-2 text-sm whitespace-pre-wrap wrap-break-word text-text-ink dark:bg-white/10">
                  {message.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex items-end gap-2 border-t border-[#e8ecf5] p-3 dark:border-white/10"
      >
        <textarea
          dir="auto"
          rows={1}
          value={draft}
          maxLength={2000}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {

            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            submit();
          }}
          aria-label={t("Write a message", "اكتب رسالة")}
          placeholder={t("Write a message", "اكتب رسالة")}
          className="field-sizing-content max-h-32 min-h-10 flex-1 resize-none rounded-xl border border-[#dce3ef] bg-white px-3 py-2 text-sm text-text-ink placeholder:text-text-sub outline-none focus-visible:border-[#4f3fe3] focus-visible:ring-2 focus-visible:ring-[#4f3fe3]/30 dark:border-white/15 dark:bg-white/5"
        />
        <Action
          type="submit"
          tone="solid"
          className="h-10"
          disabled={!draft.trim() || send.isPending}
          aria-label={t("Send", "إرسال")}
          icon={<Send className="size-4" />}
        />
      </form>
    </>
  );
}

const SELECT =
  "h-10 w-full rounded-xl border border-[#dce3ef] bg-white px-3 text-sm font-semibold text-text-ink outline-none focus-visible:border-[#4f3fe3] focus-visible:ring-2 focus-visible:ring-[#4f3fe3]/30 dark:border-white/15 dark:bg-[#151b36]";

function useRoomThread() {
  const { api, workspaceId } = useOffice();
  const { roomId } = useWorld();
  return useQuery({
    queryKey: ["office-room-thread", workspaceId, roomId],
    queryFn: () => api.roomChat!(roomId!),
    enabled: roomId !== null && api.roomChat !== null,
    staleTime: Infinity,
  });
}

function RoomName() {
  const { roomId, rooms } = useWorld();
  return rooms.find((room) => room.id === roomId)?.name ?? "";
}

function NoRoom() {
  const { t } = useSettings();
  return (
    <p className="p-5 text-sm text-text-sub">
      {t("Walk into a room to use its chat.", "ادخل غرفة لاستخدام الدردشة الخاصة بها.")}
    </p>
  );
}

export function GuestChatPanel() {
  const { t } = useSettings();
  const { selfId, roomId } = useWorld();
  const room = useRoomThread();
  if (roomId === null) return <NoRoom />;
  if (!room.data) {
    return (
      <p className="p-5 text-sm text-text-sub">
        {room.isError
          ? apiErrorMessage(room.error, t("This room's chat is not open to you.", "دردشة هذه الغرفة غير متاحة لك."))
          : t("Opening the chat…", "جارٍ فتح الدردشة…")}
      </p>
    );
  }
  return (
    <Thread
      key={room.data.key}
      thread={room.data}
      ownId={plainId(selfId)}
      title={t("Room chat", "دردشة الغرفة")}
    />
  );
}

interface MemberChatPanelProps {

  conversationId: string | null;
  onConversation: (id: string | null) => void;
}

export function MemberChatPanel({ conversationId, onConversation }: MemberChatPanelProps) {
  const { t } = useSettings();
  const { orgId } = useOffice();
  const { selfId, roomId } = useWorld();
  const room = useRoomThread();
  const conversations = (useConversationsQuery().data?.data ?? []).filter(
    (conversation) => conversation.kind !== "room",
  );
  const nameOf = (conversation: (typeof conversations)[number]) =>
    conversation.kind === "direct"
      ? (conversation.other?.name ?? conversation.name ?? "")
      : `# ${conversation.name ?? ""}`;

  const chosen = conversationId ? conversationThread(orgId!, conversationId) : room.data;
  const unread = (count: unknown) => (typeof count === "number" && count > 0 ? ` (${count})` : "");
  const channels = conversations.filter((conversation) => conversation.kind !== "direct");
  const direct = conversations.filter((conversation) => conversation.kind === "direct");

  return (
    <div className="flex h-full min-h-0 flex-col">
      <label className="block border-b border-[#e8ecf5] px-4 pb-3 dark:border-white/10">
        <span className="sr-only">{t("Conversation", "المحادثة")}</span>
        <select
          className={SELECT}
          value={conversationId ?? ""}
          onChange={(event) => onConversation(event.target.value || null)}
        >
          <option value="">
            {roomId === null ? t("Room chat (enter a room)", "دردشة الغرفة (ادخل غرفة)") : t("This room", "هذه الغرفة")}
          </option>
          {channels.length > 0 && (
            <optgroup label={t("Channels", "القنوات")}>
              {channels.map((conversation) => (
                <option key={conversation.id} value={conversation.id}>
                  {nameOf(conversation) + unread(conversation.unread_count)}
                </option>
              ))}
            </optgroup>
          )}
          {direct.length > 0 && (
            <optgroup label={t("Direct messages", "الرسائل المباشرة")}>
              {direct.map((conversation) => (
                <option key={conversation.id} value={conversation.id}>
                  {nameOf(conversation) + unread(conversation.unread_count)}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </label>
      {!conversationId && roomId === null ? (
        <NoRoom />
      ) : chosen ? (
        <Thread
          key={chosen.key}
          thread={chosen}
          ownId={plainId(selfId)}
          title={t("Messages", "الرسائل")}
        />
      ) : (
        <p className="p-5 text-sm text-text-sub">
          {room.isError ? (
            apiErrorMessage(room.error, t("This room's chat is not open to you.", "دردشة هذه الغرفة غير متاحة لك."))
          ) : (
            <>
              {t("Opening the chat…", "جارٍ فتح الدردشة…")} <RoomName />
            </>
          )}
        </p>
      )}
    </div>
  );
}
