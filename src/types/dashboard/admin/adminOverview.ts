export type TeamFilter = "all" | "Frontend" | "Backend" | "UI/UX" | (string & {});
export type DatePreset = "today" | "yesterday" | "custom";
export type AdminTeamName = "Frontend" | "Backend" | "UI/UX";

export interface TeamKpiSnapshot {
  expectedTotal: number;
  presentNow: number;
  onTime: number;
  onTimeCount: number;
  late: number;
  lateCount: number;
  absent: number;
  absentCount: number;
  pendingReview: number;
  onTimeRatePct: number;
  onTimeDeltaPct: number;
  lateDelta: number;
}

export interface AttendanceContactRow {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  phone: string;
  team: AdminTeamName;
  status?: "late" | "absent";
  bucket: "late" | "absent";
  dateKey?: string;
}

export interface PunctualityDayBar {
  date?: string;
  dayLabel: string;
  onTime: number;
  late: number;
  absent: number;
  ratePct?: number;
}

export interface ReviewItem {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  team: AdminTeamName;
  date?: string;
  reason?: string;
  note: string;
  badgeLabel: string;
  badgeBg: string;
  badgeColor: string;
}

export interface LiveOfficeMember {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  team: AdminTeamName;
  room: string;
  statusText: string;
  statusDotColor: string;
}

export interface TeamComparisonItem {
  teamId?: string;
  team: AdminTeamName;
  punctualPct: number;
  barGradient: string;
}

export interface OverviewTeamOption {
  id: string;
  name: string;
}

export interface OverviewDashboardAdapted {
  expectedTotal: number;
  presentNow: number;
  onTimeCount: number;
  lateCount: number;
  absentCount: number;
  pendingReview: number;
  onTimeRatePct: number;
  onTimeDeltaPct: number | null;
  lateDelta: number | null;
  punctualitySeries: PunctualityDayBar[];
  teamsCompared: TeamComparisonItem[];
}

const AVATAR_PALETTE = [
  { bg: "#EEF2FF", color: "#3730A3" },
  { bg: "#ECFDF5", color: "#065F46" },
  { bg: "#FEF3C7", color: "#92400E" },
  { bg: "#FCE7F3", color: "#9D174D" },
  { bg: "#E0F2FE", color: "#075985" },
];

const BAR_GRADIENTS = [
  "bg-[#4f46e5]",
  "bg-[#2563eb]",
  "bg-[#06b6d4]",
  "bg-[#10b981]",
];

