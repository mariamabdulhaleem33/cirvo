import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import NewRoomModal from "@/components/dashboard/admin/rooms/NewRoomModal";
import RoomAccessRulesModal from "@/components/dashboard/admin/rooms/RoomAccessRulesModal";
import RoomCard from "@/components/dashboard/admin/rooms/RoomCard";
import {
  useWorkspaceQuery,
  useWorkspacesQuery,
} from "@/hooks/queries/useOrgQueries";
import { roomsService } from "@/services/workspaces.service";
import { getSavedOrgId } from "@/lib/auth";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import type { ApiRoom, RoomBounds } from "@/types/api";
import type {
  RoomAccessRules,
  RoomPrivacy,
  WorkspaceRoom,
} from "@/types/dashboard/admin/rooms";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";
import { ListPageSkeleton } from "@/components/dashboard/skeletons";

const MAX_OFFICE_ROOMS = 6;

const FIXED_ROOM_KEYS = [
  "lobby",
  "studio-a",
  "studio-b",
  "focus",
  "lounge",
  "meeting",
] as const;

function computeRoomBounds(
  map: { width?: number; height?: number } | null | undefined,
  existingRooms: ApiRoom[],
): RoomBounds {
  const mapW = Math.max(2, Number(map?.width ?? 20));
  const mapH = Math.max(2, Number(map?.height ?? 16));

  const w = Math.max(1, Math.min(4, Math.floor(mapW / 2)));
  const h = Math.max(1, Math.min(4, Math.floor(mapH / 2)));

  const overlaps = (x: number, y: number) =>
    existingRooms.some((r) => {
      const b = r.bounds;
      if (!b) return false;
      return x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y;
    });

  for (let y = 0; y <= mapH - h; y++) {
    for (let x = 0; x <= mapW - w; x++) {
      if (!overlaps(x, y)) {
        return { x, y, w, h };
      }
    }
  }

  return {
    x: 0,
    y: 0,
    w: Math.max(1, Math.min(w, mapW)),
    h: Math.max(1, Math.min(h, mapH)),
  };
}

