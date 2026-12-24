import { useMemo } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import CurrentPlanCard from "@/components/dashboard/admin/billing/CurrentPlanCard";
import InvoicesTable from "@/components/dashboard/admin/billing/InvoicesTable";
import UsageThisMonthCard from "@/components/dashboard/admin/billing/UsageThisMonthCard";
import { useSettings } from "@/context/SettingsContext";
import { useBillingQuery, useInvoicesQuery } from "@/hooks/queries/useOrgQueries";
import { billingService } from "@/services/billing.service";
import { getSavedOrgId } from "@/lib/auth";
import type { InvoiceRecord, UsageMetric } from "@/types/dashboard/admin/billing";
import { useNow } from "@/hooks/useNow";
import { ChartsPageSkeleton } from "@/components/dashboard/skeletons";

export default function AdminPlanBillingPage() {
  const { t, language } = useSettings();
  const orgId = getSavedOrgId();
  const billingQuery = useBillingQuery();
  const invoicesQuery = useInvoicesQuery();

  const billing = billingQuery.data?.data as
    | {
        subscription?: {
          plan?: string;
          plan_name?: string;
          status?: string;
          interval?: string;
          seats?: number;
          trial_ends_at?: string | null;
          current_period_end?: string | null;
          price_per_seat?: number;
          card?: { brand?: string; last4?: string } | null;
        } | null;
        usage?: {
          seats?: { used?: number; limit?: number | null };
          workspaces?: { used?: number; limit?: number | null };
          storage_bytes?: { used?: number; limit?: number | null };
          guest_minutes?: { used?: number; limit?: number | null };
        };
      }
    | undefined;

  const subscription = billing?.subscription ?? null;
  const usage = useMemo(() => billing?.usage ?? {}, [billing?.usage]);

  const metrics = useMemo<UsageMetric[]>(() => {
    const metric = (
      id: string,
      label: string,
      used: number | undefined,
      limit: number | null | undefined,
      fmt: (v: number) => string = String,
    ): UsageMetric => ({
      id,
      label,
      valueLabel: `${fmt(used ?? 0)} / ${limit != null ? fmt(limit) : "∞"}`,
      percentage: limit ? Math.round(((used ?? 0) / limit) * 100) : 0,
    });
    return [
      metric("seats", t("Seats", "المقاعد"), usage.seats?.used, usage.seats?.limit),
      metric("spaces", t("Spaces", "المساحات"), usage.workspaces?.used, usage.workspaces?.limit),
      metric(
        "storage",
        t("Recording storage", "تخزين التسجيلات"),
        usage.storage_bytes?.used,
        usage.storage_bytes?.limit,
        (v) => `${Math.round(v / 1e9)} GB`,
      ),
      metric("guest-minutes", t("Guest minutes", "دقائق الضيوف"), usage.guest_minutes?.used, usage.guest_minutes?.limit),
    ];
  }, [usage, t]);

  const invoices = useMemo<InvoiceRecord[]>(() => {
    return (invoicesQuery.data?.data ?? []).map((inv) => {
      const raw = inv as Record<string, unknown>;
      const amountCents = (raw.amount as number | undefined) ?? 0;
      const currency = (raw.currency as string | undefined) ?? "USD";
      const periodStart = (raw.period_start as string | undefined) ?? inv.issued_at;
      const statusRaw = (inv.status ?? "open") as string;
      return {
        id: inv.id,
        month: periodStart
          ? new Date(periodStart).toLocaleDateString(language === "ar" ? "ar-EG" : "en-US", {
              month: "short",
              year: "numeric",
            })
          : (inv.number ?? "—"),
        planTransition: `${(raw.from_plan as string | undefined) ?? inv.number ?? ""} → ${(raw.plan as string | undefined) ?? ""}`,
        amount: new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-US", {
          style: "currency",
          currency,
        }).format(amountCents / 100),
        status: statusRaw === "paid" ? "paid" : statusRaw === "open" ? "open" : "trial",
        pdfUrl: orgId ? billingService.invoicePdfUrl(orgId, inv.id) : undefined,
      };
    });
  }, [invoicesQuery.data, language, orgId]);

  const checkoutMutation = useMutation({
    mutationFn: () =>
      billingService.checkout(orgId!, {
        plan: subscription?.plan ?? "academy",
        interval: (subscription?.interval as "month" | "year") ?? "month",
        seats: subscription?.seats ?? 1,
      }),
    onSuccess: (res) => {
      const url = (res.data as { checkout_url?: string }).checkout_url;
      if (url) window.location.href = url;
      else toast.success(t("Request sent", "تم إرسال الطلب"));
    },
    onError: () => toast.error(t("Couldn't open checkout.", "تعذّر فتح صفحة الدفع.")),
  });

  const planTitle = subscription
    ? `${subscription.plan_name ?? subscription.plan}${subscription.status === "trialing" ? (language === "ar" ? "، تجريبية" : ", trial") : ""}`
    : "—";

  const now = useNow();
  const planSubtitle = (() => {
    if (!subscription) return "—";
    const parts: string[] = [];
    if (subscription.current_period_end) {
      const days = Math.max(
        0,
        Math.ceil((new Date(subscription.current_period_end).getTime() - now) / 86400000),
      );
      parts.push(
        language === "ar"
          ? `متبقي ${days} يوم في الدورة الحالية`
          : `${days} days left in the current cycle`,
      );
    }
    if (subscription.price_per_seat != null) {
      parts.push(
        language === "ar"
          ? `$${subscription.price_per_seat / 100} لكل مقعد شهريًا`
          : `$${subscription.price_per_seat / 100} per seat per month`,
      );
    }
    if (subscription.card?.last4) {
      parts.push(`${subscription.card.brand ?? "Card"} •• ${subscription.card.last4}`);
    }
    return parts.join(" · ");
  })();

  if (billingQuery.isLoading) {
    return <ChartsPageSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-text-ink">
          {t("Plan & billing", "الخطة والفوترة")}
        </h1>
        <p className="text-sm text-text-sub">
          {subscription
            ? t(
                `You're on the ${subscription.plan_name ?? subscription.plan} plan.`,
                `أنت على خطة ${subscription.plan_name ?? subscription.plan}.`,
              )
            : t("Loading your plan…", "بنحمّل خطتك…")}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-5 *:min-w-0">
        <UsageThisMonthCard metrics={metrics} />

        <CurrentPlanCard
          planTitle={planTitle}
          planSubtitle={planSubtitle}
          hasPaymentMethod={!!subscription?.card}
          onAddPaymentMethod={() => checkoutMutation.mutate()}
          onComparePlans={() => window.open("/pricing", "_blank", "noopener")}
        />
      </div>

      <div className="min-w-0 overflow-x-auto">
        <InvoicesTable
          invoices={invoices}
          onDownloadPdf={(inv) => {
            if (inv.pdfUrl) window.open(inv.pdfUrl, "_blank", "noopener,noreferrer");
          }}
        />
      </div>
    </section>
  );
}
