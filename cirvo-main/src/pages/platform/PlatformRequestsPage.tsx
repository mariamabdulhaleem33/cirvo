import { useMemo, useState } from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Phone,
  RefreshCw,
  ShieldX,
  User,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useSettings } from "@/context/SettingsContext";
import Btn from "@/components/ui/Btn";
import {
  useApproveOrgMutation,
  usePlatformOrgsQuery,
  useReactivateOrgMutation,
  useRejectOrgMutation,
  useSuspendOrgMutation,
} from "@/hooks/queries/usePlatformQueries";
import type { PlatformOrg, PlatformOrgStatus } from "@/services/platform.service";
import { CardListSkeleton } from "@/components/dashboard/skeletons";

type TabKey = PlatformOrgStatus;

const STATUS_META: Record<
  PlatformOrgStatus,
  { en: string; ar: string; classes: string }
> = {
  pending: {
    en: "Pending",
    ar: "قيد الانتظار",
    classes:
      "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30",
  },
  active: {
    en: "Active",
    ar: "نشطة",
    classes:
      "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30",
  },
  rejected: {
    en: "Rejected",
    ar: "مرفوضة",
    classes:
      "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 border-red-200 dark:border-red-500/30",
  },
  suspended: {
    en: "Suspended",
    ar: "موقوفة",
    classes:
      "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/15",
  },
};

const TABS: TabKey[] = ["pending", "active", "rejected", "suspended"];

function formatDate(iso: string | undefined, language: string): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString(
      language === "ar" ? "ar-EG" : "en-GB",
      { day: "numeric", month: "short", year: "numeric" },
    );
  } catch {
    return iso;
  }
}

/** Destructive-action button — same convention as DeleteDataModal. */
function DangerBtn({
  label,
  ico,
  onClick,
  disabled,
}: {
  label: string;
  ico?: React.ReactElement;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#b91c1c] text-sm font-medium text-white hover:opacity-85 transition-opacity cursor-pointer disabled:opacity-50"
    >
      {ico}
      {label}
    </button>
  );
}

