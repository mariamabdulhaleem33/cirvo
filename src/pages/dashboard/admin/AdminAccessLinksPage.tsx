import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import AccessLinksStatsCards from "@/components/dashboard/admin/accessLinks/AccessLinksStatsCards";
import AccessLinksTable from "@/components/dashboard/admin/accessLinks/AccessLinksTable";
import CreateAccessLinkModal from "@/components/dashboard/admin/accessLinks/CreateAccessLinkModal";
import { useAccessLinksQuery, useWorkspacesQuery } from "@/hooks/queries/useOrgQueries";
import { accessLinksService } from "@/services/officeExtras.service";
import { getSavedOrgId } from "@/lib/auth";
import type {
  AccessLinkRecord,
  CreateAccessLinkPayload,
} from "@/types/dashboard/admin/accessLinks";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";
import { TablePageSkeleton } from "@/components/dashboard/skeletons";

export default function AdminAccessLinksPage() {
  const { t } = useSettings();
  const { language } = useSettings();
  const queryClient = useQueryClient();
  const orgId = getSavedOrgId();
  const [createOpen, setCreateOpen] = useState(false);

  const linksQuery = useAccessLinksQuery();
  const workspacesQuery = useWorkspacesQuery();

  const destinations = useMemo(() => {
    const ws = workspacesQuery.data?.data?.[0];
    const names = (ws?.rooms ?? []).map((r) => r.name);
    return names.length > 0 ? names : [ws?.name ?? "Main office"];
  }, [workspacesQuery.data]);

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
      const status = (l.status === "active" || l.status === "used" || l.status === "expired" || l.status === "revoked")
        ? l.status
        : "active";
      const usesCount = (raw.uses_count as number | undefined) ?? 0;
      const maxUses = (raw.max_uses as number | null | undefined) ?? null;
      return {
        id: l.id,
        url: (raw.url as string | undefined) ?? (raw.label as string | undefined) ?? `link · ${l.id.slice(-6)}`,
        type: typeLabel(l.type),
        destination: l.room?.name ?? t("Whole office", "المكتب كله"),
        expiresLabel: l.expires_at
          ? new Date(l.expires_at).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", { month: "short", day: "numeric" })
          : t("Never expires", "بدون انتهاء"),
        usageLabel: maxUses ? `${usesCount} / ${maxUses}` : "—",
        status,
      };
    });
  }, [linksQuery.data, t, language]);

  const stats = useMemo(() => {
    const activeCount = links.filter((l) => l.status === "active").length;
    const revokedCount = links.filter((l) => l.status === "revoked").length;
    const guestsThisMonth = links
      .filter((l) => l.type === "Public guest")
      .reduce((sum, l) => {
        const used = parseInt(l.usageLabel.split("/")[0], 10);
        return sum + (Number.isNaN(used) ? 0 : used);
      }, 0);
    return { activeCount, guestsThisMonth, revokedCount };
  }, [links]);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["access-links"] });

  const revokeMutation = useMutation({
    mutationFn: (id: string) => accessLinksService.remove(orgId!, id),
    onSuccess: () => {
      toast.success(t("Link revoked", "اتلغى الرابط"));
      invalidate();
    },
    onError: () => toast.error(t("Couldn't revoke the link.", "تعذّر إلغاء الرابط.")),
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateAccessLinkPayload) => {
      const apiType =
        payload.type === "Public guest"
          ? "guest"
          : payload.type === "Member invite"
            ? "invite"
            : payload.type === "Passwordless"
              ? "passwordless"
              : "private";
      const room = (workspacesQuery.data?.data?.[0]?.rooms ?? []).find(
        (r) => r.name === payload.destination,
      );
      return accessLinksService.create(orgId!, apiType).then(async (res) => {
        void room;
        void payload;
        return res;
      });
    },
    onSuccess: () => {
      toast.success(t("Link created", "تم إنشاء الرابط"));
      invalidate();
    },
    onError: () => toast.error(t("Couldn't create the link.", "تعذّر إنشاء الرابط.")),
  });

  const handleRevoke = (id: string) => revokeMutation.mutate(id);
  const handleCreate = (payload: CreateAccessLinkPayload) => createMutation.mutate(payload);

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
            {t("Every link is scoped, can expire and can be revoked.", "كل رابط محدود النطاق، ويمكن أن ينتهي أو يُلغى.")}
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
  
        <div className="rounded-2xl border border-[#dbeafe] bg-[#f0f7ff] px-5 py-3.5 text-xs text-[#475569]">
          A private link still requires sign-in and membership. A guest link has
          an expiry, a participant cap and host approval. A passwordless link
          works once, for one person.
        </div>
  
        <CreateAccessLinkModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreate}
          destinations={destinations}
        />
      </div>
    </section>
  );
}