export default function AdminRoomsPage() {
  const { t } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const { workspaceId: paramWorkspaceId } = useParams<{
    workspaceId: string;
  }>();
  const queryClient = useQueryClient();

  const navState =
    (location.state as {
      workspaceId?: string;
      workspaceName?: string;
    } | null) ?? null;

  const workspaceQuery = useWorkspaceQuery(paramWorkspaceId);
  const workspacesQuery = useWorkspacesQuery();

  const workspace =
    (
      workspaceQuery.data as
        | {
            data?: {
              id: string;
              name?: string;
              map?: { width?: number; height?: number };
              rooms?: ApiRoom[];
            };
          }
        | undefined
    )?.data ??
    workspacesQuery.data?.data?.find((w) => w.id === paramWorkspaceId) ??
    null;

  const workspaceId =
    workspace?.id ?? paramWorkspaceId ?? navState?.workspaceId ?? null;
  const workspaceTitle =
    workspace?.name || navState?.workspaceName || t("Workspace", "المكتب");

  const [newRoomOpen, setNewRoomOpen] = useState(false);
  const [rulesRoomId, setRulesRoomId] = useState<string | null>(null);

  const rooms = useMemo<WorkspaceRoom[]>(() => {
    const apiRooms = (workspace?.rooms ?? []) as (ApiRoom & {
      privacy?: string;
      guests_allowed?: boolean;
      microphone_allowed?: boolean;
      camera_allowed?: boolean;
      screen_share_allowed?: boolean;
      recording_allowed?: boolean;
      members?: { id?: string; name?: string }[];
    })[];
    return apiRooms.map((r, idx) => ({
      id: r.id,
      name: r.name,
      privacy:
        r.privacy === "private"
          ? "private_invite"
          : r.guests_allowed
            ? "guests_allowed"
            : (r.privacy as WorkspaceRoom["privacy"]) ?? "public",
      theme: (["blue", "purple", "coral", "cyan", "amber", "mint"] as const)[
        idx % 6
      ],
      occupantsCount: r.members?.length ?? 0,
      occupants: (r.members ?? []).slice(0, 5).map((m) => ({
        initials: initialsOf(m.name ?? "؟"),
        bg: avatarColorOf(m.id ?? m.name ?? ""),
      })),
      rules: {
        privateRoom: r.privacy === "private",
        allowGuests: r.guests_allowed ?? false,
        microphone: r.microphone_allowed ?? true,
        camera: r.camera_allowed ?? true,
        screenShare: r.screen_share_allowed ?? true,
        recordingAllowed: r.recording_allowed ?? false,
      },
    }));
  }, [workspace]);

  const isRoomLimitReached = rooms.length >= MAX_OFFICE_ROOMS;
  const selectedRoom = rooms.find((r) => r.id === rulesRoomId) ?? null;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["workspace"] });
    queryClient.invalidateQueries({ queryKey: ["workspaces"] });
  };

  const createMutation = useMutation({
    mutationFn: ({ name, privacy }: { name: string; privacy: RoomPrivacy }) => {
      const bounds = computeRoomBounds(workspace?.map, workspace?.rooms ?? []);
      return roomsService.create(getSavedOrgId()!, workspaceId!, {
        name,
        privacy: privacy === "private_invite" ? "private" : "public",
        guests_allowed: privacy === "guests_allowed" || privacy === "public",
        bounds,
      });
    },
    onSuccess: () => {
      toast.success(t("Room created", "تم إنشاء الغرفة"));
      setNewRoomOpen(false);
      invalidate();
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? t("Couldn't create the room.", "تعذّر إنشاء الغرفة.");
      toast.error(msg);
    },
  });

  const rulesMutation = useMutation({
    mutationFn: ({
      roomId,
      rules,
    }: {
      roomId: string;
      rules: RoomAccessRules;
    }) =>
      roomsService.update(getSavedOrgId()!, workspaceId!, roomId, {
        privacy: rules.privateRoom ? "private" : "public",
        guests_allowed: rules.allowGuests,
        microphone_allowed: rules.microphone,
        camera_allowed: rules.camera,
        screen_share_allowed: rules.screenShare,
        recording_allowed: rules.recordingAllowed,
      }),
    onSuccess: () => {
      toast.success(t("Rules saved", "تم حفظ الصلاحيات"));
      invalidate();
    },
    onError: () =>
      toast.error(t("Couldn't save the rules.", "تعذّر حفظ الصلاحيات.")),
  });

  const showRoomLimitAlert = () => {
    toast.warning(
      t(
        `Maximum is ${MAX_OFFICE_ROOMS} rooms per workspace.`,
        `أقصى عدد للغرف هو ${MAX_OFFICE_ROOMS} غرف؛ لا يمكن إضافة غرفة سابعة.`,
      ),
    );
  };

  const handleCreateRoom = ({
    name,
    privacy,
  }: {
    name: string;
    privacy: RoomPrivacy;
  }) => {
    if (isRoomLimitReached) {
      showRoomLimitAlert();
      return;
    }
    if (!workspaceId) {
      toast.error(t("Workspace is not ready yet.", "المكتب غير جاهز بعد."));
      return;
    }
    createMutation.mutate({ name, privacy });
  };

  const handleSaveRules = (roomId: string, rules: RoomAccessRules) => {
    if (!workspaceId) return;
    rulesMutation.mutate({ roomId, rules });
  };

  const handleGoToRoom = (room: WorkspaceRoom, index: number) => {
    const roomKey = FIXED_ROOM_KEYS[index % FIXED_ROOM_KEYS.length];
    navigate("/admin/virtual-office", {
      state: {
        workspaceId,
        roomId: room.id,
        roomKey,
        roomName: room.name,
        directJoin: false,
      },
    });
  };

  if (workspaceQuery.isLoading || workspacesQuery.isLoading) {
    return <ListPageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Btn
              type="secondary"
              width="w-auto"
              className="h-8 px-3 text-xs"
              LinkLabel={t("Workspaces", "المكاتب")}
              ico={<ArrowRight className="w-3.5 h-3.5 ltr:rotate-180" />}
              onClick={() => navigate("/admin/workspaces")}
            />
            <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
              {t("Rooms", "الغرف")}
            </h1>
            <span className="rounded-full bg-[#f1f5f9] dark:bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-text-sub tabular-nums">
              {rooms.length} / {MAX_OFFICE_ROOMS}
            </span>
          </div>
          <p className="text-sm text-text-sub">
            {t(
              `${workspaceTitle} workspace · room access is enforced by the server`,
              `مساحة عمل ${workspaceTitle} · صلاحية دخول الغرف مفروضة من السيرفر`,
            )}
          </p>
        </div>
        <div className="w-full sm:w-auto sm:min-w-44">
          <Btn
            type="main"
            label={t("New room", "غرفة جديدة")}
            ico={<Plus className="w-4 h-4" />}
            onClick={() => {
              if (isRoomLimitReached) {
                showRoomLimitAlert();
                return;
              }
              setNewRoomOpen(true);
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {rooms.map((room, idx) => (
          <RoomCard
            key={room.id}
            room={room}
            roomNumber={idx + 1}
            onGoToRoom={(r) => handleGoToRoom(r, idx)}
            onOpenRules={(r) => setRulesRoomId(r.id)}
          />
        ))}
      </div>

      <NewRoomModal
        open={newRoomOpen}
        onClose={() => setNewRoomOpen(false)}
        onCreate={handleCreateRoom}
      />

      <RoomAccessRulesModal
        room={selectedRoom}
        onClose={() => setRulesRoomId(null)}
        onSave={handleSaveRules}
      />
    </section>
  );
}