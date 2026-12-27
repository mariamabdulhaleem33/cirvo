import type { ApiMembership, ApiTeam } from "@/types/api";
import { teamsService } from "@/services/directory.service";
import { noop } from "@/lib/utils";
import type { PendingStudentTeam, TeamAssignmentOutcome } from "./types";
import { studentCreateErrorDetail } from "./errors";
import { normalizeStudentPhone, samePhoneNumber } from "./phone";

function teamMemberIds(team: ApiTeam | undefined | null): string[] | null {
  if (!team || !Array.isArray(team.members)) return null;
  const ids: string[] = [];
  for (const item of team.members as unknown[]) {
    if (typeof item === "string" && item) {
      ids.push(item);
    } else if (
      item &&
      typeof item === "object" &&
      "id" in item &&
      typeof (item as { id?: unknown }).id === "string"
    ) {
      ids.push((item as { id: string }).id);
    }
  }
  return ids;
}

export async function assignMemberToTeamSafely(
  orgId: string,
  teamId: string | undefined,
  membershipId: string,
  knownTeamMemberIds?: string[],
): Promise<TeamAssignmentOutcome> {
  if (!teamId) return { status: "skipped" };
  if (!membershipId) return { status: "failed", reason: null };

  try {
    const detail = await teamsService.get(orgId, teamId);
    const freshIds = teamMemberIds(detail.data);
    const baseIds =
      freshIds ??
      (Array.isArray(knownTeamMemberIds)
        ? Array.from(new Set(knownTeamMemberIds.filter(Boolean)))
        : null);

    if (!baseIds) return { status: "failed", reason: null };

    const memberIds = Array.from(new Set([...baseIds, membershipId]));
    await teamsService.update(orgId, teamId, { member_ids: memberIds });
    return { status: "assigned" };
  } catch (error) {
    return { status: "failed", reason: studentCreateErrorDetail(error) };
  }
}

const PENDING_TEAM_PREFIX = "cirvo_pending_student_team_v1:";

const PENDING_TEAM_MAX_AGE_MS = 14 * 86400000;

function pendingStorageKey(orgId: string): string {
  return `${PENDING_TEAM_PREFIX}${orgId}`;
}

export function readPendingStudentTeams(
  orgId: string,
  now = Date.now(),
): PendingStudentTeam[] {
  if (!orgId || typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(pendingStorageKey(orgId));
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is PendingStudentTeam =>
          Boolean(
            item &&
              typeof item === "object" &&
              typeof (item as PendingStudentTeam).phone === "string" &&
              typeof (item as PendingStudentTeam).teamId === "string",
          ),
      )
      .filter(
        (item) =>
          typeof item.createdAt !== "number" ||
          now - item.createdAt <= PENDING_TEAM_MAX_AGE_MS,
      );
  } catch {
    return [];
  }
}

export function addPendingStudentTeam(
  orgId: string,
  entry: Omit<PendingStudentTeam, "createdAt">,
): boolean {
  if (!orgId || typeof window === "undefined") return false;
  try {
    const nextPhone = normalizeStudentPhone(entry.phone);
    const now = Date.now();
    const current = readPendingStudentTeams(orgId, now).filter(
      (item) => !samePhoneNumber(item.phone, nextPhone),
    );
    current.push({
      phone: nextPhone,
      teamId: entry.teamId,
      studentName: entry.studentName,
      ...(entry.teamName ? { teamName: entry.teamName } : {}),
      createdAt: now,
    });
    window.localStorage.setItem(pendingStorageKey(orgId), JSON.stringify(current));
    return true;
  } catch {
    return false;
  }
}

export function removePendingStudentTeam(
  orgId: string,
  phone: string,
): void {
  if (!orgId || typeof window === "undefined") return;
  try {
    const next = readPendingStudentTeams(orgId).filter(
      (item) => !samePhoneNumber(item.phone, phone),
    );
    if (next.length) {
      window.localStorage.setItem(pendingStorageKey(orgId), JSON.stringify(next));
    } else {
      window.localStorage.removeItem(pendingStorageKey(orgId));
    }
  } catch {
      noop();
    }
}

export function findMemberForPendingTeam(
  pending: PendingStudentTeam,
  members: ApiMembership[],
): ApiMembership | undefined {
  return members.find(
    (m) =>
      m.status !== "deactivated" &&
      samePhoneNumber(m.user?.phone, pending.phone),
  );
}
