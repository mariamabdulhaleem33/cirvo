import type { RoleCardItem } from "@/types/landing";

interface RolesContent {
  title: string;
  subtitle: string;
  roles: RoleCardItem[];
}

export const ROLES_DATA: { en: RolesContent; ar: RolesContent } = {
  en: {
    title: "Everyone sees what their role allows",
    subtitle:
      "Permissions are checked on the server for every request — hiding a button is never the security.",
    roles: [
      {
        name: "Super admin",
        description:
          "Runs the platform, plans and health. Customer content access is audited.",
      },
      {
        name: "Organization admin",
        description:
          "Members, schedules, reports, Drive and links — for their own organization only.",
      },
      {
        name: "Mentor",
        description:
          "Own schedule, sessions and attendance. Records meetings when allowed.",
      },
      {
        name: "Student",
        description: "Joins permitted spaces, sees own schedule and attendance.",
      },
      {
        name: "Guest",
        description: "Limited room, time and features through a guest link.",
      },
    ] satisfies RoleCardItem[],
  },
  ar: {
    title: "كل شخص يشوف ما تسمح به صلاحياته",
    subtitle:
      "تُفحَص الصلاحيات على الخادم مع كل طلب — إخفاء زر ليس أمانًا أبدًا.",
    roles: [
      {
        name: "سوبر أدمن",
        description:
          "يدير المنصة والخطط وسلامة النظام. الوصول لمحتوى العملاء موثق ومراقب.",
      },
      {
        name: "أدمن المؤسسة",
        description:
          "الأعضاء والجداول والتقارير وDrive والروابط — لمؤسسته فقط.",
      },
      {
        name: "منتور",
        description:
          "جدوله وجلساته وحضوره. يسجل الاجتماعات عند السماح بذلك.",
      },
      {
        name: "طالب",
        description: "ينضم للمساحات المسموحة، ويشوف جدوله وحضوره فقط.",
      },
      {
        name: "ضيف",
        description: "غرفة ووقت ومميزات محدودة من خلال رابط ضيف.",
      },
    ] satisfies RoleCardItem[],
  },
};
