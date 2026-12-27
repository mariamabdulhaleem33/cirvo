interface AttendanceMetric {
  label: string;
  value: string;
}

interface AttendanceFeatureContent {
  title: string;
  description: string;
  bullets: string[];
  metrics: AttendanceMetric[];
  summary: {
    minutes: string;
    unit: string;
    badge: string;
    formula: string;
  };
}

export const ATTENDANCE_FEATURE: {
  en: AttendanceFeatureContent;
  ar: AttendanceFeatureContent;
} = {
  en: {
    title: "Lateness you can explain to anyone",
    description:
      "Counted lateness is the time after scheduled start, minus the grace period your organization sets.",
    bullets: [
      "Six clear statuses: On time, Late, Absent, Partial, Excused, Pending review",
      "Reconnects never double-count time across tabs or devices",
      "Every correction needs a reason and lands in the audit log",
    ],
    metrics: [
      { label: "Scheduled start", value: "6:00 PM" },
      { label: "Grace (min)", value: "10" },
      { label: "First join", value: "6:15 PM" },
    ],
    summary: {
      minutes: "5",
      unit: "counted minutes",
      badge: "Late",
      formula: "Raw lateness 15 min – grace 10 min",
    },
  },
  ar: {
    title: "تأخير تقدر تشرحه لأي حد",
    description:
      "التأخير المحسوب هو الوقت بعد بداية الموعد المجدول، مطروحًا منه فترة السماح التي تحددها مؤسستك.",
    bullets: [
      "ست حالات واضحة: في الموعد، متأخر، غائب، جزئي، بعذر، قيد المراجعة",
      "إعادة الاتصال لا تحسب الوقت مرتين أبدًا عبر التبويبات أو الأجهزة",
      "كل تعديل يحتاج سبب ويتسجل في سجل المراجعة",
    ],
    metrics: [
      { label: "بداية الموعد", value: "6:00 م" },
      { label: "السماح (دقيقة)", value: "10" },
      { label: "أول انضمام", value: "6:15 م" },
    ],
    summary: {
      minutes: "5",
      unit: "دقائق محسوبة",
      badge: "متأخر",
      formula: "تأخير فعلي 15 دقيقة – سماح 10 دقائق",
    },
  },
};
