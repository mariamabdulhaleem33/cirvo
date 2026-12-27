import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import InviteMembersModal, {
  type AddMemberPayload,
} from "@/components/dashboard/admin/members/InviteMembersModal";
import MembersFiltersBar from "@/components/dashboard/admin/members/MembersFiltersBar";
import MembersTable from "@/components/dashboard/admin/members/MembersTable";
import type {
  MemberFilterTab,
  MemberRole,
} from "@/types/dashboard/admin/members";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/useSettings";
import {
  useMembersQuery,
  usePresenceQuery,
  useTeamsQuery,
} from "@/hooks/queries/useOrgQueries";
import { membersService } from "@/services/directory.service";
import { getSavedOrgId } from "@/lib/auth";
import { mapMembershipToMember } from "@/lib/apiAdapters";
import { TableRowsSkeleton } from "@/components/dashboard/skeletons";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";

export default function AdminMembersPage() {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";

  return <AdminMembersContent key={initialSearch} initialSearch={initialSearch} />;
}

function AdminMembersContent({ initialSearch }: { initialSearch: string }) {
  const { t } = useSettings();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<MemberFilterTab>("all");
  const [selectedTeam, setSelectedTeam] = useState<string>("all");
  const [search, setSearch] = useState(initialSearch);
  const [addOpen, setAddOpen] = useState(false);
  const [deletingMemberId, setDeletingMemberId] = useState<string | null>(null);

  const queryParams = useMemo(() => {
    const params: {
      role?: string;
      status?: string;
      search?: string;
    } = {};
    if ((activeTab as string) === "admins") params.role = "admin";
    if (activeTab === "mentors") params.role = "mentor";
    if (activeTab === "students") params.role = "student";
    if (activeTab === "pending") params.status = "invited";
    if (search.trim()) params.search = search.trim();
    return Object.keys(params).length > 0 ? params : undefined;
  }, [activeTab, search]);

  const membersQuery = useMembersQuery(queryParams);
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
    () =>
      (membersQuery.data?.data ?? [])
        .filter((m) => m.status !== "deactivated")
        .map((m) => mapMembershipToMember(m, presenceMap)),
    [membersQuery.data, presenceMap],
  );

  const teams = useMemo(
    () => (teamsQuery.data?.data ?? []).map((team) => team.name),
    [teamsQuery.data],
  );

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      if ((activeTab as string) === "admins" && member.role !== "Admin") {
        return false;
      }
      if (activeTab === "mentors" && member.role !== "Mentor") return false;
      if (activeTab === "students" && member.role !== "Student") return false;
      if (activeTab === "pending" && member.membership !== "invite_pending") {
        return false;
      }
      if (selectedTeam !== "all" && member.team !== selectedTeam) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hit =
          member.name.toLowerCase().includes(q) ||
          member.mobile.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [members, activeTab, selectedTeam, search]);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["members"] });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: MemberRole }) =>
      membersService.update(getSavedOrgId()!, id, {
        role: role.toLowerCase() as "admin" | "mentor" | "student",
      }),
    onSuccess: () => {
      toast.success(t("Role updated", "اتحدّث الدور"));
      invalidate();
    },
    onError: () =>
      toast.error(t("Couldn't update the role.", "تعذّر تحديث الدور.")),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      membersService.update(getSavedOrgId()!, id, { status: "deactivated" }),
    onSuccess: () => {
      toast.success(t("Member deleted", "تم حذف العضو"));
      invalidate();
      setDeletingMemberId(null);
    },
    onError: () =>
      toast.error(t("Couldn't delete the member.", "تعذّر حذف العضو.")),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "active" | "suspended" }) =>
      membersService.update(getSavedOrgId()!, id, { status }),
    onSuccess: (_data, vars) => {
      toast.success(
        vars.status === "suspended"
          ? t("Member suspended", "تم إيقاف العضو")
          : t("Member reactivated", "تمت إعادة تفعيل العضو"),
      );
      invalidate();
    },
    onError: () =>
      toast.error(t("Couldn't update the status.", "تعذّر تحديث الحالة.")),
  });

  const revokeMutation = useMutation({
    mutationFn: (id: string) => membersService.revokeSessions(getSavedOrgId()!, id),
    onSuccess: () => {
      toast.success(t("Sessions revoked", "اتسحبت الجلسات"));
      invalidate();
    },
    onError: () =>
      toast.error(t("Couldn't revoke sessions.", "تعذّر إلغاء الجلسات.")),
  });

  const addMemberMutation = useMutation({
    mutationFn: async (payload: AddMemberPayload) => {
      const orgId = getSavedOrgId()!;
      return membersService.create(orgId, {
        name: payload.name,
        phone: payload.phone,
        role: payload.role.toLowerCase() as "admin" | "mentor" | "student",
      });
    },
    onSuccess: () => {
      toast.success(t("Member added", "تمت إضافة العضو"));
      invalidate();
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? t("Couldn't add member.", "تعذّر إضافة العضو.");
      toast.error(msg);
    },
  });

  const handleAddMember = (payload: AddMemberPayload) => {
    addMemberMutation.mutate(payload);
  };

  const teamCount = teams.length;
  const subtitle = membersQuery.isLoading
    ? t("Loading members…", "بنحمّل الأعضاء…")
    : t(
        `${filteredMembers.length} members across ${teamCount} teams`,
        `${filteredMembers.length} عضوًا في ${teamCount} فرق`,
      );

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("Members", "الأعضاء")}
          </h1>
          <p className="text-sm text-text-sub">{subtitle}</p>
        </div>
        <div className="w-full sm:w-auto sm:min-w-44">
          <Btn
            type="main"
            label={t("Add member", "إضافة عضو")}
            ico={<Plus className="w-4 h-4" />}
            onClick={() => setAddOpen(true)}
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
          search={search}
          onSearchChange={setSearch}
        />

        <div className="min-w-0 overflow-x-auto">
          {membersQuery.isLoading ? (
            <TableRowsSkeleton rows={6} />
          ) : membersQuery.isError ? (
            <p className="py-10 text-center text-sm text-text-sub">
              {t(
                "Couldn't load members. Please try again.",
                "تعذّر تحميل الأعضاء. حاولي مجددًا.",
              )}
            </p>
          ) : (
            <MembersTable
              members={filteredMembers}
              onRoleChange={(id, role) => roleMutation.mutate({ id, role })}
              onToggleStatus={(id, status) => statusMutation.mutate({ id, status })}
              onDelete={(id) => setDeletingMemberId(id)}
              onRevokeSessions={(id) => revokeMutation.mutate(id)}
            />
          )}
        </div>
      </div>

      {deletingMemberId && (
        <ConfirmDeleteModal
          title={t("Delete this member?", "حذف هذا العضو؟")}
          description={t(
            "They will be removed from the organization. Past attendance records are kept.",
            "سيُزال من المؤسسة. سجلات حضوره السابقة تبقى محفوظة.",
          )}
          confirmLabel={t("Delete member", "حذف العضو")}
          isDeleting={deleteMutation.isPending}
          onCancel={() => setDeletingMemberId(null)}
          onConfirm={() => deleteMutation.mutate(deletingMemberId)}
        />
      )}

      <InviteMembersModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAddMember={handleAddMember}
        teams={teams}
        isSubmitting={addMemberMutation.isPending}
      />
    </section>
  );
}
