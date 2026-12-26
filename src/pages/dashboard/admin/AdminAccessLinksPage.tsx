import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import AccessLinksStatsCards from "@/components/dashboard/admin/accessLinks/AccessLinksStatsCards";
import AccessLinksTable from "@/components/dashboard/admin/accessLinks/AccessLinksTable";
import CreateAccessLinkModal, {
  type MemberOption,
  type RoomOption,
} from "@/components/dashboard/admin/accessLinks/CreateAccessLinkModal";
import {
  useAccessLinksQuery,
  useMembersQuery,
  useWorkspaceQuery,
  useWorkspacesQuery,
} from "@/hooks/queries/useOrgQueries";
import { accessLinksService } from "@/services/officeExtras.service";
import { getSavedOrgId } from "@/lib/auth";
import type {
  AccessLinkRecord,
  CreateAccessLinkPayload,
} from "@/types/dashboard/admin/accessLinks";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

/** expiresIn choice → expires_in_minutes (null = never, private links only). */
const EXPIRY_MINUTES: Record<string, number | null> = {
  "15m": 15,
  "1h": 60,
  "1d": 1440,
  "7d": 10080,
  "30d": 43200,
  never: null,
};

export default function AdminAccessLinksPage() {
  const { t } = useSettings();
  const { language } = useSettings();
  const queryClient = useQueryClient();
  const orgId = getSavedOrgId();
  const [createOpen, setCreateOpen] = useState(false);

  const linksQuery = useAccessLinksQuery();
  const workspacesQuery = useWorkspacesQuery();

  // Rooms come from the first workspace's details (list endpoint has no rooms).
  const firstWorkspaceId = workspacesQuery.data?.data?.[0]?.id ?? null;
  const workspaceQuery = useWorkspaceQuery(firstWorkspaceId);

  const rooms = useMemo<RoomOption[]>(() => {
    const list = workspaceQuery.data?.data?.rooms ?? [];
    return list.map((r) => ({
      id: r.id,
      name: r.name,
      guestsAllowed: Boolean(
        (r as { guests_allowed?: boolean }).guests_allowed,
      ),
    }));
  }, [workspaceQuery.data]);

  const membersQuery = useMembersQuery();
  const members = useMemo<MemberOption[]>(() => {
    return (membersQuery.data?.data ?? [])
      .filter((m) => m.status !== "suspended")
      .map((m) => ({
        id: m.id,
        name: m.user?.name ?? m.id,
        role: m.role,
      }));
  }, [membersQuery.data]);

  const links = useMemo<AccessLinkRecord[]>(() => {
    const typeLabel = (type?: string): AccessLinkRecord["type"] =>
      type === "guest"
        ? "Public guest"
        : type === "invite"
          ? "Member invite"
          : type === "passwordless"
            ? "Passwordless"
            : "Private space";

    return (linksQuery.data?.data ?? []).map((l) => {
      const raw = l as Record<string, unknown>;
      const status: AccessLinkRecord["status"] =
        l.status === "used" || l.status === "expired" || l.status === "revoked"
          ? l.status
          : "active";
      const usesCount =
        typeof raw.uses_count === "number" ? raw.uses_count : 0;
      const maxUses =
        typeof raw.max_uses === "number" ? (raw.max_uses as number) : null;
      const userName = (l.user as { name?: string } | null | undefined)?.name;

      return {
        id: l.id,
        // The list endpoint never returns the URL/token — show the label.
        label:
          l.label?.trim() ||
          userName ||
          (l.phone ?? "") ||
          `${l.type ?? "link"} · ${l.id.slice(-6)}`,
        type: typeLabel(l.type),
        destination:
          l.room?.name ??
          (l.type === "invite" ? (l.phone ?? "—") : null) ??
          (l.type === "passwordless" ? (userName ?? "—") : null) ??
          t("Whole office", "المكتب كله"),
        expiresLabel: l.expires_at
          ? new Date(l.expires_at).toLocaleDateString(
              language === "ar" ? "ar-EG" : "en-US",
              { month: "short", day: "numeric", year: "numeric" },
            )
          : t("Never expires", "بدون انتهاء"),
        usageLabel: maxUses ? `${usesCount} / ${maxUses}` : `${usesCount}`,
        status,
      };
    });
  }, [linksQuery.data, t, language]);

  const stats = useMemo(() => {
    const activeCount = links.filter((l) => l.status === "active").length;
    const revokedCount = links.filter((l) => l.status === "revoked").length;
    const now = new Date();
    const guestsThisMonth = (linksQuery.data?.data ?? [])
      .filter((l) => {
        if (l.type !== "guest" || !l.created_at) return false;
        const created = new Date(l.created_at);
        return (
          created.getFullYear() === now.getFullYear() &&
          created.getMonth() === now.getMonth()
        );
      })
      .reduce((sum, l) => {
        const uses = (l as Record<string, unknown>).uses_count;
        return sum + (typeof uses === "number" ? uses : 0);
      }, 0);
    return { activeCount, guestsThisMonth, revokedCount };
  }, [links, linksQuery.data]);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["access-links"] });

  const revokeMutation = useMutation({
    mutationFn: (id: string) => accessLinksService.remove(orgId!, id),
    onSuccess: () => {
      toast.success(t("Link revoked", "تم إلغاء الرابط"));
      invalidate();
    },
    onError: () =>
      toast.error(t("Couldn't revoke the link.", "تعذّر إلغاء الرابط.")),
  });

  const createLink = async (
    payload: CreateAccessLinkPayload,
  ): Promise<string | null> => {
    const expiryMinutes = EXPIRY_MINUTES[payload.expiresIn];
    let body: Record<string, unknown>;

    switch (payload.type) {
      case "Public guest":
        body = {
          type: "guest",
          label: payload.label || null,
          room_id: payload.roomId,
          max_uses: payload.maxUses ?? 20,
          requires_approval: payload.requiresApproval,
          permissions: payload.permissions,
          ...(expiryMinutes ? { expires_in_minutes: expiryMinutes } : {}),
        };
        break;
      case "Member invite":
        body = {
          type: "invite",
          label: payload.label || null,
          phone: payload.phone,
          role: payload.role,
        };
        break;
      case "Passwordless":
        body = {
          type: "passwordless",
          label: payload.label || null,
          membership_id: payload.membershipId,
          ...(expiryMinutes ? { expires_in_minutes: expiryMinutes } : {}),
        };
        break;
      default:
        body = {
          type: "private",
          label: payload.label || null,
          room_id: payload.roomId,
          // private links may never expire: explicit null expires_at
          ...(expiryMinutes
            ? { expires_in_minutes: expiryMinutes }
            : { expires_at: null }),
        };
    }

    try {
      const res = await accessLinksService.create(orgId!, body);
      toast.success(t("Link created", "تم إنشاء الرابط"));
      invalidate();
      return res.meta?.url ?? null;
    } catch (err) {
      const serverMsg = (
        err as { response?: { data?: { message?: string } } }
      )?.response?.data?.message;
      toast.error(serverMsg ?? t("Couldn't create the link.", "تعذّر إنشاء الرابط."));
      return null;
    }
  };

  const handleRevoke = (id: string) => revokeMutation.mutate(id);

  if (linksQuery.isLoading) {
    return <TablePageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
            {t("Access links", "روابط الوصول")}
          </h1>
          <p className="text-sm text-text-sub">
            {t(
              "Every link is scoped, can expire and can be revoked.",
              "كل رابط محدود النطاق، ويمكن أن ينتهي أو يُلغى.",
            )}
          </p>
        </div>
        <div className="w-full sm:w-auto sm:min-w-44">
          <Btn
            type="main"
            label={t("Create link", "أنشئ رابط")}
            ico={<Plus className="w-4 h-4" />}
            onClick={() => setCreateOpen(true)}
          />
        </div>
      </div>

      <AccessLinksStatsCards {...stats} />

      <div className="min-w-0 overflow-x-auto">
        <AccessLinksTable links={links} onRevoke={handleRevoke} />

        <div className="rounded-2xl border border-[#dbeafe] bg-[#f0f7ff] px-5 py-3.5 text-xs text-[#475569] dark:border-white/10 dark:bg-white/5 dark:text-white/60">
          {t(
            "A private link still requires sign-in and membership. A guest link has an expiry, a participant cap and host approval. A passwordless link works once, for one person.",
            "الرابط الخاص يتطلب تسجيل دخول وعضوية. رابط الضيف له تاريخ انتهاء وحد أقصى للمشاركين وموافقة المضيف. الرابط بدون كلمة المرور يعمل مرة واحدة لشخص واحد.",
          )}
        </div>

        <CreateAccessLinkModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreate={createLink}
          rooms={rooms}
          members={members}
        />
      </div>
    </section>
  );
}
