import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import NewRoomModal from "@/components/dashboard/admin/rooms/NewRoomModal";
import RoomAccessRulesModal from "@/components/dashboard/admin/rooms/RoomAccessRulesModal";
import RoomCard from "@/components/dashboard/admin/rooms/RoomCard";
import { useWorkspacesQuery } from "@/hooks/queries/useOrgQueries";
import { roomsService } from "@/services/workspaces.service";
import { getSavedOrgId } from "@/lib/auth";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import type { ApiRoom } from "@/types/api";
import type {
  RoomAccessRules,
  RoomPrivacy,
  WorkspaceRoom,
} from "@/types/dashboard/admin/rooms";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";
import { ListPageSkeleton } from "@/components/dashboard/skeletons";

export default function AdminRoomsPage() {
  const { t } = useSettings();
  const queryClient = useQueryClient();
  const workspacesQuery = useWorkspacesQuery();
  const workspace = workspacesQuery.data?.data?.[0] ?? null;
  const workspaceId = workspace?.id ?? null;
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
      theme: (["blue", "purple", "coral", "cyan", "amber", "mint"] as const)[idx % 6],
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

  const selectedRoom = rooms.find((r) => r.id === rulesRoomId) ?? null;

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["workspaces"] });

  const createMutation = useMutation({
    mutationFn: ({ name, privacy }: { name: string; privacy: RoomPrivacy }) =>
      roomsService.create(getSavedOrgId()!, workspaceId!, {
        name,
        privacy: privacy === "private_invite" ? "private" : "public",
        guests_allowed: privacy === "guests_allowed" || privacy === "public",
      }),
    onSuccess: () => {
      toast.success(t("Room created", "تم إنشاء الغرفة"));
      invalidate();
    },
    onError: () => toast.error(t("Couldn't create the room.", "تعذّر إنشاء الغرفة.")),
  });

  const rulesMutation = useMutation({
    mutationFn: ({ roomId, rules }: { roomId: string; rules: RoomAccessRules }) =>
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
    onError: () => toast.error(t("Couldn't save the rules.", "تعذّر حفظ الصلاحيات.")),
  });

  const handleCreateRoom = ({
    name,
    privacy,
  }: {
    name: string;
    privacy: RoomPrivacy;
  }) => {
    if (!workspaceId) return;
    createMutation.mutate({ name, privacy });
  };

  const handleSaveRules = (roomId: string, rules: RoomAccessRules) => {
    if (!workspaceId) return;
    rulesMutation.mutate({ roomId, rules });
  };

  if (workspacesQuery.isLoading) {
    return <ListPageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("Rooms", "الغرف")}          </h1>
          <p className="text-sm text-text-sub">
            {t("Masar HQ workspace · room access is enforced by the server", "مساحة عمل Masar HQ · صلاحية دخول الغرف مفروضة من السيرفر")}
          </p>
        </div>
        <div className="w-full sm:w-auto sm:min-w-44">
          <Btn
            type="main"
            label={t("New room", "غرفة جديدة")}
            ico={<Plus className="w-4 h-4" />}
            onClick={() => setNewRoomOpen(true)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {rooms.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            onGoToRoom={(r) => console.info("Enter room:", r.id)}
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
