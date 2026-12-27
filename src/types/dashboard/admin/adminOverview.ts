export type TeamFilter = "all" | (string & {});
export type DatePreset = "today" | "yesterday" | "custom";

type AdminTeamName = string;

export interface TeamKpiSnapshot {
  expectedTotal: number;
  presentNow: number;
  onTime: number;
  onTimeCount: number;
  late: number;
  lateCount: number;
  absent: number;
  absentCount: number;
  excused: number;

  pendingVerification: number;

  pendingReview: number;
  onTimeRatePct: number | null;
  onTimeDeltaPct: number | null;
  lateDelta: number | null;
  connectedSeconds: number;
}

export interface AttendanceContactRow {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  phone: string;
  teamId?: string;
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
  teamId?: string;
  team: AdminTeamName;
  status: string;
  date?: string;
  requestedAt?: string;
  reason?: string;
  note: string;
  badgeLabel: string;
  badgeBg: string;
  badgeColor: string;
  attendanceId: string | null;
  attendanceStatus?: string;
  scheduleName?: string;
  startsAt?: string;
  endsAt?: string;
  requesterRole?: string;
}

export interface LiveOfficeMember {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  teamId?: string;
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
  membersCount?: number;
}

export interface OverviewDashboardAdapted {

  expectedTotal: number | null;
  presentNow: number;
  onTimeCount: number;
  lateCount: number;
  absentCount: number;
  excusedCount: number;
  pendingReview: number;
  onTimeRatePct: number | null;
  onTimeDeltaPct: number | null;
  lateDelta: number | null;
  connectedSeconds: number;
  punctualitySeries: PunctualityDayBar[];
  teamsCompared: TeamComparisonItem[];
}

