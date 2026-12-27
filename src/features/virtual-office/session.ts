import type { OfficeApi } from "./api";
import { MeetingClient } from "./media/MeetingClient";
import { WorldClient } from "./world/WorldClient";

export class OfficeSession {
  readonly world: WorldClient;
  readonly meeting: MeetingClient;
  private unfollow: (() => void) | null = null;

  private declined: string | null = null;

  constructor(workspaceId: string, api: OfficeApi, destination: string | null) {
    this.world = new WorldClient(workspaceId, api.worldTicket, api.plan, destination);
    this.meeting = new MeetingClient(api.mediaTicket, () => this.world.earshot());
  }

  open(): void {
    this.unfollow = this.world.subscribe(this.follow);
    this.world.connect();
  }

  close(): void {
    this.unfollow?.();
    this.world.disconnect();
    this.meeting.leave();
  }

  private follow = (): void => {
    const { phase, roomId, arriving } = this.world.getSnapshot();
    if (phase === "ended") return this.meeting.leave();

    if ((phase !== "online" && phase !== "alone") || arriving) return;
    if (roomId !== this.declined) this.declined = null;

    if (phase === "alone" && roomId === null) {
      if (this.meeting.getSnapshot().phase !== "off") this.meeting.leave();
    } else if (this.declined === null) this.meeting.enter(roomId);
  };

  leaveRoom(): boolean {
    const { roomId } = this.world.getSnapshot();
    if (roomId !== null) {
      this.declined = roomId;
      this.meeting.leave();
    }
    return this.world.leaveRoom();
  }

  rejoinRoom(): void {
    this.declined = null;
    this.follow();
  }
}
