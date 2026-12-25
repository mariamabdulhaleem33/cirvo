import type { ApiMembership } from "@/types/api";
import type {
  MemberPresence,
  MemberRecord,
  MemberRole,
} from "@/types/dashboard/admin/members";

/** Adapters: map real API payloads to the dashboard view models. */

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "؟";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_FALLBACK_COLORS = [
  "#6366f1", "#2563eb", "#0284c7", "#0f766e", "#d97706", "#dc2626", "#7c3aed", "#db2777",
];

export function avatarColorOf(seed: string, explicit?: string | null): string {
  if (explicit) return explicit;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_FALLBACK_COLORS[hash % AVATAR_FALLBACK_COLORS.length];
}

function mapRole(role: string): MemberRole {
  if (role === "admin") return "Admin";
  if (role === "mentor") return "Mentor";
  return "Student";
}

/** presence state from the presence feed, else recency of last_seen_at. */
function mapPresence(
  membershipId: string,
  presenceFeed: Map<string, { presence?: string; place?: unknown }> | null,
  lastSeenAt?: string | null,
): MemberPresence {
  const live = presenceFeed?.get(membershipId);
  if (live) {
    if (live.place) return "in_meeting";
    if (live.presence === "online") return "online";
    if (live.presence === "away") return "away";
  }
  if (!lastSeenAt) return "offline";
  const mins = (Date.now() - new Date(lastSeenAt).getTime()) / 60000;
  if (mins < 10) return "online";
  if (mins < 60) return "away";
  return "offline";
}

export function mapMembershipToMember(
  m: ApiMembership,
  presenceFeed: Map<string, { presence?: string; place?: unknown }> | null = null,
): MemberRecord {
  const name = m.user?.name ?? "—";
  const teamName =
    (m.teams as { name?: string }[] | undefined)?.[0]?.name ??
    (m.team as { name?: string } | null | undefined)?.name ??
    "—";
  return {
    id: m.id,
    name,
    initials: initialsOf(name),
    avatarBg: avatarColorOf(m.id, m.user?.avatar?.color),
    track: teamName,
    mobile: m.user?.phone ?? "—",
    role: mapRole(m.role),
    team: teamName,
    presence: mapPresence(m.id, presenceFeed, m.last_seen_at as string | null | undefined),
    membership:
      m.status === "invited"
        ? "invite_pending"
        : m.status === "suspended"
          ? "suspended"
          : "active",
    sessionsRevoked: !!m.sessions_revoked_at,
  };
}
