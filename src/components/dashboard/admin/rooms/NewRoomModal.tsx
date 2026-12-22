import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import type { RoomPrivacy } from "@/types/dashboard/admin/rooms";

interface NewRoomModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: { name: string; privacy: RoomPrivacy }) => void;
}

export default function NewRoomModal({
  open,
  onClose,
  onCreate,
}: NewRoomModalProps) {
  const [name, setName] = useState("Studio B");
  const [privacy, setPrivacy] = useState<RoomPrivacy>("public");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({ name: name.trim(), privacy });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#e2e8f0] bg-white p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">New room</h2>
            <p className="text-sm text-text-sub">
              Draw it on the map after creating.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink">
              Room name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#1e293b]/70 bg-white px-3.5 text-sm font-medium text-text-ink focus:outline-none focus:border-[#2589f5]"
            />
          </div>

          <div className="relative">
            <select
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value as RoomPrivacy)}
              aria-label="Privacy"
              className="w-full h-11 appearance-none rounded-xl border border-[#dce3ef] bg-white px-3.5 pr-9 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
            >
              <option value="public">Public</option>
              <option value="members_only">Members only</option>
              <option value="private_invite">Private, invite only</option>
              <option value="guests_allowed">Guests allowed</option>
            </select>
            <ChevronDown className="w-4 h-4 text-text-sub pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-[#dce3ef] bg-white text-sm font-medium text-text-ink hover:bg-[#f8fafc] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
            >
              Create room
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}