export default function PlatformRequestsPage() {
  const { t, language } = useSettings();
  const [activeTab, setActiveTab] = useState<TabKey>("pending");

  const orgsQuery = usePlatformOrgsQuery();
  const approveMutation = useApproveOrgMutation();
  const rejectMutation = useRejectOrgMutation();
  const suspendMutation = useSuspendOrgMutation();
  const reactivateMutation = useReactivateOrgMutation();

  const [rejectTarget, setRejectTarget] = useState<PlatformOrg | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [confirmTarget, setConfirmTarget] = useState<{
    org: PlatformOrg;
    action: "approve" | "suspend" | "reactivate";
  } | null>(null);

  const orgs = useMemo(() => orgsQuery.data?.data ?? [], [orgsQuery.data]);

  const byStatus = useMemo(() => {
    const map: Record<TabKey, PlatformOrg[]> = {
      pending: [],
      active: [],
      rejected: [],
      suspended: [],
    };
    for (const org of orgs) {
      const key = (org.status as TabKey) in map ? (org.status as TabKey) : "pending";
      map[key].push(org);
    }
    // Newest first within each bucket.
    for (const list of Object.values(map)) {
      list.sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""));
    }
    return map;
  }, [orgs]);

  const visible = byStatus[activeTab];
  const busy =
    approveMutation.isPending ||
    rejectMutation.isPending ||
    suspendMutation.isPending ||
    reactivateMutation.isPending;

  const doApprove = async (org: PlatformOrg) => {
    try {
      await approveMutation.mutateAsync(org.id);
      toast.success(
        t(
          `${org.name} approved — they can sign in now.`,
          `تم قبول ${org.name} — يمكنهم تسجيل الدخول الآن.`,
        ),
      );
    } catch (err) {
      toast.error((err as { message?: string }).message ?? t("Approval failed.", "فشل القبول."));
    }
  };

  const doReject = async () => {
    if (!rejectTarget) return;
    const reason = rejectReason.trim();
    if (!reason) {
      toast.error(t("Write a rejection reason first.", "اكتب سبب الرفض أولًا."));
      return;
    }
    try {
      await rejectMutation.mutateAsync({ orgId: rejectTarget.id, reason });
      toast.success(t(`${rejectTarget.name} rejected.`, `تم رفض ${rejectTarget.name}.`));
      setRejectTarget(null);
      setRejectReason("");
    } catch (err) {
      toast.error((err as { message?: string }).message ?? t("Rejection failed.", "فشل الرفض."));
    }
  };

  const doConfirmAction = async () => {
    if (!confirmTarget) return;
    const { org, action } = confirmTarget;
    try {
      if (action === "approve") await doApprove(org);
      else if (action === "suspend") {
        await suspendMutation.mutateAsync(org.id);
        toast.success(t(`${org.name} suspended.`, `تم إيقاف ${org.name}.`));
      } else {
        await reactivateMutation.mutateAsync(org.id);
        toast.success(t(`${org.name} reactivated.`, `تمت إعادة تفعيل ${org.name}.`));
      }
      setConfirmTarget(null);
    } catch (err) {
      toast.error((err as { message?: string }).message ?? t("Action failed.", "فشل تنفيذ الإجراء."));
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink dark:text-white">
            {t("Company requests", "طلبات الشركات")}
          </h1>
          <p className="text-sm text-text-sub">
            {t(
              "Review self-registered companies, approve them or reject with a reason.",
              "راجِع الشركات المسجَّلة ذاتيًا، واقبلها أو ارفضها مع ذكر السبب.",
            )}
          </p>
        </div>
        <Btn
          type="secondary"
          width="w-auto"
          ico={
            <RefreshCw
              className={`w-3.5 h-3.5 ${orgsQuery.isFetching ? "animate-spin" : ""}`}
            />
          }
          LinkLabel={t("Refresh", "تحديث")}
          onClick={() => orgsQuery.refetch()}
        />
      </div>

      {/* Tabs with counts */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const meta = STATUS_META[tab];
          const active = tab === activeTab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`inline-flex items-center gap-2 h-9 px-4 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-[#4f46e5] border-[#4f46e5] text-white"
                  : "border-[#e2e8f0] dark:border-white/15 text-text-sub hover:text-text-ink dark:hover:text-white"
              }`}
            >
              {t(meta.en, meta.ar)}
              <span
                className={`min-w-5 h-5 px-1 rounded-full text-[10px] font-bold flex items-center justify-center ${
                  active ? "bg-white/20 text-white" : "bg-[#eef0ff] dark:bg-white/10 text-[#4f46e5] dark:text-[#8b9aff]"
                }`}
              >
                {byStatus[tab].length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      {orgsQuery.isLoading ? (
        <CardListSkeleton count={4} />
      ) : orgsQuery.isError ? (
        <div className="rounded-2xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 p-6 text-center text-sm text-red-600 dark:text-red-300">
          {t("Couldn't load the requests. Check your connection and try again.", "تعذّر تحميل الطلبات. تحقّق من الاتصال وحاول مجددًا.")}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-10 text-center">
          <Building2 className="w-8 h-8 mx-auto text-text-sub mb-2" />
          <p className="text-sm font-medium text-text-ink dark:text-white">
            {t("Nothing here", "لا يوجد شيء هنا")}
          </p>
          <p className="text-xs text-text-sub mt-1">
            {activeTab === "pending"
              ? t("No companies waiting for review right now.", "لا توجد شركات بانتظار المراجعة حاليًا.")
              : t("No companies with this status.", "لا توجد شركات بهذه الحالة.")}
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {visible.map((org) => {
            const meta = STATUS_META[(org.status as TabKey) in STATUS_META ? org.status : "pending"];
            return (
              <article
                key={org.id}
                className="rounded-2xl border border-[#e8ecf5] dark:border-white/10 bg-white dark:bg-bg-secondary p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-text-ink dark:text-white truncate">
                      {org.name}
                    </h3>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${meta.classes}`}
                    >
                      {t(meta.en, meta.ar)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-text-sub">
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {org.contact?.name ?? "—"}
                    </span>
                    <span className="inline-flex items-center gap-1" dir="ltr">
                      <Phone className="w-3 h-3" />
                      {org.contact?.phone ?? "—"}
                    </span>
                    {org.student_count && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {org.student_count} {t("students", "طالب")}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(org.created_at, language)}
                    </span>
                  </div>
                  {org.rejection_reason && org.status === "rejected" && (
                    <p className="text-[11px] text-red-600 dark:text-red-300">
                      {t("Reason:", "السبب:")} {org.rejection_reason}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {(org.status === "pending" || org.status === "rejected") && (
                    <Btn
                      type="main"
                      width="w-auto"
                      ico={<CheckCircle2 className="w-4 h-4" />}
                      label={t("Approve", "قبول")}
                      isLoading={approveMutation.isPending}
                      onClick={() => setConfirmTarget({ org, action: "approve" })}
                    />
                  )}
                  {org.status === "pending" && (
                    <DangerBtn
                      label={t("Reject", "رفض")}
                      ico={<XCircle className="w-4 h-4" />}
                      disabled={busy}
                      onClick={() => {
                        setRejectTarget(org);
                        setRejectReason("");
                      }}
                    />
                  )}
                  {org.status === "active" && (
                    <Btn
                      type="secondary"
                      width="w-auto"
                      ico={<ShieldX className="w-4 h-4" />}
                      LinkLabel={t("Suspend", "إيقاف")}
                      onClick={() => setConfirmTarget({ org, action: "suspend" })}
                    />
                  )}
                  {org.status === "suspended" && (
                    <Btn
                      type="main"
                      width="w-auto"
                      ico={<CheckCircle2 className="w-4 h-4" />}
                      label={t("Reactivate", "إعادة تفعيل")}
                      isLoading={reactivateMutation.isPending}
                      onClick={() => setConfirmTarget({ org, action: "reactivate" })}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Reject modal — same chrome as the dashboard modals */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-text-ink dark:text-white">
              {t("Reject", "رفض")} {rejectTarget.name}
            </h3>
            <p className="text-sm text-text-sub">
              {t(
                "The reason is saved and shown to the applicant.",
                "سيُسجَّل السبب ويظهر لمقدِّم الطلب.",
              )}
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              autoFocus
              placeholder={t("Rejection reason…", "سبب الرفض…")}
              className="w-full rounded-xl border border-[#dce3ef] dark:border-white/15 bg-white dark:bg-bg-secondary p-3 text-sm text-text-ink dark:text-white placeholder:text-text-sub focus:outline-none focus:border-[#2589f5] resize-none"
            />
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <div className="w-1/3">
                <Btn
                  type="secondary"
                  LinkLabel={t("Cancel", "إلغاء")}
                  onClick={() => setRejectTarget(null)}
                />
              </div>
              <DangerBtn
                label={
                  rejectMutation.isPending
                    ? t("Rejecting…", "جارٍ الرفض…")
                    : t("Confirm rejection", "تأكيد الرفض")
                }
                onClick={doReject}
                disabled={rejectMutation.isPending || !rejectReason.trim()}
              />
            </div>
          </div>
        </div>
      )}

      {/* Confirm modal (approve / suspend / reactivate) */}
      {confirmTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4">
          <div className="w-full max-w-sm rounded-3xl border border-[#e2e8f0] dark:border-white/15 bg-white dark:bg-bg-secondary p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-text-ink dark:text-white">
              {confirmTarget.action === "approve" &&
                t("Approve this company?", "قبول هذه الشركة؟")}
              {confirmTarget.action === "suspend" &&
                t("Suspend this company?", "إيقاف هذه الشركة؟")}
              {confirmTarget.action === "reactivate" &&
                t("Reactivate this company?", "إعادة تفعيل هذه الشركة؟")}
            </h3>
            <p className="text-sm text-text-sub">
              {confirmTarget.org.name} —{" "}
              {confirmTarget.action === "approve" &&
                t(
                  "They'll get an SMS and can sign in immediately.",
                  "ستصلهم رسالة نصية ويمكنهم تسجيل الدخول فورًا.",
                )}
              {confirmTarget.action === "suspend" &&
                t(
                  "Every member is blocked until you reactivate.",
                  "سيُمنَع جميع الأعضاء من الدخول حتى إعادة التفعيل.",
                )}
              {confirmTarget.action === "reactivate" &&
                t("Members can sign in again.", "يمكن للأعضاء تسجيل الدخول مجددًا.")}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <div className="w-1/3">
                <Btn
                  type="secondary"
                  LinkLabel={t("Cancel", "إلغاء")}
                  onClick={() => setConfirmTarget(null)}
                />
              </div>
              {confirmTarget.action === "suspend" ? (
                <Btn
                  type="secondary"
                  width="w-auto"
                  LinkLabel={busy ? t("Working…", "جارٍ التنفيذ…") : t("Confirm", "تأكيد")}
                  onClick={doConfirmAction}
                />
              ) : (
                <Btn
                  type="main"
                  width="w-auto"
                  label={busy ? t("Working…", "جارٍ التنفيذ…") : t("Confirm", "تأكيد")}
                  onClick={doConfirmAction}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
