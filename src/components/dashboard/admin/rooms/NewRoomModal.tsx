import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import type { RoomPrivacy } from "@/types/dashboard/admin/rooms";
import { useSettings } from "@/context/useSettings";

interface NewRoomModalProps {

  busy: boolean;
  onClose: () => void;
  onCreate: (payload: { name: string; privacy: RoomPrivacy }) => void;
}

export default function NewRoomModal({
  busy,
  onClose,
  onCreate,
}: NewRoomModalProps) {
  const { t } = useSettings();

  const [name, setName] = useState("Studio B");
  const [privacy, setPrivacy] = useState<RoomPrivacy>("public");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({ name: name.trim(), privacy });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink">{t("New room", "غرفة جديدة")}</h2>
            <p className="text-sm text-text-sub">{t("Draw it on the map after creating.", "ارسمها على الخريطة بعد الإنشاء.")}</p>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink">{t("Room name", "اسم الغرفة")}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#1e293b]/70 bg-white dark:bg-bg-secondary px-3.5 text-sm font-medium text-text-ink focus:outline-none focus:border-[#2589f5]"
            />
          </div>

          <div className="relative">
            <select
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value as RoomPrivacy)}
              aria-label={t("Privacy", "الخصوصية")}
              className="w-full h-11 appearance-none rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 pe-9 text-sm text-text-ink focus:outline-none focus:border-[#2589f5]"
            >
              <option value="public">{t("Public", "عام")}</option>
              <option value="members_only">{t("Members only", "الأعضاء فقط")}</option>
              <option value="private_invite">{t("Private, invite only", "خاص، بدعوة فقط")}</option>
              <option value="guests_allowed">{t("Guests allowed", "الضيوف مسموح")}</option>
            </select>
            <ChevronDown className="w-4 h-4 text-text-sub pointer-events-none absolute end-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
            >{t("Cancel", "إلغاء")}</button>
            <button
              type="submit"
              disabled={busy}
              className="h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer disabled:cursor-wait disabled:opacity-60"
            >{t("Create room", "إنشاء غرفة")}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
