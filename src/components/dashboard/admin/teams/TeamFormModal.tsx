import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { useMembersQuery } from "@/hooks/queries/useOrgQueries";
import type { ApiMembership, ApiTeam } from "@/types/api";

interface TeamFormModalProps {
  /** When provided the modal edits this team; otherwise it creates one. */
  team?: ApiTeam | null;
  onClose: () => void;
  onSubmit: (payload: { name: string; memberIds: string[] }) => void;
  isSubmitting?: boolean;
}

export default function TeamFormModal({
  team,
  onClose,
  onSubmit,
  isSubmitting,
}: TeamFormModalProps) {
  const { t } = useSettings();
  const membersQuery = useMembersQuery();
  const isEdit = !!team;

  // The parent mounts this component only while open, so initial
  // state is derived from the edited team once per mount.
  const [name, setName] = useState(team?.name ?? "");
  const [selected, setSelected] = useState<string[]>(() =>
    ((team?.members ?? []) as ApiMembership[]).map((m) => m.id),
  );

  const members = useMemo(
    () =>
      (membersQuery.data?.data ?? []).filter(
        (m) => m.status === "active" || m.status === "invited",
      ),
    [membersQuery.data],
  );

  const toggle = (id: string) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), memberIds: selected });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
      <div className="w-full max-w-xl rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-text-ink dark:text-white">
              {isEdit ? t("Edit team", "تعديل الفريق") : t("New team", "فريق جديد")}
            </h2>
            <p className="text-sm text-text-sub">
              {isEdit
                ? t(
                    "Rename the team or change its members.",
                    "غيّر اسم الفريق أو أعضاءه.",
                  )
                : t(
                    "Create a team and pick its members (optional).",
                    "أنشئ فريقًا وحدد أعضاءه (اختياري).",
                  )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close modal", "إغلاق النافذة")}
            className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:hover:bg-white/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink dark:text-white">
              {t("Team name", "اسم الفريق")}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              autoFocus
              className="w-full h-11 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary px-3.5 text-sm font-medium text-text-ink dark:text-white focus:outline-none focus:border-[#2589f5]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-text-ink dark:text-white">
              {t("Members", "الأعضاء")}
            </label>
            <div className="max-h-48 overflow-y-auto rounded-xl border border-[#dce3ef] dark:border-white/15 divide-y divide-[#eef2f7] dark:divide-white/5">
              {membersQuery.isLoading ? (
                <p className="px-3.5 py-3 text-xs text-text-sub">
                  {t("Loading members…", "جارٍ تحميل الأعضاء…")}
                </p>
              ) : members.length === 0 ? (
                <p className="px-3.5 py-3 text-xs text-text-sub">
                  {t("No members yet.", "لا يوجد أعضاء بعد.")}
                </p>
              ) : (
                members.map((m) => (
                  <label
                    key={m.id}
                    className="flex items-center gap-3 px-3.5 py-2.5 cursor-pointer hover:bg-[#f8fafc] dark:hover:bg-white/5"
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(m.id)}
                      onChange={() => toggle(m.id)}
                      className="w-4 h-4 accent-[#2589f5] cursor-pointer"
                    />
                    <span className="text-sm text-text-ink dark:text-white">
                      {m.user?.name ?? "—"}
                    </span>
                    <span className="text-[11px] text-text-sub ms-auto">
                      {m.role === "mentor"
                        ? t("Mentor", "منتور")
                        : m.role === "student"
                          ? t("Student", "طالب")
                          : t("Admin", "مسؤول")}
                    </span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-sm font-medium text-text-ink dark:text-white hover:bg-[#f8fafc] dark:hover:bg-white/5 cursor-pointer"
            >
              {t("Cancel", "إلغاء")}
            </button>
            <button
              type="submit"
              disabled={!name.trim() || isSubmitting}
              className="h-10 px-5 rounded-xl bg-linear-to-r from-[#6c63ff] to-[#2589f5] text-sm font-semibold text-white hover:opacity-95 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting
                ? t("Please wait...", "لحظة من فضلك...")
                : isEdit
                  ? t("Save changes", "حفظ التعديلات")
                  : t("Create team", "إنشاء الفريق")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
