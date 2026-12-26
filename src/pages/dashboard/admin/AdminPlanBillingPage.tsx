import { useCallback, useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import CurrentPlanCard from "@/components/dashboard/admin/billing/CurrentPlanCard";
import InvoicesTable from "@/components/dashboard/admin/billing/InvoicesTable";
import UsageThisMonthCard from "@/components/dashboard/admin/billing/UsageThisMonthCard";
import { useSettings } from "@/context/SettingsContext";
import { useBillingQuery, useInvoicesQuery } from "@/hooks/queries/useOrgQueries";
import { billingService } from "@/services/billing.service";
import { getSavedOrgId } from "@/lib/auth";
import type { InvoiceRecord, InvoiceStatus, UsageMetric } from "@/types/dashboard/admin/billing";
import { useNow } from "@/hooks/useNow";
import { ChartsPageSkeleton } from "@/components/dashboard/skeletons";

const BILLING_PATH = "/admin/billing";

export default function AdminPlanBillingPage() {
  const { t, language } = useSettings();
  const orgId = getSavedOrgId();
  const queryClient = useQueryClient();
  const billingQuery = useBillingQuery();
  const invoicesQuery = useInvoicesQuery();

  const billing = billingQuery.data?.data;
  const subscription = billing?.subscription ?? null;
  const usage = useMemo(() => billing?.usage ?? {}, [billing?.usage]);
  const currency = billing?.currency ?? "USD";
  const paymentsEnabled = billing?.payments_enabled !== false;

  const planNames = useMemo(() => {
    const map: Record<string, string> = {};
    for (const plan of billing?.plans ?? []) map[plan.key] = plan.name;
    return map;
  }, [billing?.plans]);

  const locale = language === "ar" ? "ar-EG" : "en-US";
  const formatMoney = useCallback(
    (minor: number) =>
      new Intl.NumberFormat(locale, { style: "currency", currency }).format(minor / 100),
    [locale, currency],
  );
  const formatDate = useCallback(
    (iso?: string | null) =>
      iso
        ? new Date(iso).toLocaleDateString(locale, {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : undefined,
    [locale],
  );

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
      percentage: limit ? Math.min(100, Math.round(((used ?? 0) / limit) * 100)) : 0,
    });
    return [
      metric("seats", t("Seats", "المقاعد"), usage.seats?.used, usage.seats?.limit),
      metric("spaces", t("Spaces", "المساحات"), usage.workspaces?.used, usage.workspaces?.limit),
      metric("rooms", t("Rooms", "الغرف"), usage.rooms?.used, usage.rooms?.limit),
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
      const statusRaw = inv.status ?? "open";
      const status: InvoiceStatus =
        statusRaw === "paid" || statusRaw === "open" || statusRaw === "trial"
          ? statusRaw
          : "other";
      const planName = (key?: string | null) => (key ? (planNames[key] ?? key) : null);
      const from = planName(inv.from_plan);
      const to = planName(inv.plan);
      return {
        id: inv.id,
        month: inv.period_start
          ? new Date(inv.period_start).toLocaleDateString(locale, {
              month: "short",
              year: "numeric",
            })
          : (inv.number ?? "—"),
        planTransition: from && to && from !== to ? `${from} → ${to}` : (to ?? inv.number ?? "—"),
        amount: formatMoney(inv.amount ?? 0),
        status,
        statusRaw,
        payable: inv.payable === true,
        pdfUrl: orgId ? billingService.invoicePdfUrl(orgId, inv.id) : undefined,
      };
    });
  }, [invoicesQuery.data, planNames, locale, formatMoney, orgId]);

  const invalidateBilling = () => {
    queryClient.invalidateQueries({ queryKey: ["billing", orgId] });
    queryClient.invalidateQueries({ queryKey: ["invoices", orgId] });
  };

  const redirectToCheckout = (
    res: { data?: { checkout_url?: string } },
    fallbackMessage: string,
  ) => {
    const url = res.data?.checkout_url;
    if (url) window.location.href = url;
    else toast.success(fallbackMessage);
  };

  const checkoutMutation = useMutation({
    mutationFn: () =>
      billingService.checkout(orgId!, {
        plan: subscription?.plan ?? "academy",
        interval: (subscription?.interval as "month" | "year") ?? "month",
        seats: subscription?.seats ?? 1,
        return_path: BILLING_PATH,
      }),
    onSuccess: (res) => redirectToCheckout(res, t("Request sent", "تم إرسال الطلب")),
    onError: () => toast.error(t("Couldn't open checkout.", "تعذّر فتح صفحة الدفع.")),
  });

  const cancelMutation = useMutation({
    mutationFn: () => billingService.cancel(orgId!),
    onSuccess: () => {
      toast.success(t("Subscription will be canceled at the end of the period.", "سيُلغى الاشتراك في نهاية الفترة."));
      invalidateBilling();
    },
    onError: () => toast.error(t("Couldn't cancel the subscription.", "تعذّر إلغاء الاشتراك.")),
  });

  const resumeMutation = useMutation({
    mutationFn: () => billingService.resume(orgId!),
    onSuccess: () => {
      toast.success(t("Subscription resumed.", "تم استئناف الاشتراك."));
      invalidateBilling();
    },
    onError: () => toast.error(t("Couldn't resume the subscription.", "تعذّر استئناف الاشتراك.")),
  });

  const payMutation = useMutation({
    mutationFn: (invoiceId: string) => billingService.payInvoice(orgId!, invoiceId, BILLING_PATH),
    onSuccess: (res) => redirectToCheckout(res, t("Request sent", "تم إرسال الطلب")),
    onError: () => toast.error(t("Couldn't open payment.", "تعذّر فتح صفحة الدفع.")),
  });

  const busy =
    checkoutMutation.isPending || cancelMutation.isPending || resumeMutation.isPending;

  const planTitle = subscription
    ? `${subscription.plan_name ?? subscription.plan}${subscription.status === "trialing" ? (language === "ar" ? "، تجريبية" : ", trial") : ""}`
    : "—";

  const now = useNow();
  const planSubtitle = (() => {
    if (!subscription) return "—";
    const parts: string[] = [];
    if (subscription.status === "trialing" && subscription.trial_ends_at) {
      parts.push(
        language === "ar"
          ? `تنتهي الفترة التجريبية في ${formatDate(subscription.trial_ends_at)}`
          : `Trial ends on ${formatDate(subscription.trial_ends_at)}`,
      );
    } else if (subscription.current_period_end) {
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
          ? `${formatMoney(subscription.price_per_seat)} لكل مقعد شهريًا`
          : `${formatMoney(subscription.price_per_seat)} per seat per month`,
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
          paymentsEnabled={paymentsEnabled}
          cancelAtPeriodEnd={subscription?.cancel_at_period_end === true}
          periodEndLabel={formatDate(subscription?.current_period_end)}
          busy={busy}
          onAddPaymentMethod={() => checkoutMutation.mutate()}
          onComparePlans={() => window.open("/pricing", "_blank", "noopener")}
          onCancelSubscription={() => cancelMutation.mutate()}
          onResumeSubscription={() => resumeMutation.mutate()}
        />
      </div>

      <div className="min-w-0 overflow-x-auto">
        <InvoicesTable
          invoices={invoices}
          payingInvoiceId={payMutation.isPending ? payMutation.variables : null}
          onDownloadPdf={(inv) => {
            if (inv.pdfUrl) window.open(inv.pdfUrl, "_blank", "noopener,noreferrer");
          }}
          onPay={(inv) => {
            if (!paymentsEnabled) return;
            payMutation.mutate(inv.id);
          }}
        />
      </div>
    </section>
  );
}
