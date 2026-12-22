import { useState } from "react";
import { Plus } from "lucide-react";
import NewRoomModal from "@/components/dashboard/admin/rooms/NewRoomModal";
import RoomAccessRulesModal from "@/components/dashboard/admin/rooms/RoomAccessRulesModal";
import RoomCard from "@/components/dashboard/admin/rooms/RoomCard";
import { INITIAL_WORKSPACE_ROOMS } from "@/constants/dashboard/admin/roomsData";
import type {
  RoomAccessRules,
  RoomPrivacy,
  WorkspaceRoom,
} from "@/types/dashboard/admin/rooms";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

export default function AdminRoomsPage() {
  const { t } = useSettings();
  const [rooms, setRooms] = useState<WorkspaceRoom[]>(INITIAL_WORKSPACE_ROOMS);
  const [newRoomOpen, setNewRoomOpen] = useState(false);
  const [rulesRoomId, setRulesRoomId] = useState<string | null>(null);

  const selectedRoom = rooms.find((r) => r.id === rulesRoomId) ?? null;

  const handleCreateRoom = ({
    name,
    privacy,
  }: {
    name: string;
    privacy: RoomPrivacy;
  }) => {
    const created: WorkspaceRoom = {
      id: `room-${Date.now()}`,
      name,
      privacy,
      theme: "purple",
      occupantsCount: 0,
      occupants: [],
      rules: {
        privateRoom: privacy === "private_invite",
        allowGuests: privacy === "guests_allowed" || privacy === "public",
        microphone: true,
        camera: true,
        screenShare: true,
        recordingAllowed: false,
      },
    };
    setRooms((prev) => [...prev, created]);
  };

  const handleSaveRules = (roomId: string, rules: RoomAccessRules) => {
    setRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, rules } : r)),
    );
  };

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