export function normalizeAdminTeam(rawTeam: unknown): AdminTeamName {
  const value = String(rawTeam ?? "").trim().toLowerCase();
  if (value.includes("back")) return "Backend";
  if (value.includes("ui") || value.includes("ux") || value.includes("design")) {
    return "UI/UX";
  }
  return "Frontend";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  return parts.length === 1
    ? parts[0].slice(0, 2).toUpperCase()
    : `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAvatarColors(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

function unwrapArray<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (Array.isArray(obj.items)) return obj.items as T[];
  }
  return [];
}

function unwrapObject(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (obj.data && typeof obj.data === "object" && !Array.isArray(obj.data)) {
      return obj.data as Record<string, unknown>;
    }
    return obj;
  }
  return {};
}

export function adaptTeams(raw: unknown): OverviewTeamOption[] {
  return unwrapArray<Record<string, unknown>>(raw)
    .map((t) => ({
      id: String(t.id ?? t.uuid ?? ""),
      name: String(t.name ?? t.title ?? "Unnamed Team"),
    }))
    .filter((t) => Boolean(t.id));
}

export function adaptDashboard(
  raw: unknown,
  membersCount = 0
): OverviewDashboardAdapted {
  const d = unwrapObject(raw);
  const totals = (d.totals as Record<string, unknown>) ?? (d.counts as Record<string, unknown>) ?? d;

  const onTimeCount = Number(totals.on_time ?? totals.onTimeCount ?? totals.onTime ?? 0);
  const lateCount = Number(totals.late ?? totals.lateCount ?? 0);
  const absentCount = Number(totals.absent ?? totals.absentCount ?? 0);
  const presentNow = Number(
    totals.present_now ?? totals.presentNow ?? d.present_now ?? d.presentNow ?? 0
  );
  const pendingReview = Number(
    totals.pending_review ??
      totals.pendingReview ??
      d.pending_review ??
      d.pendingReview ??
      0
  );
  const expectedTotal = Number(
    d.expected_total ??
      d.expectedTotal ??
      totals.expected_total ??
      totals.expectedTotal ??
      (onTimeCount + lateCount + absentCount || membersCount)
  );

  const computedRate =
    expectedTotal > 0 ? Math.round((onTimeCount / expectedTotal) * 100) : 0;

  const seriesRaw = unwrapArray<Record<string, unknown>>(
    d.days ?? d.punctuality_14d ?? d.punctualitySeries ?? d.series ?? []
  );

  const teamsRaw = unwrapArray<Record<string, unknown>>(
    d.teams ?? d.teams_compared ?? d.teamsCompared ?? []
  );

  return {
    expectedTotal,
    presentNow,
    onTimeCount,
    lateCount,
    absentCount,
    pendingReview,
    onTimeRatePct: Number(d.on_time_rate_pct ?? d.onTimeRatePct ?? computedRate),
    onTimeDeltaPct:
      d.on_time_delta_pct !== undefined
        ? Number(d.on_time_delta_pct)
        : d.onTimeDeltaPct !== undefined
          ? Number(d.onTimeDeltaPct)
          : null,
    lateDelta:
      d.late_delta !== undefined
        ? Number(d.late_delta)
        : d.lateDelta !== undefined
          ? Number(d.lateDelta)
          : null,
    punctualitySeries: seriesRaw.map((item, idx) => {
      const onTime = Number(item.on_time ?? item.onTime ?? 0);
      const late = Number(item.late ?? 0);
      const absent = Number(item.absent ?? 0);
      const total = onTime + late + absent;
      const ratePct = Number(
        item.rate_pct ??
          item.ratePct ??
          item.value ??
          (total > 0 ? Math.round((onTime / total) * 100) : 0)
      );
      return {
        date: String(item.date ?? idx),
        dayLabel: String(
          item.day_label ?? item.dayLabel ?? item.label ?? item.date ?? `D${idx + 1}`
        ),
        onTime,
        late,
        absent,
        ratePct,
      };
    }),
    teamsCompared: teamsRaw.map((t, idx) => ({
      teamId: String(t.team_id ?? t.id ?? idx),
      team: normalizeAdminTeam(t.team_name ?? t.team ?? t.name),
      punctualPct: Number(
        t.punctual_pct ?? t.punctualPct ?? t.rate_pct ?? t.ratePct ?? 0
      ),
      barGradient:
        String(t.bar_gradient ?? t.barGradient ?? "") ||
        BAR_GRADIENTS[idx % BAR_GRADIENTS.length],
    })),
  };
}

export function adaptAttendanceRows(
  rawAttendance: unknown,
  rawMembers: unknown,
  fallbackTeam: TeamFilter
): AttendanceContactRow[] {
  const membersMap = new Map<
    string,
    { name?: string; phone?: string; teamId?: unknown }
  >();

  for (const m of unwrapArray<Record<string, unknown>>(rawMembers)) {
    const user = (m.user as Record<string, unknown>) ?? m;
    const id = String(user.id ?? m.user_id ?? m.id ?? "");
    if (!id) continue;
    const teams = Array.isArray(m.teams) ? (m.teams as Record<string, unknown>[]) : [];
    membersMap.set(id, {
      name: String(user.name ?? m.name ?? ""),
      phone: (user.phone as string | undefined) ?? (m.phone as string | undefined),
      teamId: teams[0]?.name ?? m.team_id ?? m.team ?? fallbackTeam,
    });
  }

  return unwrapArray<Record<string, unknown>>(rawAttendance)
    .map((row, idx): AttendanceContactRow | null => {
      const rawStatus = String(row.status ?? "").toLowerCase();
      if (rawStatus !== "late" && rawStatus !== "absent") return null;

      const membership = (row.membership as Record<string, unknown>) ?? {};
      const user =
        (row.user as Record<string, unknown>) ??
        (membership.user as Record<string, unknown>) ??
        {};
      const memberId = String(row.user_id ?? row.member_id ?? membership.id ?? user.id ?? idx);
      const memberInfo = membersMap.get(memberId);
      const name = String(user.name ?? membership.name ?? row.name ?? memberInfo?.name ?? "Member");
      const palette = getAvatarColors(memberId || name);
      const teamSource = row.team_name ?? row.team ?? memberInfo?.teamId ?? fallbackTeam;

      return {
        id: String(row.id ?? `${memberId}-${idx}`),
        name,
        initials: getInitials(name),
        avatarBg: palette.bg,
        avatarColor: palette.color,
        phone: String(user.phone ?? row.phone ?? memberInfo?.phone ?? ""),
        team: normalizeAdminTeam(teamSource),
        status: rawStatus,
        bucket: rawStatus,
      };
    })
    .filter((r): r is AttendanceContactRow => r !== null);
}

export function adaptCorrectionRequests(
  raw: unknown,
  fallbackTeam: TeamFilter
): ReviewItem[] {
  return unwrapArray<Record<string, unknown>>(raw).map((item, idx) => {
    const requestedBy = (item.requested_by as Record<string, unknown>) ?? {};
    const user = (item.user as Record<string, unknown>) ?? requestedBy;
    const teamObj = (item.team as Record<string, unknown>) ?? {};
    const name = String(
      user.name ?? item.user_name ?? item.member_name ?? "Member"
    );
    const rawStatus = String(item.status ?? "pending").toLowerCase();
    const palette = getAvatarColors(String(item.id ?? name));

    const badge =
      rawStatus === "approved"
        ? { badgeLabel: "Approved", badgeBg: "#ECFDF5", badgeColor: "#065F46" }
        : rawStatus === "rejected"
          ? { badgeLabel: "Rejected", badgeBg: "#FEF2F2", badgeColor: "#991B1B" }
          : { badgeLabel: "Pending", badgeBg: "#FEF3C7", badgeColor: "#92400E" };

    return {
      id: String(item.id ?? idx),
      name,
      initials: getInitials(name),
      avatarBg: palette.bg,
      avatarColor: palette.color,
      team: normalizeAdminTeam(
        teamObj.name ?? item.team_name ?? item.team ?? fallbackTeam
      ),
      date: String(item.date ?? item.requested_date ?? item.created_at ?? ""),
      reason: String(item.reason ?? "Attendance correction"),
      note: String(item.note ?? item.reason ?? ""),
      ...badge,
    };
  });
}

export function adaptPresenceMembers(
  raw: unknown,
  fallbackTeam: TeamFilter
): LiveOfficeMember[] {
  return unwrapArray<Record<string, unknown>>(raw).map((entry, idx) => {
    const membership = (entry.membership as Record<string, unknown>) ?? {};
    const user = (entry.user as Record<string, unknown>) ?? membership;
    const place = (entry.place as Record<string, unknown>) ?? {};
    const room = (place.room as Record<string, unknown>) ?? {};
    const teamObj = (entry.team as Record<string, unknown>) ?? {};
    const name = String(user.name ?? entry.name ?? "Member");
    const rawStatus = String(
      entry.presence ?? entry.status ?? "online"
    ).toLowerCase();

    const isInCall = rawStatus === "in_conversation" || rawStatus === "busy";
    const isAway = rawStatus === "away";
    const palette = getAvatarColors(String(user.id ?? membership.id ?? name));

    return {
      id: String(user.id ?? membership.id ?? entry.user_id ?? entry.id ?? idx),
      name,
      initials: getInitials(name),
      avatarBg: palette.bg,
      avatarColor: palette.color,
      team: normalizeAdminTeam(
        teamObj.name ?? entry.team_name ?? entry.team ?? fallbackTeam
      ),
      room: String(room.name ?? entry.room_name ?? "—"),
      statusText: isInCall ? "In a call" : isAway ? "Away" : "Available",
      statusDotColor: isInCall ? "#F59E0B" : isAway ? "#94A3B8" : "#10B981",
    };
  });
}