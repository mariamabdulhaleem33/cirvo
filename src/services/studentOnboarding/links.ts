import type { ApiAccessLink, ApiMembership } from "@/types/api";
import { accessLinksService } from "@/services/officeExtras.service";
import { membersService } from "@/services/directory.service";
import type { StudentLinkOutcome } from "./types";
import { errorStatus, studentCreateErrorDetail } from "./errors";
import { samePhoneNumber } from "./phone";

function asNonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function extractAccessLinkUrl(
  response:
    | {
        data?: Partial<ApiAccessLink> | null;
        meta?: unknown;
      }
    | null
    | undefined,
  origin: string = typeof window !== "undefined" ? window.location.origin : "",
): string | null {
  if (!response) return null;
  const meta: Record<string, unknown> =
    response.meta &&
    typeof response.meta === "object" &&
    !Array.isArray(response.meta)
      ? (response.meta as Record<string, unknown>)
      : {};
  const data = (response.data ?? {}) as Record<string, unknown>;

  const metaUrl =
    asNonEmptyString(meta.url) ??
    asNonEmptyString(meta.invite_url) ??
    asNonEmptyString(meta.invitation_url);
  const dataUrl =
    asNonEmptyString(data.url) ??
    asNonEmptyString(data.invite_url) ??
    asNonEmptyString(data.invitation_url);
  const urlCandidate = metaUrl ?? dataUrl;

  if (urlCandidate) {
    if (/^https?:\/\//i.test(urlCandidate)) return urlCandidate;
    const base = origin.replace(/\/+$/, "");
    return urlCandidate.startsWith("/")
      ? `${base}${urlCandidate}`
      : `${base}/${urlCandidate}`;
  }

  const token = asNonEmptyString(meta.token) ?? asNonEmptyString(data.token);
  if (token) {
    const base = origin.replace(/\/+$/, "");
    return `${base}/l/${encodeURIComponent(token)}`;
  }

  return null;
}

function linkOutcomeFromResponse(res: {
  data?: ApiAccessLink | null;
  meta?: unknown;
}, kind: "invite" | "passwordless"): StudentLinkOutcome {
  const url = extractAccessLinkUrl(res);
  if (url) {
    return {
      status: "created",
      kind,
      url,
      expiresAt: res.data?.expires_at ?? null,
    };
  }
  return { status: "unavailable", reason: null, httpStatus: 201 };
}

async function createStudentInviteLink(
  orgId: string,
  input: { name: string; phone: string; label?: string },
): Promise<StudentLinkOutcome> {
  const label = (
    input.label?.trim() || `Student invite — ${input.name.trim()}`
  ).slice(0, 120);
  try {
    const res = await accessLinksService.create(orgId, {
      type: "invite",
      label,
      name: input.name.trim().slice(0, 120),
      phone: input.phone,
      role: "student",
    });
    return linkOutcomeFromResponse(res, "invite");
  } catch (error) {
    return {
      status: "unavailable",
      reason: studentCreateErrorDetail(error),
      httpStatus: errorStatus(error),
    };
  }
}

export async function createPasswordlessAccessLink(
  orgId: string,
  membershipId: string,
  label?: string,
): Promise<StudentLinkOutcome> {
  try {
    const res = await accessLinksService.create(orgId, {
      type: "passwordless",
      label: (label?.trim() || "Student quick sign-in").slice(0, 120),
      membership_id: membershipId,
    });
    return linkOutcomeFromResponse(res, "passwordless");
  } catch (error) {
    return {
      status: "unavailable",
      reason: studentCreateErrorDetail(error),
      httpStatus: errorStatus(error),
    };
  }
}

async function findMemberByPhone(
  orgId: string,
  phone: string,
): Promise<ApiMembership | null> {
  const isMatch = (m: ApiMembership) =>
    m.status !== "deactivated" && samePhoneNumber(m.user?.phone, phone);

  try {
    const searched = await membersService.list(orgId, { search: phone });
    const found = (searched.data ?? []).find(isMatch);
    if (found) return found;

    const all = await membersService.list(orgId);
    return (all.data ?? []).find(isMatch) ?? null;
  } catch {
    return null;
  }
}

export async function activateStudentMembership(
  orgId: string,
  membershipId: string,
  reason = "Activated by admin from Students page",
): Promise<ApiMembership> {
  const res = await membersService.update(orgId, membershipId, {
    status: "active",
    reason: reason.slice(0, 500),
  });
  return res.data;
}

export async function issueStudentLinkWithFallback(
  orgId: string,
  input: { name: string; phone: string; membershipId?: string | null },
): Promise<{
  link: StudentLinkOutcome;
  membership: ApiMembership | null;
  fallback: boolean;
}> {
  if (input.membershipId) {
    const link = await createPasswordlessAccessLink(
      orgId,
      input.membershipId,
      `Student sign-in — ${input.name.trim()}`,
    );
    return { link, membership: null, fallback: true };
  }

  const inviteLink = await createStudentInviteLink(orgId, {
    name: input.name,
    phone: input.phone,
  });
  if (inviteLink.status === "created") {
    return { link: inviteLink, membership: null, fallback: false };
  }

  if (inviteLink.httpStatus === 422) {
    const existing = await findMemberByPhone(orgId, input.phone);
    if (existing) {
      const link = await createPasswordlessAccessLink(
        orgId,
        existing.id,
        `Student sign-in — ${existing.user?.name?.trim() || input.name.trim()}`,
      );
      return { link, membership: existing, fallback: true };
    }
  }

  return { link: inviteLink, membership: null, fallback: false };
}
