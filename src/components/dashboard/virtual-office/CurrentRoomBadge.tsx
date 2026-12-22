interface CurrentRoomBadgeProps {
  roomName: string;
}

export default function CurrentRoomBadge({ roomName }: CurrentRoomBadgeProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0b132b]/80 backdrop-blur-md px-4 py-2.5 text-right shadow-xl">
      <p className="text-[11px] font-medium text-white/60 leading-tight">
        You are in
      </p>
      <p className="text-base font-bold text-white leading-snug">
        {roomName}
      </p>
    </div>
  );
}