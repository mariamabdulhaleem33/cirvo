interface FinalCtaContent {
  title: string;
  subtitle: string;
  primaryCta: { label: string; to: string };
  secondaryCta: { label: string; to: string };
}

export const FINAL_CTA_BANNER: { en: FinalCtaContent; ar: FinalCtaContent } = {
  en: {
    title: "Open your office before tomorrow's first session",
    subtitle: "14 days free. No card. Bring your team in with a link.",
    primaryCta: {
      label: "Start free",
      to: "/auth/register-company",
    },
    secondaryCta: {
      label: "Compare plans",
      to: "/pricing",
    },
  },
  ar: {
    title: "افتح مكتبك قبل أول جلسة بكرة",
    subtitle: "14 يوم مجانًا. بدون بطاقة. ادخّل فريقك برابط.",
    primaryCta: {
      label: "ابدأ مجانًا",
      to: "/auth/register-company",
    },
    secondaryCta: {
      label: "قارن الخطط",
      to: "/pricing",
    },
  },
};
