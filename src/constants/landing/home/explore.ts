import type { ExploreCardIconType, ExploreCardItem } from "@/types/landing";
import { HelpCircle, Shield, TrendingUp } from "lucide-react";

export const EXPLORE_CARDS: { en: ExploreCardItem[]; ar: ExploreCardItem[] } = {
  en: [
    {
      id: "all-feature",
      title: "All features",
      description:
        "Virtual office, attendance, schedules, reports and recordings.",
      linkLabel: "See features",
      to: "/features",
      icon: "chart",
    },
    {
      id: "security-privacy",
      title: "Security & Privacy",
      description:
        "Organization isolation, server-side permissions and an immutable audit log.",
      linkLabel: "How we protect your data",
      to: "/security",
      icon: "shield",
    },
    {
      id: "help-center",
      title: "Help center",
      description: "Step-by-step guides for admins, mentors and students.",
      linkLabel: "Open the help center",
      to: "/help",
      icon: "help",
    },
  ],
  ar: [
    {
      id: "all-feature",
      title: "كل المميزات",
      description:
        "المكتب الافتراضي، الحضور، الجداول، التقارير والتسجيلات.",
      linkLabel: "شوف المميزات",
      to: "/features",
      icon: "chart",
    },
    {
      id: "security-privacy",
      title: "الأمان والخصوصية",
      description:
        "عزل المؤسسات، صلاحيات على السيرفر وسجل مراجعة غير قابل للتعديل.",
      linkLabel: "كيف نحمي بياناتك",
      to: "/security",
      icon: "shield",
    },
    {
      id: "help-center",
      title: "مركز المساعدة",
      description: "أدلة خطوة بخطوة للأدمن والمنتورز والطلاب.",
      linkLabel: "افتح مركز المساعدة",
      to: "/help",
      icon: "help",
    },
  ],
};

export const EXPLORE_HEADER = {
  en: {
    title: "Explore Cirvo",
    subtitle: "Dig deeper into what Cirvo can do for your team.",
  },
  ar: {
    title: "استكشف سيرفو",
    subtitle: "تعرّف على المزيد عما يمكن أن يقدّمه سيرفو لفريقك.",
  },
};

export const CARD_ICON_MAP: Record<
  ExploreCardIconType,
  { Icon: typeof TrendingUp; boxClass: string; iconClass: string }
> = {
  chart: {
    Icon: TrendingUp,
    boxClass: "bg-[#e7ecff] dark:bg-[#4356d6]/20",
    iconClass: "text-[#4356d6] dark:text-[#8b9aff]",
  },
  shield: {
    Icon: Shield,
    boxClass: "bg-[#ece8ff] dark:bg-[#6348e8]/20",
    iconClass: "text-[#6348e8] dark:text-[#a795ff]",
  },
  help: {
    Icon: HelpCircle,
    boxClass: "bg-[#e6f6ed] dark:bg-[#1b8a5a]/20",
    iconClass: "text-[#1b8a5a] dark:text-[#4ade80]",
  },
};
