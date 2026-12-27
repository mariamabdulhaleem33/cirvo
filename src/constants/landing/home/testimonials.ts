import type { TestimonialItem } from "@/types/landing";

interface TestimonialsContent {
  title: string;
  subtitle: string;
  items: TestimonialItem[];
}

export const TESTIMONIALS_DATA: {
  en: TestimonialsContent;
  ar: TestimonialsContent;
} = {
  en: {
    title: "What teams that moved to Cirvo say",
    subtitle: "From small bootcamps to academies with hundreds of students.",
    items: [
      {
        id: "mona-adel",
        quote:
          "We stopped chasing attendance sheets. The report is ready before the session ends.",
        author: "Mona Adel",
        role: "Program lead, Masar Bootcamp",
        initials: "MA",
        avatarBg: "bg-[#8b78f6]",
      },
      {
        id: "omar-haddad",
        quote:
          "Students like walking into the office more than any meeting. We feel like one team again.",
        author: "Omar Haddad",
        role: "Frontend mentor, Masar Bootcamp",
        initials: "OH",
        avatarBg: "bg-[#1947ba]",
      },
      {
        id: "laila-mansour",
        quote:
          "The grace period and audit log settle any attendance dispute in a minute.",
        author: "Laila Mansour",
        role: "Academy director, Qimma Tech",
        initials: "LM",
        avatarBg: "bg-[#8a430b]",
      },
      {
        id: "mariam-mansour",
        quote:
          "The grace period and audit log settle any attendance dispute in a minute.",
        author: "Mariam Mansour",
        role: "Academy director, Qimma Tech",
        initials: "MM",
        avatarBg: "bg-[#8a430b]",
      },
    ] satisfies TestimonialItem[],
  },
  ar: {
    title: "ماذا تقول الفرق التي انتقلت إلى سيرفو",
    subtitle: "من بوتكامبس صغيرة لأكاديميات فيها مئات الطلاب.",
    items: [
      {
        id: "mona-adel",
        quote:
          "توقّفنا عن ملاحقة كشوف الحضور. يكون التقرير جاهزًا قبل انتهاء الجلسة.",
        author: "منى عادل",
        role: "قائدة البرنامج، بوتكامب مسار",
        initials: "MA",
        avatarBg: "bg-[#8b78f6]",
      },
      {
        id: "omar-haddad",
        quote:
          "أصبح الطلاب يفضّلون دخول المكتب أكثر من أي اجتماع. شعرنا أننا فريق واحد من جديد.",
        author: "عمر حداد",
        role: "منتور فرونت إند، بوتكامب مسار",
        initials: "OH",
        avatarBg: "bg-[#1947ba]",
      },
      {
        id: "laila-mansour",
        quote:
          "فترة السماح وسجل المراجعة يحسمان أي خلاف على الحضور في دقيقة.",
        author: "ليلى منصور",
        role: "مديرة الأكاديمية، قمة تك",
        initials: "LM",
        avatarBg: "bg-[#8a430b]",
      },
      {
        id: "mariam-mansour",
        quote:
          "فترة السماح وسجل المراجعة يحسمان أي خلاف على الحضور في دقيقة.",
        author: "مريم منصور",
        role: "مديرة الأكاديمية، قمة تك",
        initials: "MM",
        avatarBg: "bg-[#8a430b]",
      },
    ] satisfies TestimonialItem[],
  },
};
