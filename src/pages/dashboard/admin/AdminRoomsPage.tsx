import { useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, PencilRuler, Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import NewRoomModal from "@/components/dashboard/admin/rooms/NewRoomModal";
import RoomAccessRulesModal from "@/components/dashboard/admin/rooms/RoomAccessRulesModal";
import RoomCard from "@/components/dashboard/admin/rooms/RoomCard";
import { layoutOf, freeArea } from "@/features/virtual-office/editor/layout";
import { MAX_OFFICE_ROOMS } from "@/features/virtual-office/lib/rooms";
import {
  usePresenceQuery,
  useWorkspaceQuery,
  useWorkspacesQuery,
} from "@/hooks/queries/useOrgQueries";
import { apiErrorMessage } from "@/lib/apiError";
import { roomsService } from "@/services/workspaces.service";
import { getSavedOrgId } from "@/lib/auth";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import type { ApiWorkspace } from "@/types/api";
import type {
  RoomAccessRules,
  RoomMember,
  RoomPrivacy,
  WorkspaceRoom,
} from "@/types/dashboard/admin/rooms";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/useSettings";
import { ListPageSkeleton } from "@/components/dashboard/skeletons";

class NoSpaceError extends Error {}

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

  const workspace: ApiWorkspace | null =
    workspaceQuery.data?.data ??
    workspacesQuery.data?.data?.find((w) => w.id === paramWorkspaceId) ??
    null;
  const presence = usePresenceQuery().data?.data;

  const workspaceId =
    workspace?.id ?? paramWorkspaceId ?? navState?.workspaceId ?? null;
  const layoutPath = `/admin/workspaces/${workspaceId}/layout`;
  const workspaceTitle =
    workspace?.name || navState?.workspaceName || t("Workspace", "المكتب");

  const [newRoomOpen, setNewRoomOpen] = useState(false);
  const [rulesRoomId, setRulesRoomId] = useState<string | null>(null);

  const rooms = useMemo<WorkspaceRoom[]>(() => {
    const insideOf = (roomId: string) =>
      (presence ?? []).filter(({ place }) => place?.room?.id === roomId);
    return (workspace?.rooms ?? []).map((r, idx) => ({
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
      occupantsCount: insideOf(r.id).length,
      occupants: insideOf(r.id)
        .slice(0, 5)
        .map(({ membership }) => ({
          initials: initialsOf(membership.name),
          bg: avatarColorOf(membership.id),
        })),
      members: (r.members ?? []).flatMap(({ id, name }) =>
        id ? [{ id, name: name ?? "" }] : [],
      ),
      rules: {
        privateRoom: r.privacy === "private",
        allowGuests: r.guests_allowed ?? false,
        microphone: r.microphone_allowed ?? true,
        camera: r.camera_allowed ?? true,
        screenShare: r.screen_share_allowed ?? true,
        recordingAllowed: r.recording_allowed ?? false,
      },
    }));
  }, [workspace, presence]);

  const isRoomLimitReached = rooms.length >= MAX_OFFICE_ROOMS;
  const selectedRoom = rooms.find((r) => r.id === rulesRoomId) ?? null;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["workspace"] });
    queryClient.invalidateQueries({ queryKey: ["workspaces"] });
  };

  const createMutation = useMutation({
    mutationFn: ({ name, privacy }: { name: string; privacy: RoomPrivacy }) => {
      const { map, rooms: taken } = layoutOf(workspace!);
      const bounds = freeArea(map, taken);
      if (!bounds) return Promise.reject(new NoSpaceError());
      return roomsService.create(getSavedOrgId()!, workspaceId!, {
        name,
        privacy: privacy === "private_invite" ? "private" : "public",
        guests_allowed: privacy === "guests_allowed" || privacy === "public",
        bounds,
      });
    },
    onSuccess: ({ data: room }) => {
      const action = {
        label: t("Place it on the map", "ضعها على الخريطة"),
        onClick: () => navigate(layoutPath),
      };
      toast.success(t("Room created", "اتعملت الغرفة"), { action });
      setNewRoomOpen(false);
      invalidate();

      if (room.privacy === "private") setRulesRoomId(room.id);
    },
    onError: (err) => {
      if (err instanceof NoSpaceError) {
        toast.error(
          t(
            "There is no free space on the map for another room.",
            "لا يوجد مكان فارغ على الخريطة لغرفة أخرى.",
          ),
          {
            action: {
              label: t("Edit the map", "تعديل الخريطة"),
              onClick: () => navigate(layoutPath),
            },
          },
        );
        return;
      }
      toast.error(apiErrorMessage(err, t("Couldn't create the room.", "تعذّر إنشاء الغرفة.")));
    },
  });

  const rulesMutation = useMutation({
    mutationFn: ({
      roomId,
      rules,
      members,
    }: {
      roomId: string;
      rules: RoomAccessRules;
      members: RoomMember[];
    }) =>
      roomsService.update(getSavedOrgId()!, workspaceId!, roomId, {
        privacy: rules.privateRoom ? "private" : "public",
        guests_allowed: !rules.privateRoom && rules.allowGuests,
        ...(rules.privateRoom ? { member_ids: members.map(({ id }) => id) } : {}),
        microphone_allowed: rules.microphone,
        camera_allowed: rules.camera,
        screen_share_allowed: rules.screenShare,
        recording_allowed: rules.recordingAllowed,
      }),
    onSuccess: () => {
      toast.success(t("Rules saved", "اتحفظت الصلاحيات"));
      setRulesRoomId(null);
      invalidate();
    },
    onError: (err) =>
      toast.error(apiErrorMessage(err, t("Couldn't save the rules.", "تعذّر حفظ الصلاحيات."))),
  });

  const showRoomLimitAlert = () => {
    toast.warning(
      t(
        `Maximum is ${MAX_OFFICE_ROOMS} rooms per workspace.`,
        `أقصى عدد للغرف هو ${MAX_OFFICE_ROOMS} غرف، مينفعش تضيف غرفة سابعة.`,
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
    if (!workspace) {
      toast.error(t("Workspace is not ready yet.", "المكتب غير جاهز بعد."));
      return;
    }
    createMutation.mutate({ name, privacy });
  };

  const handleSaveRules = (roomId: string, rules: RoomAccessRules, members: RoomMember[]) => {
    if (!workspaceId) return;
    rulesMutation.mutate({ roomId, rules, members });
  };

  const handleGoToRoom = (room: WorkspaceRoom) => {
    navigate("/admin/virtual-office", { state: { workspaceId, roomId: room.id } });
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
              ico={<ArrowLeft className="w-3.5 h-3.5" />}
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
        <div className="grid w-full grid-cols-2 gap-2.5 sm:w-auto sm:min-w-80">
          <Btn
            type="secondary"
            LinkLabel={t("Edit the map", "تعديل الخريطة")}
            LinkTo={layoutPath}
            ico={<PencilRuler className="w-4 h-4" />}
          />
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
            onGoToRoom={handleGoToRoom}
            onOpenRules={(r) => setRulesRoomId(r.id)}
          />
        ))}
      </div>

      {newRoomOpen && (
        <NewRoomModal
          busy={createMutation.isPending}
          onClose={() => setNewRoomOpen(false)}
          onCreate={handleCreateRoom}
        />
      )}

      <RoomAccessRulesModal
        room={selectedRoom}
        busy={rulesMutation.isPending}
        onClose={() => setRulesRoomId(null)}
        onSave={handleSaveRules}
      />
    </section>
  );
}
