import type { FaqItem } from "@/types/landing";

export const FAQ_ITEMS: { en: FaqItem[]; ar: FaqItem[] } = {
  en: [
    {
      id: "schedule-present",
      question: "Does a schedule mark someone present?",
      answer:
        "No. Presence only comes from a verified join. A schedule alone never creates a present event.",
    },
    {
      id: "connected-vs-working",
      question: "Is connected time the same as working time?",
      answer:
        "No. Connected time reflects active presence in a room or session, while working and attendance rules apply your organization's defined schedule and grace settings.",
    },
    {
      id: "sign-in-methods",
      question: "How do people sign in?",
      answer:
        "Members sign in through their workspace accounts, while guests or invited participants use scoped, time-bound access links according to your security rules.",
    },
    {
      id: "org-isolation",
      question: "Can Organization A see Organization B?",
      answer:
        "No. Organization data, rooms, recordings, and attendance logs are isolated per organization with strict server-side permission checks.",
    },
  ],
  ar: [
    {
      id: "schedule-present",
      question: "هل يسجّل الجدول حضور أحد تلقائيًا؟",
      answer:
        "لا. يأتي الحضور فقط من انضمام موثّق. والجدول وحده لا يمكن أن ينشئ حدث حضور.",
    },
    {
      id: "connected-vs-working",
      question: "هل وقت الاتصال هو نفسه وقت العمل؟",
      answer:
        "لا. يعكس وقت الاتصال التواجد النشط في غرفة أو جلسة، بينما تُطبَّق قواعد العمل والحضور وفق جدول مؤسستك وإعدادات السماح المحددة.",
    },
    {
      id: "sign-in-methods",
      question: "كيف يسجّل المستخدمون دخولهم؟",
      answer:
        "يسجّل الأعضاء دخولهم عبر حسابات مساحة العمل، بينما يستخدم الضيوف أو المشاركون المدعوون روابط وصول محددة النطاق ومؤقتة وفق قواعد الأمان الخاصة بك.",
    },
    {
      id: "org-isolation",
      question: "هل مؤسسة أ تقدر تشوف مؤسسة ب؟",
      answer:
        "لا. بيانات المؤسسة والغرف والتسجيلات وسجلات الحضور معزولة لكل مؤسسة مع فحوصات صلاحيات صارمة على الخادم.",
    },
  ],
};

export const FAQ_HEADER = {
  en: {
    title: "Frequently asked questions",
    subtitle: "Everything you need to know about Cirvo.",
  },
  ar: {
    title: "الأسئلة الشائعة",
    subtitle: "كل ما تحتاج معرفته عن سيرفو.",
  },
};
