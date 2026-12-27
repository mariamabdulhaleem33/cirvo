import { useState } from "react";
import { X } from "lucide-react";
import MemberPicker from "@/features/virtual-office/editor/MemberPicker";
import type { RoomAccessRules, RoomMember, WorkspaceRoom } from "@/types/dashboard/admin/rooms";
import { useSettings } from "@/context/useSettings";
import { RULE_ITEMS } from "@/i18n/roomsStrings";

interface RoomAccessRulesModalProps {
  room: WorkspaceRoom | null;

  busy: boolean;
  onClose: () => void;
  onSave: (roomId: string, rules: RoomAccessRules, members: RoomMember[]) => void;
}

export default function RoomAccessRulesModal({
  room,
  busy,
  onClose,
  onSave,
}: RoomAccessRulesModalProps) {
  const { t } = useSettings();

  const [draft, setDraft] = useState<RoomAccessRules | null>(room?.rules ?? null);
  const [members, setMembers] = useState<RoomMember[]>(room?.members ?? []);

  const [prevRoomId, setPrevRoomId] = useState(room?.id);
  if (room?.id !== prevRoomId) {
    setPrevRoomId(room?.id);
    setDraft(room ? { ...room.rules } : null);
    setMembers(room?.members ?? []);
  }

  if (!room || !draft) return null;

  const toggleRule = (key: keyof RoomAccessRules) => {
    setDraft((prev) => (prev ? { ...prev, [key]: !prev[key] } : prev));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">{room.name}</h2>
            <p className="text-sm text-text-sub">
              {t(
                "Who can enter and what they can use.",
                "من يمكنه الدخول وما الذي يمكنه استخدامه.",
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close modal", "إغلاق النافذة")}
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:bg-white/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-[#eef2f7] dark:divide-white/5 border-y border-[#eef2f7]">
          {RULE_ITEMS.filter(

            (item) => !(item.key === "allowGuests" && draft.privateRoom),
          ).map((item) => {
            const enabled = draft[item.key];
            return (
              <div
                key={item.key}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <span className="text-sm font-medium text-text-ink">
                  {t(item.en, item.ar)}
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
                    className={`block h-5 w-5 rounded-full bg-white dark:bg-bg-secondary shadow-xs transition-transform ${
                      enabled
                        ? "translate-x-5 rtl:-translate-x-5"
                        : "translate-x-0.5 rtl:-translate-x-0.5"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        {draft.privateRoom && (
          <MemberPicker selected={members} onChange={setMembers} />
        )}

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
          >
            {t("Cancel", "إلغاء")}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onSave(room.id, draft, members)}
            className="h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer disabled:cursor-wait disabled:opacity-60"
          >
            {t("Save rules", "حفظ القواعد")}
          </button>
        </div>
      </div>
    </div>
  );
}
