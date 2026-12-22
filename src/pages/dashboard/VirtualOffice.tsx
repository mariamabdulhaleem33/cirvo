import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import CurrentRoomBadge from "@/components/dashboard/virtual-office/CurrentRoomBadge";
import OfficeControlsBar from "@/components/dashboard/virtual-office/OfficeControlsBar";
import OfficeHeader from "@/components/dashboard/virtual-office/OfficeHeader";
import OnlinePanel from "@/components/dashboard/virtual-office/OnlinePanel";
import SpeakersOverlay from "@/components/dashboard/virtual-office/SpeakersOverlay";
import VirtualOfficeViewport from "@/components/dashboard/virtual-office/VirtualOfficeViewport";
import { MOCK_ONLINE_MEMBERS } from "@/constants/dashboard/virtualOfficeScene";
import { getRoleHomeRoute } from "@/lib/auth";
import type { UserRole } from "@/types/auth";
import type { OfficeOnlineMember } from "@/types/dashboard/virtualOffice";

interface VirtualOfficeProps {
  role: UserRole;
  workspaceName?: string;
  sceneBackgroundUrl?: string;
}

export default function VirtualOffice({
  role,
  workspaceName = "Masar HQ",
}: VirtualOfficeProps) {
  const navigate = useNavigate();

  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [currentRoom, setCurrentRoom] = useState("Lobby");
  const [viewResetKey, setViewResetKey] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);

  const [isMicOn, setIsMicOn] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  const canInvite = role === "admin";

  const nearbySpeakers = useMemo(
    () => MOCK_ONLINE_MEMBERS.filter((member) => member.room === currentRoom),
    [currentRoom],
  );

  const handleResetView = () => {
    setViewResetKey((prev) => prev + 1);
    setSelectedMemberId(null);
    setCurrentRoom("Lobby");
  };

  const handleSelectMember = (member: OfficeOnlineMember) => {
    setSelectedMemberId(member.id);
    setCurrentRoom(member.room);
    setHasMoved(true);
  };

  const handleInviteClick = () => {
    // اربطيها بـ Invite Modal الخاص بالـ Admin لما تجهز
  };

  const handleLeave = () => {
    navigate(getRoleHomeRoute(role), { replace: true });
  };

  return (
    <section className="space-y-4">
      <OfficeHeader
        workspaceName={workspaceName}
        canInvite={canInvite}
        onResetView={handleResetView}
        onInviteClick={handleInviteClick}
      />

      <div
        key={viewResetKey}
        className="relative min-h-145 rounded-3xl overflow-hidden border border-white/10 bg-[#1e1b4b]"
      >
        <VirtualOfficeViewport
          members={MOCK_ONLINE_MEMBERS}
          selectedMemberId={selectedMemberId}
          resetKey={viewResetKey}
          isMicOn={isMicOn}
          isCameraOn={isCameraOn}
          isHandRaised={isHandRaised}
          onSelectMember={handleSelectMember}
          onRoomChange={setCurrentRoom}
          onUserMove={() => setHasMoved(true)}
        />

        <div className="relative sm:absolute sm:top-4 sm:left-4 z-10 p-4 sm:p-0 pointer-events-none">
          <div className="pointer-events-auto">
            <OnlinePanel
              members={MOCK_ONLINE_MEMBERS}
              selectedMemberId={selectedMemberId}
              onSelectMember={handleSelectMember}
            />
          </div>
        </div>

        <div className="relative sm:absolute sm:top-4 sm:right-4 z-10 px-4 sm:px-0 pointer-events-none">
          <div className="pointer-events-auto">
            <CurrentRoomBadge roomName={currentRoom} />
          </div>
        </div>

        <div className="relative sm:absolute sm:bottom-4 sm:inset-x-4 z-10 p-4 sm:p-0 flex flex-col items-center gap-3 pointer-events-none">
          <div className="pointer-events-auto">
            <SpeakersOverlay speakers={nearbySpeakers} />
          </div>
          <div className="pointer-events-auto">
            <OfficeControlsBar
              isMicOn={isMicOn}
              isCameraOn={isCameraOn}
              isHandRaised={isHandRaised}
              isScreenSharing={isScreenSharing}
              onToggleMic={() => setIsMicOn((v) => !v)}
              onToggleCamera={() => setIsCameraOn((v) => !v)}
              onToggleHand={() => setIsHandRaised((v) => !v)}
              onToggleScreenShare={() => setIsScreenSharing((v) => !v)}
              onLeave={handleLeave}
            />
          </div>
        </div>

        {!hasMoved && (
          <div className="hidden lg:block absolute bottom-4 right-4 z-10 pointer-events-none rounded-xl border border-white/10 bg-[#0b132b]/80 backdrop-blur-md px-3.5 py-2.5 text-[11px] text-white/75 max-w-56">
            Move with WASD or click the floor. Drag (or Space+Drag) to pan,
            scroll to zoom.
          </div>
        )}
      </div>
    </section>
  );
}
