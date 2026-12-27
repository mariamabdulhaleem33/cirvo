import type { QueryClient } from "@tanstack/react-query";
import { currentUserQuery } from "@/hooks/queries/useCurrentUser";
import { conversationsService, type MessagesQuery } from "@/services/messaging.service";
import { guestService, recordingsService } from "@/services/officeExtras.service";
import { liveOfficeService, workspacesService } from "@/services/workspaces.service";
import type { ApiChatMessage, ApiRoom, MediaToken, WorldToken } from "@/types/api";
import { parseMap, parseRoom } from "./world/protocol";
import type { OfficePlan } from "./world/WorldClient";

export interface ChatThread {
  key: string;
  list: (page?: MessagesQuery) => Promise<ApiChatMessage[]>;
  send: (body: string) => Promise<ApiChatMessage>;
}

export interface OfficeApi {
  worldTicket: () => Promise<WorldToken>;

  plan: (() => Promise<OfficePlan>) | null;
  mediaTicket: (roomId: string | null) => Promise<MediaToken>;
  raiseHand: (roomId: string, raised: boolean) => Promise<unknown>;

  roomChat: ((roomId: string) => Promise<ChatThread>) | null;
}

export interface HostApi {
  mute: (roomId: string, muted: boolean, identity?: string) => Promise<unknown>;
  allowSharing: (roomId: string, allowed: boolean, identity?: string) => Promise<unknown>;
  lowerHands: (roomId: string, identity?: string) => Promise<unknown>;
  startRecording: (roomId: string) => Promise<unknown>;

  stopRecording: (roomId: string) => Promise<number>;
}

export function conversationThread(orgId: string, conversationId: string): ChatThread {
  return {
    key: conversationId,
    list: async (page) =>
      (await conversationsService.messages(orgId, conversationId, page)).data,
    send: async (body) =>
      (await conversationsService.sendMessage(orgId, conversationId, body)).data,
  };
}

async function officePlan(client: QueryClient, orgId: string, workspaceId: string): Promise<OfficePlan> {
  const [{ data: office }, me] = await Promise.all([
    client.fetchQuery({
      queryKey: ["workspace", orgId, workspaceId],
      queryFn: () => workspacesService.get(orgId, workspaceId),
      staleTime: 60_000,
    }),
    client.fetchQuery(currentUserQuery),
  ]);
  const membership = me.memberships?.find(({ organization }) => organization?.id === orgId);
  if (!membership?.id) throw new Error("Not a member of this organization.");
  const { id, role } = membership;

  const mayEnter = ({ privacy, members }: ApiRoom) =>
    privacy !== "private" || role === "admin" || !members || members.some((member) => member.id === id);
  const map = parseMap(office.map);
  return {
    map,
    rooms: (office.rooms ?? []).flatMap((raw) => {
      const room = parseRoom(raw);
      return room ? [{ ...room, canEnter: mayEnter(raw) }] : [];
    }),
    self: {
      ...map.spawn,
      id: `m:${id}`,
      name: me.name,
      role,
      guest: false,
      avatar: me.avatar ?? null,
      dir: "down",
      status: "available",
    },
  };
}

export function memberOffice(client: QueryClient, orgId: string, workspaceId: string): OfficeApi {
  return {
    worldTicket: async () => (await liveOfficeService.worldToken(orgId, workspaceId)).data,
    plan: () => officePlan(client, orgId, workspaceId),
    mediaTicket: async (roomId) =>
      (await liveOfficeService.mediaToken(orgId, workspaceId, roomId)).data,
    raiseHand: (roomId, raised) =>
      liveOfficeService.raiseHand(orgId, workspaceId, roomId, raised),
    roomChat: async (roomId) => {
      const { data } = await conversationsService.roomConversation(orgId, workspaceId, roomId);
      return conversationThread(orgId, data.id);
    },
  };
}

export function hostControls(orgId: string, workspaceId: string): HostApi {
  return {
    mute: (roomId, muted, identity) =>
      liveOfficeService.mute(orgId, workspaceId, roomId, muted, identity),
    allowSharing: (roomId, allowed, identity) =>
      liveOfficeService.setScreenShare(orgId, workspaceId, roomId, allowed, identity),
    lowerHands: (roomId, identity) =>
      liveOfficeService.lowerHands(orgId, workspaceId, roomId, identity),
    startRecording: (roomId) => liveOfficeService.startRecording(orgId, workspaceId, roomId),
    stopRecording: async (roomId) => {
      const { data } = await recordingsService.list(orgId, {
        workspace_id: workspaceId,
        room_id: roomId,
        status: "recording",
      });
      await Promise.all(data.map((recording) => recordingsService.stop(orgId, recording.id)));
      return data.length;
    },
  };
}

export function guestOffice(workspaceId: string, first: WorldToken, chat: boolean): OfficeApi {
  let unused: WorldToken | null = first;
  return {
    worldTicket: async () => {
      const ticket = unused;
      unused = null;
      return ticket ?? (await guestService.worldToken(workspaceId)).data;
    },
    plan: null,
    mediaTicket: async (roomId) => (await guestService.mediaToken(workspaceId, roomId)).data,
    raiseHand: (roomId, raised) => guestService.raiseHand(workspaceId, roomId, raised),
    roomChat: chat
      ? async (roomId) => ({
          key: roomId,
          list: async (page) => (await guestService.roomMessages(roomId, page)).data,
          send: async (body) => (await guestService.sendRoomMessage(roomId, body)).data,
        })
      : null,
  };
}
