interface FooterColumn {
  heading: string;
  links: { label: string; to: string }[];
}

export const FOOTER_COLUMNS: { en: FooterColumn[]; ar: FooterColumn[] } = {
  en: [
    {
      heading: "Product",
      links: [
        { label: "Virtual office", to: "/features" },
        { label: "Attendance", to: "/features" },
        { label: "Recordings", to: "/features" },
        { label: "Pricing", to: "/pricing" },
      ],
    },
    {
      heading: "Company",
      links: [
        { label: "About", to: "/about" },
        { label: "Careers", to: "/about" },
        { label: "Contact", to: "/security/contact" },
      ],
    },
    {
      heading: "Legal",
      links: [
        { label: "Security", to: "/security" },
        { label: "Privacy", to: "/security" },
        { label: "Terms", to: "/security" },
      ],
    },
  ],
  ar: [
    {
      heading: "المنتج",
      links: [
        { label: "المكتب الافتراضي", to: "/features" },
        { label: "الحضور", to: "/features" },
        { label: "التسجيلات", to: "/features" },
        { label: "الأسعار", to: "/pricing" },
      ],
    },
    {
      heading: "الشركة",
      links: [
        { label: "من نحن", to: "/about" },
        { label: "الوظائف", to: "/about" },
        { label: "تواصل معنا", to: "/security/contact" },
      ],
    },
    {
      heading: "قانوني",
      links: [
        { label: "الأمان", to: "/security" },
        { label: "الخصوصية", to: "/security" },
        { label: "الشروط", to: "/security" },
      ],
    },
  ],
};

export const FOOTER_META = {
  en: {
    tagline:
      "The virtual office where presence is measured, not guessed.",
    copyright: "© 2026 Cirvo. All rights reserved.",
  },
  ar: {
    tagline: "المكتب الافتراضي الذي يُقاس فيه التواجد ولا يُخمَّن.",
    copyright: "© 2026 سيرفو. كل الحقوق محفوظة.",
  },
};
