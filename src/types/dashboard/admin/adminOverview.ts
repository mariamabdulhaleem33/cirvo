export type TeamFilter = "all" | "Frontend" | "Backend" | "UI/UX" | (string & {});
export type DatePreset = "today" | "yesterday" | "custom";
export type AdminTeamName = "Frontend" | "Backend" | "UI/UX";

export interface TeamKpiSnapshot {
  expectedTotal: number;
  onTimeCount?: number;
  lateCount?: number;
  absentCount?: number;
  onTimeRatePct?: number;
  onTimeDeltaPct: number;
  lateDelta: number;
  presentNow: number;
  onTime: number;
  late: number;
  absent: number;
  pendingReview: number;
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
  onTimeCount: number;
  lateCount: number;
  absentCount: number;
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
  "linear-gradient(90deg, #4F46E5 0%, #6366F1 100%)",
  "linear-gradient(90deg, #0EA5E9 0%, #38BDF8 100%)",
  "linear-gradient(90deg, #10B981 0%, #34D399 100%)",
  "linear-gradient(90deg, #F59E0B 0%, #FBBF24 100%)",
];

export function normalizeAdminTeam(rawTeam: unknown): AdminTeamName {
  const value = String(rawTeam ?? "").trim().toLowerCase();
  if (value.includes("back")) return "Backend";
  if (
    value.includes("ui") ||
    value.includes("ux") ||
    value.includes("design")
  ) {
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
  fallbackExpectedTotal = 0
): OverviewDashboardAdapted {
  const d = unwrapObject(raw);
  const counts = (d.counts as Record<string, unknown>) ?? d;

  const onTimeCount = Number(counts.on_time ?? counts.onTimeCount ?? 0);
  const lateCount = Number(counts.late ?? counts.lateCount ?? 0);
  const absentCount = Number(counts.absent ?? counts.absentCount ?? 0);
  const expectedTotal = Number(
    d.expected_total ??
      d.expectedTotal ??
      (onTimeCount + lateCount + absentCount || fallbackExpectedTotal)
  );

  const computedRate =
    expectedTotal > 0 ? Math.round((onTimeCount / expectedTotal) * 100) : 0;

  const seriesRaw = unwrapArray<Record<string, unknown>>(
    d.punctuality_14d ?? d.punctualitySeries ?? d.series ?? []
  );

  const teamsRaw = unwrapArray<Record<string, unknown>>(
    d.teams_compared ?? d.teamsCompared ?? d.teams ?? []
  );

  return {
    expectedTotal,
    onTimeCount,
    lateCount,
    absentCount,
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
          item.day_label ?? item.dayLabel ?? item.label ?? `D${idx + 1}`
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
    membersMap.set(id, {
      name: String(user.name ?? m.name ?? ""),
      phone:
        (user.phone as string | undefined) ?? (m.phone as string | undefined),
      teamId: m.team_id ?? m.team ?? fallbackTeam,
    });
  }

  return unwrapArray<Record<string, unknown>>(rawAttendance)
    .map((row, idx): AttendanceContactRow | null => {
      const rawStatus = String(row.status ?? "").toLowerCase();
      if (rawStatus !== "late" && rawStatus !== "absent") return null;

      const user = (row.user as Record<string, unknown>) ?? {};
      const memberId = String(row.user_id ?? row.member_id ?? user.id ?? idx);
      const memberInfo = membersMap.get(memberId);
      const name = String(user.name ?? row.name ?? memberInfo?.name ?? "Member");
      const palette = getAvatarColors(memberId || name);
      const teamSource =
        row.team_name ?? row.team ?? memberInfo?.teamId ?? fallbackTeam;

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
    const user = (item.user as Record<string, unknown>) ?? {};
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
      date: String(item.date ?? item.requested_date ?? ""),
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
    const user = (entry.user as Record<string, unknown>) ?? entry;
    const place = (entry.place as Record<string, unknown>) ?? {};
    const room = (place.room as Record<string, unknown>) ?? {};
    const teamObj = (entry.team as Record<string, unknown>) ?? {};
    const name = String(user.name ?? entry.name ?? "Member");
    const rawStatus = String(
      entry.status ?? entry.presence ?? "available"
    ).toLowerCase();

    const isInCall = rawStatus === "in_conversation" || rawStatus === "busy";
    const isAway = rawStatus === "away";
    const palette = getAvatarColors(String(user.id ?? name));

    return {
      id: String(user.id ?? entry.user_id ?? entry.id ?? idx),
      name,
      initials: getInitials(name),
      avatarBg: palette.bg,
      avatarColor: palette.color,
      team: normalizeAdminTeam(
        teamObj.name ?? entry.team_name ?? entry.team ?? fallbackTeam
      ),
      room: String(room.name ?? entry.room_name ?? "Main Office"),
      statusText: isInCall ? "In a call" : isAway ? "Away" : "Available",
      statusDotColor: isInCall ? "#F59E0B" : isAway ? "#94A3B8" : "#10B981",
    };
  });
}