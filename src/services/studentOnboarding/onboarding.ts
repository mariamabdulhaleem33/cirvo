import { membersService } from "@/services/directory.service";
import type { AddStudentOnboardingInput, StudentOnboardingResult, TeamAssignmentOutcome } from "./types";
import { normalizeStudentPhone } from "./phone";
import { addPendingStudentTeam, assignMemberToTeamSafely } from "./teamQueue";
import { createPasswordlessAccessLink, issueStudentLinkWithFallback } from "./links";

export async function addStudentWithOnboarding(
  input: AddStudentOnboardingInput,
): Promise<StudentOnboardingResult> {
  const name = input.name.trim().slice(0, 120);
  const phone = normalizeStudentPhone(input.phone);
  if (!input.orgId) throw new Error("Missing organization id.");

  if (input.mode === "direct_member") {
    const created = await membersService.create(input.orgId, {
      name,
      phone,
      role: "student",
    });
    const membership = created.data;
    const memberLabel = `Student sign-in — ${name}`;

    const [team, link] = await Promise.all([
      assignMemberToTeamSafely(
        input.orgId,
        input.teamId,
        membership?.id,
        input.knownTeamMemberIds,
      ),
      createPasswordlessAccessLink(input.orgId, membership?.id, memberLabel),
    ]);

    return {
      mode: "direct_member",
      name: membership?.user?.name || name,
      phone: membership?.user?.phone || phone,
      membership: membership ?? null,
      existingMemberFallback: false,
      link,
      team,
    };
  }

  const { link, membership, fallback } = await issueStudentLinkWithFallback(
    input.orgId,
    { name, phone },
  );
  const existingMembership = membership ?? null;

  let team: TeamAssignmentOutcome;
  if (!input.teamId) {
    team = { status: "skipped" };
  } else if (existingMembership?.id) {

    team = await assignMemberToTeamSafely(
      input.orgId,
      input.teamId,
      existingMembership.id,
      input.knownTeamMemberIds,
    );
  } else if (link.status === "created") {

    const saved = addPendingStudentTeam(input.orgId, {
      phone,
      teamId: input.teamId,
      studentName: name,
      ...(input.teamName ? { teamName: input.teamName } : {}),
    });
    team = saved
      ? { status: "pending_acceptance" }
      : { status: "failed", reason: null };
  } else {
    team = { status: "failed", reason: null };
  }

  return {
    mode: "invite_link",
    name: existingMembership?.user?.name || name,
    phone: existingMembership?.user?.phone || phone,
    membership: existingMembership,
    existingMemberFallback: fallback,
    link,
    team,
  };
}

export function buildWhatsAppShareUrl(
  phone: string,
  message: string,
): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
