interface WorkflowStep {
  step: string;
  title: string;
  description: string;
}

export const WORKFLOW_STEPS: { en: WorkflowStep[]; ar: WorkflowStep[] } = {
  en: [
    {
      step: "1",
      title: "Schedule",
      description:
        "Set days, hours, timezone and a grace period for each mentor and student.",
    },
    {
      step: "2",
      title: "Join",
      description:
        "Members sign in with their phone and walk into the virtual office.",
    },
    {
      step: "3",
      title: "Measure",
      description:
        "Joins, heartbeats, disconnects and breaks become verified connected time.",
    },
    {
      step: "4",
      title: "Report",
      description:
        "Daily, weekly and monthly reports per team, mentor and student, exportable to CSV.",
    },
  ],
  ar: [
    {
      step: "1",
      title: "حدد الجدول",
      description:
        "حدد الأيام والساعات والمنطقة الزمنية وفترة السماح لكل منتور وطالب.",
    },
    {
      step: "2",
      title: "انضم",
      description:
        "الأعضاء يسجلوا دخولهم برقم الموبايل ويدخلوا المكتب الافتراضي.",
    },
    {
      step: "3",
      title: "قِس",
      description:
        "الانضمام والنبضات وقطع الاتصال والاستراحات تتحول لوقت اتصال موثق.",
    },
    {
      step: "4",
      title: "استخرج التقارير",
      description:
        "تقارير يومية وأسبوعية وشهرية لكل فريق ومنتور وطالب، قابلة للتصدير CSV.",
    },
  ],
};

export const WORKFLOW_HEADER = {
  en: {
    title: "How Cirvo works",
    subtitle: "From schedule to proof in four steps.",
  },
  ar: {
    title: "كيف يعمل سيرفو",
    subtitle: "من الجدول إلى الإثبات في أربع خطوات.",
  },
};