interface OverviewMemberInfo {
  membershipId: string;
  userId?: string;
  name: string;
  phone: string;
  teamId?: string;
  team: string;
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

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asArray(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.filter((item): item is Record<string, unknown> => Boolean(asRecord(item)))
    : [];
}

function finiteNumber(...values: unknown[]): number | null {
  for (const value of values) {
    if (value === null || value === undefined || value === "") continue;
    const number = Number(value);
    if (Number.isFinite(number)) return number;
  }
  return null;
}

function numberOrZero(...values: unknown[]): number {
  return finiteNumber(...values) ?? 0;
}

function normalizeAdminTeam(rawTeam: unknown): AdminTeamName {
  return String(rawTeam ?? "").trim() || "No team";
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
  const obj = asRecord(raw);
  if (!obj) return [];
  if (Array.isArray(obj.data)) return obj.data as T[];
  if (Array.isArray(obj.items)) return obj.items as T[];
  return [];
}

function unwrapObject(raw: unknown): Record<string, unknown> {
  const obj = asRecord(raw);
  if (!obj) return {};
  return asRecord(obj.data) ?? obj;
}

function rawRows(raw: unknown): Record<string, unknown>[] {
  return unwrapArray<Record<string, unknown>>(raw).filter((row) => Boolean(asRecord(row)));
}

function memberInfo(
  directory: Map<string, OverviewMemberInfo>,
  ...ids: unknown[]
): OverviewMemberInfo | undefined {
  for (const id of ids) {
    if (id === null || id === undefined || id === "") continue;
    const found = directory.get(String(id));
    if (found) return found;
  }
  return undefined;
}

function explicitTeam(row: Record<string, unknown>) {
  const teamObject = asRecord(row.team);
  return {
    id: String(teamObject?.id ?? row.team_id ?? "") || undefined,
    name:
      teamObject?.name ??
      row.team_name ??
      (typeof row.team === "string" ? row.team : undefined),
  };
}

function buildMemberDirectory(rawMembers: unknown): Map<string, OverviewMemberInfo> {
  const directory = new Map<string, OverviewMemberInfo>();
  for (const membership of rawRows(rawMembers)) {
    const user = asRecord(membership.user) ?? membership;
    const membershipId = String(membership.id ?? membership.membership_id ?? "");
    const userId = String(user.id ?? membership.user_id ?? "") || undefined;
    const teams = asArray(membership.teams);
    const singleTeam = asRecord(membership.team);
    const team = teams[0] ?? singleTeam;
    const info: OverviewMemberInfo = {
      membershipId: membershipId || userId || "",
      userId,
      name: String(user.name ?? membership.name ?? "Member"),
      phone: String(user.phone ?? membership.phone ?? ""),
      teamId: String(team?.id ?? membership.team_id ?? "") || undefined,
      team: normalizeAdminTeam(team?.name ?? membership.team_name),
    };
    if (!info.membershipId && !userId) continue;
    if (info.membershipId) directory.set(info.membershipId, info);
    if (userId) directory.set(userId, info);
  }
  return directory;
}

export function countOverviewMembers(rawMembers: unknown, selectedTeam: TeamFilter = "all"): number {
  const raw = asRecord(rawMembers);
  const rows = rawRows(rawMembers);
  if (selectedTeam === "all") {
    const total = finiteNumber(asRecord(raw?.meta)?.total);
    if (total !== null) return total;
    return new Set(rows.map((row) => String(row.id ?? row.user_id ?? ""))).size;
  }
  return new Set(
    rows
      .filter((membership) => {
        const team = asArray(membership.teams)[0] ?? asRecord(membership.team);
        return String(team?.id ?? membership.team_id ?? "") === selectedTeam;
      })
      .map((row) => String(row.id ?? row.user_id ?? "")),
  ).size;
}

export function matchesOverviewTeam(
  item: { teamId?: string; team: string },
  selectedTeam: TeamFilter,
  selectedTeamName?: string | null,
): boolean {
  if (selectedTeam === "all") return true;
  return item.teamId === selectedTeam || Boolean(selectedTeamName && item.team === selectedTeamName);
}

export function adaptTeams(raw: unknown): OverviewTeamOption[] {
  return rawRows(raw)
    .map((team) => ({
      id: String(team.id ?? team.uuid ?? ""),
      name: String(team.name ?? team.title ?? "Unnamed Team"),
      membersCount: finiteNumber(team.members_count) ?? undefined,
    }))
    .filter((team) => Boolean(team.id));
}

export function adaptDashboard(raw: unknown): OverviewDashboardAdapted {
  const dashboard = unwrapObject(raw);
  const totals = asRecord(dashboard.totals) ?? asRecord(dashboard.counts) ?? dashboard;

  const onTimeCount = numberOrZero(totals.on_time, totals.onTimeCount, totals.onTime);
  const lateCount = numberOrZero(totals.late, totals.lateCount);
  const absentCount = numberOrZero(totals.absent, totals.absentCount);
  const excusedCount = numberOrZero(totals.excused, totals.excusedCount);
  const partialCount = numberOrZero(totals.partial, totals.partialCount);
  const presentNow = numberOrZero(
    totals.present_now,
    totals.presentNow,
    dashboard.present_now,
    dashboard.presentNow,
  );
  const pendingReview = numberOrZero(
    totals.pending_review,
    totals.pendingReview,
    dashboard.pending_review,
    dashboard.pendingReview,
  );
  const expectedTotal = finiteNumber(
    dashboard.expected_members,
    dashboard.expected_total,
    dashboard.expectedTotal,
    totals.expected_members,
    totals.expected_total,
    totals.expectedTotal,
  );

  const attended = onTimeCount + lateCount + partialCount;
  const computedRate = attended > 0 ? Math.round((onTimeCount / attended) * 100) : null;
  const onTimeRatePct = finiteNumber(
    dashboard.on_time_rate_pct,
    dashboard.onTimeRatePct,
    dashboard.punctuality_rate_pct,
    dashboard.punctuality_pct,
    totals.on_time_rate_pct,
    totals.punctuality_rate_pct,
  ) ?? computedRate;

  const seriesRaw = asArray(
    dashboard.days ?? dashboard.punctuality_14d ?? dashboard.punctualitySeries ?? dashboard.series,
  );
  const teamsRaw = asArray(
    dashboard.teams ?? dashboard.teams_compared ?? dashboard.teamsCompared,
  );

  return {
    expectedTotal,
    presentNow,
    onTimeCount,
    lateCount,
    absentCount,
    excusedCount,
    pendingReview,
    onTimeRatePct,
    onTimeDeltaPct: finiteNumber(dashboard.on_time_delta_pct, dashboard.onTimeDeltaPct),
    lateDelta: finiteNumber(dashboard.late_delta, dashboard.lateDelta),
    connectedSeconds: numberOrZero(
      totals.connected_seconds,
      totals.total_connected_seconds,
      dashboard.connected_seconds,
      dashboard.total_connected_seconds,
    ),
    punctualitySeries: seriesRaw.map((item, index) => {
      const day = asRecord(item.totals) ?? item;
      const onTime = numberOrZero(day.on_time, day.onTime);
      const late = numberOrZero(day.late);
      const absent = numberOrZero(day.absent);
      const attended = onTime + late + numberOrZero(day.partial);
      const ratePct = finiteNumber(day.rate_pct, day.ratePct, day.punctuality_rate_pct, item.value) ??
        (attended > 0 ? Math.round((onTime / attended) * 100) : 0);
      return {
        date: String(item.date ?? index),
        dayLabel: String(
          item.day_label ?? item.dayLabel ?? item.label ?? item.date ?? `D${index + 1}`,
        ),
        onTime,
        late,
        absent,
        ratePct,
      };
    }),
    teamsCompared: teamsRaw.map((team, index) => {
      const teamTotals = asRecord(team.totals) ?? team;
      return {
        teamId: String(team.team_id ?? team.id ?? index),
        team: normalizeAdminTeam(team.team_name ?? team.team ?? team.name),
        punctualPct: numberOrZero(
          team.punctual_pct,
          team.punctualPct,
          team.rate_pct,
          team.ratePct,
          teamTotals.punctuality_rate_pct,
        ),
        barGradient:
          String(team.bar_gradient ?? team.barGradient ?? "") ||
          BAR_GRADIENTS[index % BAR_GRADIENTS.length],
      };
    }),
  };
}

export function countExpectedMembers(rawAttendance: unknown): number | null {
  if (!rawAttendance) return null;
  const ids = rawRows(rawAttendance)
    .map((row) => {
      const membership = asRecord(row.membership);
      const user = asRecord(row.user) ?? asRecord(membership?.user);
      return String(membership?.id ?? row.membership_id ?? row.user_id ?? user?.id ?? "");
    })
    .filter(Boolean);
  return new Set(ids).size;
}

export function adaptAttendanceRows(
  rawAttendance: unknown,
  rawMembers: unknown,
): AttendanceContactRow[] {
  const directory = buildMemberDirectory(rawMembers);

  return rawRows(rawAttendance)
    .map((row, index): AttendanceContactRow | null => {
      const rawStatus = String(row.status ?? "").toLowerCase();
      if (rawStatus !== "late" && rawStatus !== "absent") return null;

      const membership = asRecord(row.membership) ?? {};
      const user = asRecord(row.user) ?? asRecord(membership.user) ?? {};
      const memberId = String(
        membership.id ?? row.membership_id ?? row.user_id ?? user.id ?? index,
      );
      const info = memberInfo(directory, memberId, user.id, row.user_id);
      const team = explicitTeam(row);
      const name = String(
        membership.name ?? user.name ?? row.name ?? info?.name ?? "Member",
      );
      const palette = getAvatarColors(memberId || name);

      return {
        id: String(
          row.attendance_session_id ?? row.scheduled_session_id ?? row.id ?? `${memberId}-${index}`,
        ),
        name,
        initials: getInitials(name),
        avatarBg: palette.bg,
        avatarColor: palette.color,
        phone: String(membership.phone ?? user.phone ?? row.phone ?? info?.phone ?? ""),
        teamId: team.id ?? info?.teamId,
        team: normalizeAdminTeam(team.name ?? info?.team),
        status: rawStatus,
        bucket: rawStatus,
        dateKey: String(row.local_date ?? row.date ?? "") || undefined,
      };
    })
    .filter((row): row is AttendanceContactRow => row !== null);
}

export function adaptCorrectionRequests(
  raw: unknown,
  rawMembers: unknown,
): ReviewItem[] {
  const directory = buildMemberDirectory(rawMembers);

  return rawRows(raw).map((item, index) => {
    const requestedBy = asRecord(item.requested_by) ?? {};
    const attendance =
      asRecord(item.attendance) ?? asRecord(item.attendance_session) ?? {};
    const attendanceMembership = asRecord(attendance.membership) ?? {};
    const requesterMembership = asRecord(item.membership) ?? {};
    const requesterId = String(
      attendanceMembership.id ?? requestedBy.id ?? requesterMembership.id ?? item.membership_id ?? index,
    );
    const info = memberInfo(
      directory,
      requesterId,
      requestedBy.id,
      requesterMembership.id,
      item.user_id,
    );
    const team = explicitTeam(item);
    const name = String(
      attendanceMembership.name ??
        requestedBy.name ??
        requesterMembership.name ??
        item.member_name ??
        info?.name ??
        "Member",
    );
    const rawStatus = String(item.status ?? "pending").toLowerCase();
    const palette = getAvatarColors(String(item.id ?? name));

    const badge =
      rawStatus === "applied" || rawStatus === "approved"
        ? { badgeLabel: "Applied", badgeBg: "#ECFDF5", badgeColor: "#065F46" }
        : rawStatus === "dismissed" || rawStatus === "rejected"
          ? { badgeLabel: "Dismissed", badgeBg: "#F1F5F9", badgeColor: "#475569" }
          : { badgeLabel: "Pending", badgeBg: "#FEF3C7", badgeColor: "#92400E" };

    return {
      id: String(item.id ?? index),
      name,
      initials: getInitials(name),
      avatarBg: palette.bg,
      avatarColor: palette.color,
      teamId: team.id ?? info?.teamId,
      team: normalizeAdminTeam(team.name ?? info?.team),
      status: rawStatus,
      date: String(attendance.local_date ?? attendance.date ?? item.requested_date ?? "") || undefined,
      requestedAt: String(item.created_at ?? "") || undefined,
      reason: String(item.reason ?? "") || undefined,
      note: String(item.reason ?? item.note ?? ""),
      attendanceId:
        String(
          attendance.id ?? attendance.attendance_session_id ?? item.attendance_session_id ?? "",
        ) || null,
      attendanceStatus: String(attendance.status ?? "") || undefined,
      scheduleName: String(attendance.schedule_name ?? "") || undefined,
      startsAt: String(attendance.starts_at ?? "") || undefined,
      endsAt: String(attendance.ends_at ?? "") || undefined,
      requesterRole: String(requestedBy.role ?? requesterMembership.role ?? "") || undefined,
      ...badge,
    };
  });
}

export function adaptPresenceMembers(
  raw: unknown,
  rawMembers: unknown,
): LiveOfficeMember[] {
  const directory = buildMemberDirectory(rawMembers);

  return rawRows(raw).map((entry, index) => {
    const membership = asRecord(entry.membership) ?? {};
    const user = asRecord(entry.user) ?? membership;
    const place = asRecord(entry.place) ?? {};
    const room = asRecord(place.room) ?? {};
    const team = explicitTeam(entry);
    const memberId = String(membership.id ?? user.id ?? entry.user_id ?? entry.id ?? index);
    const info = memberInfo(directory, memberId, user.id, entry.user_id);
    const name = String(membership.name ?? user.name ?? entry.name ?? info?.name ?? "Member");
    const rawStatus = String(entry.presence ?? entry.status ?? "online").toLowerCase();
    const placeStatus = String(place.status ?? "").toLowerCase();
    const isInCall = Boolean(place.in_conversation) || placeStatus === "in_conversation";
    const isAway = rawStatus === "away" || placeStatus === "away" || placeStatus === "break";
    const palette = getAvatarColors(memberId || name);

    return {
      id: memberId,
      name,
      initials: getInitials(name),
      avatarBg: palette.bg,
      avatarColor: palette.color,
      teamId: team.id ?? info?.teamId,
      team: normalizeAdminTeam(team.name ?? info?.team),
      room: String(room.name ?? entry.room_name ?? "—"),
      statusText: isInCall ? "In a call" : isAway ? "Away" : "Available",
      statusDotColor: isInCall ? "#F59E0B" : isAway ? "#94A3B8" : "#10B981",
    };
  });
}
