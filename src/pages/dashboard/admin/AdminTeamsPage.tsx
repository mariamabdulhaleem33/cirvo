import { useMemo, useState } from "react";
import { Plus, UsersRound } from "lucide-react";
import { toast } from "sonner";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";
import NewTeamModal from "@/components/dashboard/admin/teams/NewTeamModal";
import {
  useCreateTeamMutation,
  useTeamsQuery,
} from "@/hooks/queries/useOrgQueries";
import { avatarColorOf, initialsOf } from "@/lib/apiAdapters";
import type { ApiTeam } from "@/types/api";
import type { ApiMembership } from "@/types/api";
import { ListPageSkeleton } from "@/components/dashboard/skeletons";

export default function AdminTeamsPage() {
  const { t } = useSettings();
  const teamsQuery = useTeamsQuery();
  const createMutation = useCreateTeamMutation();
  const [newTeamOpen, setNewTeamOpen] = useState(false);

  const teams = useMemo(() => teamsQuery.data?.data ?? [], [teamsQuery.data]);

  const handleCreate = ({
    name,
    memberIds,
  }: {
    name: string;
    memberIds: string[];
  }) => {
    createMutation.mutate(
      { name, member_ids: memberIds.length ? memberIds : undefined },
      {
        onSuccess: () => {
          toast.success(t("Team created", "تم إنشاء الفريق"));
          setNewTeamOpen(false);
        },
        onError: (err) =>
          toast.error(
            (err as { message?: string }).message ??
              t("Couldn't create the team.", "تعذّر إنشاء الفريق."),
          ),
      },
    );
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
            onClick={() => setNewTeamOpen(true)}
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
                  <span className="shrink-0 text-[11px] font-semibold text-text-sub">
                    {count} {t("members", "عضو")}
                  </span>
                </div>
                <div className="flex items-center">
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

      <NewTeamModal
        open={newTeamOpen}
        onClose={() => setNewTeamOpen(false)}
        onCreate={handleCreate}
        isCreating={createMutation.isPending}
      />
    </section>
  );
}
