import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import InviteMembersModal from "@/components/dashboard/admin/members/InviteMembersModal";
import MembersFiltersBar from "@/components/dashboard/admin/members/MembersFiltersBar";
import MembersTable from "@/components/dashboard/admin/members/MembersTable";
import type {
  InviteMembersPayload,
  MemberFilterTab,
  MemberRole,
} from "@/types/dashboard/admin/members";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";
import {
  useMembersQuery,
  usePresenceQuery,
  useTeamsQuery,
} from "@/hooks/queries/useOrgQueries";
import { membersService } from "@/services/directory.service";
import { getSavedOrgId } from "@/lib/auth";
import { mapMembershipToMember } from "@/lib/apiAdapters";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

export default function AdminMembersPage() {
  const { t } = useSettings();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<MemberFilterTab>("all");
  const [selectedTeam, setSelectedTeam] = useState<string>("all");
  const [inviteOpen, setInviteOpen] = useState(false);

  const membersQuery = useMembersQuery();
  const teamsQuery = useTeamsQuery();
  const presenceQuery = usePresenceQuery();

  const presenceMap = useMemo(() => {
    const list = presenceQuery.data?.data ?? [];
    const map = new Map<string, { presence?: string; place?: unknown }>();
    for (const entry of list as {
      membership?: { id?: string };
      presence?: string;
      place?: unknown;
    }[]) {
      const id = entry.membership?.id;
      if (id) map.set(id, { presence: entry.presence, place: entry.place });
    }
    return map;
  }, [presenceQuery.data]);

  const members = useMemo(
    () => (membersQuery.data?.data ?? []).map((m) => mapMembershipToMember(m, presenceMap)),
    [membersQuery.data, presenceMap],
  );

  const teams = useMemo(
    () => (teamsQuery.data?.data ?? []).map((team) => team.name),
    [teamsQuery.data],
  );

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      if (activeTab === "mentors" && member.role !== "Mentor") return false;
      if (activeTab === "students" && member.role !== "Student") return false;
      if (activeTab === "pending" && member.membership !== "invite_pending") {
        return false;
      }
      if (selectedTeam !== "all" && member.team !== selectedTeam) return false;
      return true;
    });
  }, [members, activeTab, selectedTeam]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["members"] });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: MemberRole }) =>
      membersService.update(getSavedOrgId()!, id, {
        role: role.toLowerCase() as "mentor" | "student",
      }),
    onSuccess: () => {
      toast.success(t("Role updated", "اتحدّث الدور"));
      invalidate();
    },
    onError: () => toast.error(t("Couldn't update the role.", "تعذّر تحديث الدور.")),
  });

  const revokeMutation = useMutation({
    mutationFn: (id: string) => membersService.revokeSessions(getSavedOrgId()!, id),
    onSuccess: () => {
      toast.success(t("Sessions revoked", "اتسحبت الجلسات"));
      invalidate();
    },
    onError: () => toast.error(t("Couldn't revoke sessions.", "تعذّر إلغاء الجلسات.")),
  });

  const inviteMutation = useMutation({
    mutationFn: async (payload: InviteMembersPayload) => {
      const orgId = getSavedOrgId()!;
      await Promise.all(
        payload.phones.map((phone) =>
          membersService.create(orgId, {
            name: phone,
            phone: phone.replace(/\s+/g, ""),
            role: payload.role.toLowerCase() as "mentor" | "student",
          }),
        ),
      );
    },
    onSuccess: () => {
      toast.success(t("Invitations sent", "تم إرسال الدعوات"));
      invalidate();
      setActiveTab("pending");
    },
    onError: () => toast.error(t("Couldn't send the invitations.", "تعذّر إرسال الدعوات.")),
  });

  const handleInvite = (payload: InviteMembersPayload) => {
    inviteMutation.mutate(payload);
  };

  const teamCount = teams.length;
  const subtitle = membersQuery.isLoading
    ? t("Loading members…", "بنحمّل الأعضاء…")
    : t(
        `${members.length} members across ${teamCount} teams`,
        `${members.length} عضوًا في ${teamCount} فرق`,
      );

  if (membersQuery.isLoading) {
    return <TablePageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 ">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("Members", "الأعضاء")}
          </h1>
          <p className="text-sm text-text-sub">{subtitle}</p>
        </div>
        <div className="w-full sm:w-auto sm:min-w-44">
          <Btn
            type="main"
            label={t("Invite member", "ادعُ عضوًا")}
            ico={<Plus className="w-4 h-4" />}
            onClick={() => setInviteOpen(true)}
          />
        </div>
      </div>

      <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-4 sm:p-5 space-y-4">
        <MembersFiltersBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          selectedTeam={selectedTeam}
          onTeamChange={setSelectedTeam}
          teams={teams}
        />

        <div className="min-w-0 overflow-x-auto">
          {membersQuery.isError ? (
            <p className="py-10 text-center text-sm text-text-sub">
              {t("Couldn't load members. Please try again.", "تعذّر تحميل الأعضاء. حاولي مجددًا.")}
            </p>
          ) : (
            <MembersTable
              members={filteredMembers}
              onRoleChange={(id, role) => roleMutation.mutate({ id, role })}
              onRevokeSessions={(id) => revokeMutation.mutate(id)}
            />
          )}
        </div>
      </div>

      <InviteMembersModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={handleInvite}
        teams={teams}
      />
    </section>
  );
}
