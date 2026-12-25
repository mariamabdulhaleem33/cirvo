import { ChevronDown, Trash2 } from "lucide-react";
import AttendanceMemberCell from "@/components/dashboard/attendance/AttendanceMemberCell";
import type {
  MemberPresence,
  MemberRecord,
  MemberRole,
} from "@/types/dashboard/admin/members";
import { useSettings } from "@/context/SettingsContext";

interface MembersTableProps {
  members: MemberRecord[];
  onRoleChange: (id: string, role: MemberRole) => void;
  onToggleStatus: (id: string, nextStatus: "active" | "suspended") => void;
  onDelete: (id: string) => void;
  onRevokeSessions: (id: string) => void;
}

const PRESENCE_META: Record<
  MemberPresence,
  { dot: string; text: string; label: string }
> = {
  online: { dot: "bg-[#10b981]", text: "text-text-ink", label: "Online" },
  away: { dot: "bg-[#f59e0b]", text: "text-text-ink", label: "Away" },
  offline: { dot: "bg-[#94a3b8]", text: "text-text-sub", label: "Offline" },
  in_meeting: {
    dot: "bg-[#ef4444]",
    text: "text-text-ink",
    label: "In a meeting",
  },
};

export default function MembersTable({
  members,
  onRoleChange,
  onToggleStatus,
  onDelete,
  onRevokeSessions,
}: MembersTableProps) {
  const { t } = useSettings();

  return (
    <div className="rounded-3xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-3 sm:p-4">
      <div className="overflow-x-auto">
        <table className="w-full min-w-210 border-collapse text-start">
          <thead>
            <tr className="bg-[#f8fafc] dark:bg-white/5 text-xs font-medium text-text-sub">
              <th className="py-3 px-4 rounded-s-xl">{t("Member", "العضو")}</th>
              <th className="py-3 px-3">{t("Mobile", "الموبايل")}</th>
              <th className="py-3 px-3">{t("Role", "الدور")}</th>
              <th className="py-3 px-3">{t("The team", "الفريق")}</th>
              <th className="py-3 px-3">{t("Presence", "التواجد")}</th>
              <th className="py-3 px-3">{t("Membership", "العضوية")}</th>
              <th className="py-3 px-4 rounded-e-xl text-end" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f7] dark:divide-white/5">
            {members.map((member) => {
              const presence = PRESENCE_META[member.presence];

              return (
                <tr key={member.id} className="hover:bg-[#fafcff] dark:hover:bg-white/5">
                  <td className="py-3 px-4">
                    <AttendanceMemberCell
                      name={member.name}
                      initials={member.initials}
                      avatarBg={member.avatarBg}
                      subtitle={member.track}
                    />
                  </td>

                  <td className="py-3 px-3 text-xs text-text-sub tabular-nums whitespace-nowrap">
                    {member.mobile}
                  </td>

                  <td className="py-3 px-3">
                    <div className="relative inline-flex items-center">
                      <select
                        value={member.role}
                        disabled={member.role === "Admin"}
                        onChange={(e) =>
                          onRoleChange(member.id, e.target.value as MemberRole)
                        }
                        aria-label={`Role for ${member.name}`}
                        className="h-8 appearance-none rounded-lg border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary ps-3 pe-7 text-xs font-medium text-text-ink focus:outline-none focus:border-[#2589f5] cursor-pointer"
                      >
                        {member.role === "Admin" && (
                          <option value="Admin">{t("Admin", "أدمن")}</option>
                        )}
                        <option value="Mentor">{t("Mentor", "منتور")}</option>
                        <option value="Student">{t("Student", "طالب")}</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-text-sub pointer-events-none absolute end-2" />
                    </div>
                  </td>

                  <td className="py-3 px-3 text-xs text-text-ink whitespace-nowrap">
                    {member.team}
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${presence.text}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${presence.dot}`}
                      />
                      {presence.label}
                    </span>
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    {member.membership === "invite_pending" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] px-2.5 py-1 text-xs font-medium text-[#2563eb]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />{t("Invite pending", "دعوة معلقة")}</span>
                    ) : member.membership === "suspended" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef2f2] px-2.5 py-1 text-xs font-medium text-[#dc2626]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#dc2626]" />{t("Suspended", "موقوف")}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] px-2.5 py-1 text-xs font-medium text-[#059669]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />{t("Active", "نشط")}</span>
                    )}
                  </td>

                  <td className="py-3 px-4 text-end whitespace-nowrap">
                    {member.membership !== "invite_pending" && (
                      <button
                        type="button"
                        onClick={() =>
                          onToggleStatus(
                            member.id,
                            member.membership === "suspended" ? "active" : "suspended",
                          )
                        }
                        className="h-9 px-3.5 me-2 rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-xs font-medium text-text-ink hover:bg-[#f8fafc] dark:hover:bg-white/5 cursor-pointer"
                      >
                        {member.membership === "suspended"
                          ? t("Reactivate", "إعادة تفعيل")
                          : t("Suspend", "إيقاف")}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={member.sessionsRevoked}
                      onClick={() => onRevokeSessions(member.id)}
                      className={`h-9 px-3.5 rounded-xl border text-xs font-medium transition-colors ${
                        member.sessionsRevoked
                          ? "border-[#e2e8f0] dark:border-white/15 bg-[#f8fafc] dark:bg-white/5 text-text-sub cursor-default"
                          : "border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary text-text-ink hover:bg-[#f8fafc] dark:bg-white/5 cursor-pointer"
                      }`}
                    >
                      {member.sessionsRevoked ? "Revoked" : "Revoke sessions"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(member.id)}
                      aria-label={t("Delete member", "حذف العضو")}
                      className="ms-2 h-9 w-9 inline-flex items-center justify-center rounded-xl border border-red-200 dark:border-red-500/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer align-middle"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}