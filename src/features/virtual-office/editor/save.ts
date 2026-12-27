import { roomsService, workspacesService } from "@/services/workspaces.service";
import type { OfficeMap } from "../types";
import { layoutOf, roomPayload, type Layout, type RoomDraft } from "./layout";

export class SaveError extends Error {
  readonly room: RoomDraft;
  constructor(room: RoomDraft, cause: unknown) {
    super("The room was not saved", { cause });
    this.room = room;
  }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export async function saveLayout(
  orgId: string,
  workspaceId: string,
  saved: Layout,
  draft: Layout,
  created: (draftId: string, id: string) => void,
): Promise<Layout> {
  const before = new Map(saved.rooms.map((room) => [room.id, room]));
  const kept = new Set(draft.rooms.map(({ id }) => id));
  for (const id of before.keys()) {
    if (kept.has(id)) continue;
    await roomsService.remove(orgId, workspaceId, id).catch((error: { status?: number }) => {

      if (error.status !== 404) throw error;
    });
  }

  const name = draft.name.trim();
  const { map } = draft;
  const rooms = draft.rooms.filter((room) => !same(room, before.get(room.id)));
  const saveMap = (next: OfficeMap) => workspacesService.update(orgId, workspaceId, { name, map: next });
  const mapChanged = !same([name, map], [saved.name, saved.map]);

  const shrinks = map.width < saved.map.width || map.height < saved.map.height;
  if (mapChanged && (!shrinks || rooms.length > 0)) {
    await saveMap({
      ...map,
      width: Math.max(map.width, saved.map.width),
      height: Math.max(map.height, saved.map.height),
    });
  }
  for (const room of rooms) {
    try {
      if (before.has(room.id)) await roomsService.update(orgId, workspaceId, room.id, roomPayload(room));
      else created(room.id, (await roomsService.create(orgId, workspaceId, roomPayload(room))).data.id);
    } catch (error) {
      throw new SaveError(room, error);
    }
  }
  if (mapChanged && shrinks) await saveMap(map);
  return layoutOf((await workspacesService.get(orgId, workspaceId)).data);
}
