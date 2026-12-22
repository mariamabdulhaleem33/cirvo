import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { RoomAccessRules, WorkspaceRoom } from "@/types/dashboard/admin/rooms";

interface RoomAccessRulesModalProps {
  room: WorkspaceRoom | null;
  onClose: () => void;
  onSave: (roomId: string, rules: RoomAccessRules) => void;
}

const RULE_ITEMS: { key: keyof RoomAccessRules; label: string }[] = [
  { key: "privateRoom", label: "Private room" },
  { key: "allowGuests", label: "Allow guests" },
  { key: "microphone", label: "Microphone" },
  { key: "camera", label: "Camera" },
  { key: "screenShare", label: "Screen share" },
  { key: "recordingAllowed", label: "Recording allowed" },
];

export default function RoomAccessRulesModal({
  room,
  onClose,
  onSave,
}: RoomAccessRulesModalProps) {
  const [draft, setDraft] = useState<RoomAccessRules | null>(room?.rules ?? null);

  useEffect(() => {
    setDraft(room ? { ...room.rules } : null);
  }, [room]);

  if (!room || !draft) return null;

  const toggleRule = (key: keyof RoomAccessRules) => {
    setDraft((prev) => (prev ? { ...prev, [key]: !prev[key] } : prev));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#e2e8f0] bg-white p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">{room.name}</h2>
            <p className="text-sm text-text-sub">
              Who can enter and what they can use.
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

        <div className="divide-y divide-[#eef2f7] border-y border-[#eef2f7]">
          {RULE_ITEMS.map((item) => {
            const enabled = draft[item.key];
            return (
              <div
                key={item.key}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <span className="text-sm font-medium text-text-ink">
                  {item.label}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => toggleRule(item.key)}
                  className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${
                    enabled ? "bg-[#2563eb]" : "bg-[#cbd5e1]"
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                      enabled ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-5 rounded-xl border border-[#dce3ef] bg-white text-sm font-medium text-text-ink hover:bg-[#f8fafc] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(room.id, draft);
              onClose();
            }}
            className="h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
          >
            Save rules
          </button>
        </div>
      </div>
    </div>
  );
}