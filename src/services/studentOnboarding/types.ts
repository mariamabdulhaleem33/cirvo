import type { ApiMembership } from "@/types/api";

export type StudentOnboardingMode = "invite_link" | "direct_member";

export type TeamAssignmentOutcome =
  | { status: "skipped" }
  | { status: "assigned" }
  | { status: "pending_acceptance" }
  | { status: "failed"; reason: string | null };

export type StudentLinkOutcome =
  | {
      status: "created";
      kind: "invite" | "passwordless";
      url: string;
      expiresAt: string | null;
    }
  | {
      status: "unavailable";
      reason: string | null;
      httpStatus?: number;
    };

export interface AddStudentOnboardingInput {
  orgId: string;
  name: string;
  phone: string;
  mode: StudentOnboardingMode;
  teamId?: string;
  teamName?: string;

  knownTeamMemberIds?: string[];
}

export interface StudentOnboardingResult {
  mode: StudentOnboardingMode;
  name: string;
  phone: string;

  membership: ApiMembership | null;

  existingMemberFallback: boolean;
  link: StudentLinkOutcome;
  team: TeamAssignmentOutcome;
}

export interface PendingStudentTeam {
  phone: string;
  teamId: string;
  studentName: string;
  teamName?: string;
  createdAt: number;
}
