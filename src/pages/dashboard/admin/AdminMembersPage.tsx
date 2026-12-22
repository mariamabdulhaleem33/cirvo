import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import InviteMembersModal from "@/components/dashboard/admin/members/InviteMembersModal";
import MembersFiltersBar from "@/components/dashboard/admin/members/MembersFiltersBar";
import MembersTable from "@/components/dashboard/admin/members/MembersTable";
import { INITIAL_MEMBERS } from "@/constants/dashboard/admin/membersData";
import type {
  InviteMembersPayload,
  MemberFilterTab,
  MemberRecord,
  MemberRole,
} from "@/types/dashboard/admin/members";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

export default function AdminMembersPage() {
  const { t } = useSettings();
  const [members, setMembers] = useState<MemberRecord[]>(INITIAL_MEMBERS);
  const [activeTab, setActiveTab] = useState<MemberFilterTab>("all");
  const [selectedTeam, setSelectedTeam] = useState<string>("all");
  const [inviteOpen, setInviteOpen] = useState(false);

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

  const handleRoleChange = (id: string, role: MemberRole) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));
  };

  const handleRevokeSessions = (id: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, sessionsRevoked: true } : m)),
    );
  };

  const handleInvite = (payload: InviteMembersPayload) => {
    const newInvites: MemberRecord[] = payload.phones.map((phone, index) => ({
      id: `inv-${Date.now()}-${index}`,
      name: `Invited ${index + 1}`,
      initials: `I${index + 1}`,
      avatarBg: "#4f46e5",
      track: payload.team,
      mobile: phone,
      role: payload.role,
      team: payload.team,
      presence: "offline",
      membership: "invite_pending",
    }));

    setMembers((prev) => [...newInvites, ...prev]);
    setActiveTab("pending");
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 ">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("Members", "الأعضاء")}
          </h1>
          <p className="text-sm text-text-sub">{t("46 members across 3 teams", "46 عضوًا في 3 فرق")}</p>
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
        />

        <div className="min-w-0 overflow-x-auto">
          <MembersTable
            members={filteredMembers}
            onRoleChange={handleRoleChange}
            onRevokeSessions={handleRevokeSessions}
          />
        </div>
      </div>

      <InviteMembersModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={handleInvite}
      />
    </section>
  );
}
