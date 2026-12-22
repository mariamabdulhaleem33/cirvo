/**
 * Shared dashboard UI strings, keyed English → Arabic.
 * Use with the `t` helper from SettingsContext:  t(...DS.exportCsv)
 * or pick directly by language.
 */

const ds = {
  // Common actions
  save: ["Save", "حفظ"],
  cancel: ["Cancel", "إلغاء"],
  edit: ["Edit", "تعديل"],
  delete: ["Delete", "حذف"],
  close: ["Close", "إغلاق"],
  export: ["Export", "تصدير"],
  exportCsv: ["Export CSV", "تصدير CSV"],
  search: ["Search", "بحث"],
  apply: ["Apply", "تطبيق"],
  reset: ["Reset", "إعادة تعيين"],
  viewAll: ["View all", "عرض الكل"],
  viewDetails: ["View details", "عرض التفاصيل"],
  download: ["Download", "تحميل"],
  retry: ["Retry", "إعادة المحاولة"],
  invite: ["Invite", "دعوة"],
  create: ["Create", "إنشاء"],
  send: ["Send", "إرسال"],

  // Roles
  roleAdmin: ["Admin", "أدمن"],
  roleMentor: ["Mentor", "منتور"],
  roleStudent: ["Student", "طالب"],
  roleGuest: ["Guest", "ضيف"],

  // Attendance statuses
  statusOnTime: ["On time", "في الموعد"],
  statusLate: ["Late", "متأخر"],
  statusAbsent: ["Absent", "غائب"],
  statusPartial: ["Partial", "جزئي"],
  statusExcused: ["Excused", "بعذر"],
  statusPendingReview: ["Pending review", "قيد المراجعة"],

  // Recording statuses
  recUploaded: ["Uploaded", "تم الرفع"],
  recUploading: ["Uploading", "جارٍ الرفع"],
  recRetrying: ["Retrying", "إعادة المحاولة"],
  recFailed: ["Failed", "فشل"],
  recQueued: ["Queued", "في الانتظار"],

  // Common table headers
  thMember: ["Member", "العضو"],
  thTeam: ["Team", "الفريق"],
  thRole: ["Role", "الدور"],
  thStatus: ["Status", "الحالة"],
  thActions: ["Actions", "إجراءات"],
  thDate: ["Date", "التاريخ"],
  thTime: ["Time", "الوقت"],
  thScheduled: ["Scheduled", "المجدول"],
  thFirstJoin: ["First join", "أول انضمام"],

  // Common filters
  allTeams: ["All teams", "كل الفرق"],
  allRoles: ["All roles", "كل الأدوار"],
  allStatuses: ["All statuses", "كل الحالات"],
  allMembers: ["All members", "كل الأعضاء"],

  // Empty states
  noResults: ["No results found.", "لا توجد نتائج."],
  loading: ["Loading...", "جارٍ التحميل..."],

  // Time
  minutes: ["min", "دقيقة"],
  hours: ["hours", "ساعات"],
} as const;

export type DashboardStringKey = keyof typeof ds;

/** Get [en, ar] tuple for a shared dashboard string. */
export function DS(key: DashboardStringKey): readonly [string, string] {
  return ds[key];
}

/** Localized attendance status labels keyed by status id. */
export const ATTENDANCE_STATUS_LABELS: {
  en: Record<string, string>;
  ar: Record<string, string>;
} = {
  en: {
    on_time: "On time",
    late: "Late",
    absent: "Absent",
    partial: "Partial",
    excused: "Excused",
    pending_review: "Pending review",
  },
  ar: {
    on_time: "في الموعد",
    late: "متأخر",
    absent: "غائب",
    partial: "جزئي",
    excused: "بعذر",
    pending_review: "قيد المراجعة",
  },
};

/** Localized recording status labels keyed by status id. */
export const RECORDING_STATUS_LABELS: {
  en: Record<string, string>;
  ar: Record<string, string>;
} = {
  en: {
    uploaded: "Uploaded",
    uploading: "Uploading",
    retrying: "Retrying",
    failed: "Failed",
    queued: "Queued",
  },
  ar: {
    uploaded: "تم الرفع",
    uploading: "جارٍ الرفع",
    retrying: "إعادة المحاولة",
    failed: "فشل",
    queued: "في الانتظار",
  },
};

/** Localized role labels keyed by role id. */
export const ROLE_LABELS: {
  en: Record<string, string>;
  ar: Record<string, string>;
} = {
  en: { admin: "Admin", mentor: "Mentor", student: "Student", guest: "Guest" },
  ar: { admin: "أدمن", mentor: "منتور", student: "طالب", guest: "ضيف" },
};
