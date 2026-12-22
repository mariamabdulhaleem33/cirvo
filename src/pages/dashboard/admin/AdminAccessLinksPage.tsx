import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import AccessLinksStatsCards from "@/components/dashboard/admin/accessLinks/AccessLinksStatsCards";
import AccessLinksTable from "@/components/dashboard/admin/accessLinks/AccessLinksTable";
import CreateAccessLinkModal from "@/components/dashboard/admin/accessLinks/CreateAccessLinkModal";
import { INITIAL_ACCESS_LINKS } from "@/constants/dashboard/admin/accessLinksData";
import type {
  AccessLinkRecord,
  CreateAccessLinkPayload,
} from "@/types/dashboard/admin/accessLinks";
import Btn from "@/components/ui/Btn";
import { useSettings } from "@/context/SettingsContext";

export default function AdminAccessLinksPage() {
  const { t } = useSettings();
  const [links, setLinks] = useState<AccessLinkRecord[]>(INITIAL_ACCESS_LINKS);
  const [createOpen, setCreateOpen] = useState(false);

  const stats = useMemo(() => {
    const activeCount = links.filter((l) => l.status === "active").length;
    const revokedCount = 4 + links.filter((l) => l.status === "revoked").length;
    return { activeCount, guestsThisMonth: 27, revokedCount };
  }, [links]);

  const handleRevoke = (id: string) => {
    setLinks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "revoked" } : item,
      ),
    );
  };

  const handleCreate = (payload: CreateAccessLinkPayload) => {
    const slug = Math.random().toString(36).slice(2, 6);
    const created: AccessLinkRecord = {
      id: `lnk-${Date.now()}`,
      url: `cirvo.app/g/${slug}`,
      type: payload.type,
      destination: payload.destination,
      expiresLabel: payload.expiresIn,
      usageLabel:
        payload.expiresIn === "Never expires" ? "—" : `0 / ${payload.maxUses}`,
      status: "active",
    };
    setLinks((prev) => [created, ...prev]);
  };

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
        />
      </div>
    </section>
  );
}
