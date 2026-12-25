import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2, UsersRound } from "lucide-react";
import { toast } from "sonner";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";
import TeamFormModal from "@/components/dashboard/admin/teams/TeamFormModal";
import DeleteTeamModal from "@/components/dashboard/admin/teams/DeleteTeamModal";
import {
  useCreateTeamMutation,
  useDeleteTeamMutation,
  useTeamsQuery,
  useUpdateTeamMutation,
} from "@/hooks/queries/useOrgQueries";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import type { ApiMembership, ApiTeam } from "@/types/api";
import { ListPageSkeleton } from "@/components/dashboard/skeletons";

export default function AdminTeamsPage() {
  const { t } = useSettings();
  const teamsQuery = useTeamsQuery();
  const createMutation = useCreateTeamMutation();
  const updateMutation = useUpdateTeamMutation();
  const deleteMutation = useDeleteTeamMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<ApiTeam | null>(null);
  const [deletingTeam, setDeletingTeam] = useState<ApiTeam | null>(null);

  const teams = useMemo(() => teamsQuery.data?.data ?? [], [teamsQuery.data]);

  const openCreate = () => {
    setEditingTeam(null);
    setFormOpen(true);
  };

  const openEdit = (team: ApiTeam) => {
    setEditingTeam(team);
    setFormOpen(true);
  };

  const handleSubmit = ({
    name,
    memberIds,
  }: {
    name: string;
    memberIds: string[];
  }) => {
    if (editingTeam) {
      updateMutation.mutate(
        {
          teamId: editingTeam.id,
          payload: { name, member_ids: memberIds },
        },
        {
          onSuccess: () => {
            toast.success(t("Team updated", "تم تحديث الفريق"));
            setFormOpen(false);
            setEditingTeam(null);
          },
          onError: (err) =>
            toast.error(
              (err as { message?: string }).message ??
                t("Couldn't update the team.", "تعذّر تحديث الفريق."),
            ),
        },
      );
      return;
    }
    createMutation.mutate(
      { name, member_ids: memberIds.length ? memberIds : undefined },
      {
        onSuccess: () => {
          toast.success(t("Team created", "تم إنشاء الفريق"));
          setFormOpen(false);
        },
        onError: (err) =>
          toast.error(
            (err as { message?: string }).message ??
              t("Couldn't create the team.", "تعذّر إنشاء الفريق."),
          ),
      },
    );
  };

  const handleDelete = () => {
    if (!deletingTeam) return;
    deleteMutation.mutate(deletingTeam.id, {
      onSuccess: () => {
        toast.success(t("Team deleted", "تم حذف الفريق"));
        setDeletingTeam(null);
      },
      onError: (err) =>
        toast.error(
          (err as { message?: string }).message ??
            t("Couldn't delete the team.", "تعذّر حذف الفريق."),
        ),
    });
  };

  if (teamsQuery.isLoading) {
    return <ListPageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink dark:text-white">
            {t("Teams", "الفرق")}
          </h1>
          <p className="text-sm text-text-sub">
            {t(
              "Group members into teams to organize schedules and reports.",
              "جمّع الأعضاء في فرق لتنظيم الجداول والتقارير.",
            )}
          </p>
        </div>
        <div className="w-full sm:w-auto sm:min-w-44">
          <Btn
            type="main"
            label={t("New team", "فريق جديد")}
            ico={<Plus className="w-4 h-4" />}
            onClick={openCreate}
          />
        </div>
      </div>

      {teams.length === 0 ? (
        <div className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-10 text-center">
          <UsersRound className="w-8 h-8 mx-auto text-text-sub mb-2" />
          <p className="text-sm font-medium text-text-ink dark:text-white">
            {t("No teams yet", "لا توجد فرق بعد")}
          </p>
          <p className="text-xs text-text-sub mt-1">
            {t(
              "Create your first team to organize members and schedules.",
              "أنشئ أول فريق لتنظيم الأعضاء والجداول.",
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {teams.map((team: ApiTeam) => {
            const members = (team.members ?? []) as ApiMembership[];
            const count = team.members_count ?? members.length;
            return (
              <article
                key={team.id}
                className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-text-ink dark:text-white truncate">
                    {team.name}
                  </h3>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(team)}
                      aria-label={t("Edit team", "تعديل الفريق")}
                      className="rounded-lg p-1.5 text-text-sub hover:bg-[#f1f5f9] dark:hover:bg-white/5 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTeam(team)}
                      aria-label={t("Delete team", "حذف الفريق")}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center">
                  <span className="text-[11px] font-semibold text-text-sub me-2">
                    {count} {t("members", "عضو")}
                  </span>
                  {members.slice(0, 5).map((m, i) => (
                    <span
                      key={m.id ?? i}
                      title={m.user?.name ?? ""}
                      className={`w-8 h-8 rounded-full border-2 border-white dark:border-bg-secondary flex items-center justify-center text-[10px] font-bold text-white ${avatarColorOf(m.id ?? "")} ${i > 0 ? "-ms-2" : ""}`}
                    >
                      {initialsOf(m.user?.name ?? "؟")}
                    </span>
                  ))}
                  {count > 5 && (
                    <span className="w-8 h-8 -ms-2 rounded-full border-2 border-white dark:border-bg-secondary bg-[#eef0ff] dark:bg-white/10 flex items-center justify-center text-[10px] font-bold text-[#4f46e5] dark:text-[#8b9aff]">
                      +{count - 5}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {formOpen && (
        <TeamFormModal
          key={editingTeam?.id ?? "new"}
          team={editingTeam}
        onClose={() => {
          setFormOpen(false);
          setEditingTeam(null);
        }}
          onSubmit={handleSubmit}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
        />
      )}

      <DeleteTeamModal
        team={deletingTeam}
        onCancel={() => setDeletingTeam(null)}
        onConfirm={handleDelete}
        isDeleting={deleteMutation.isPending}
      />
    </section>
  );
}
