import type { AboutStatItem, PrincipleItem, TeamMemberItem } from "@/types/landing";

interface AboutHeroContent {
  pill: string;
  title: string;
  subtitle: string;
  stats: AboutStatItem[];
}

export const ABOUT_HERO_DATA: { en: AboutHeroContent; ar: AboutHeroContent } = {
  en: {
    pill: "About Cirvo",
    title: "Built so remote teams feel like they share one place",
    subtitle:
      "We started when we saw bootcamps and academies losing hours every week on attendance sheets nobody trusted.",
    stats: [
      {
        id: "organizations",
        value: "120+",
        label: "organizations use Cirvo",
      },
      {
        id: "users",
        value: "9,000+",
        label: "students and mentors",
      },
      {
        id: "hours",
        value: "4.2M",
        label: "connected hours measured",
      },
      {
        id: "uptime",
        value: "99.9%",
        label: "uptime",
      },
    ] satisfies AboutStatItem[],
  },
  ar: {
    pill: "عن سيرفو",
    title: "بنيناه لتشعر الفرق العاملة عن بُعد أنها في مكان واحد",
    subtitle:
      "بدأنا عندما رأينا المعسكرات التدريبية والأكاديميات تهدر ساعات كل أسبوع على كشوف حضور لا يثق بها أحد.",
    stats: [
      {
        id: "organizations",
        value: "+120",
        label: "مؤسسة تستخدم سيرفو",
      },
      {
        id: "users",
        value: "+9,000",
        label: "طالب ومنتور",
      },
      {
        id: "hours",
        value: "4.2M",
        label: "ساعة اتصال محسوبة",
      },
      {
        id: "uptime",
        value: "99.9%",
        label: "نسبة التشغيل",
      },
    ] satisfies AboutStatItem[],
  },
};

interface OurStoryContent {
  title: string;
  paragraphs: string[];
  imageSrc: string;
  imageAlt: string;
}

export const OUR_STORY_DATA: { en: OurStoryContent; ar: OurStoryContent } = {
  en: {
    title: "Our story",
    paragraphs: [
      "In 2024 we ran an online bootcamp for 200 students. Every day we spent an hour matching meeting links against the attendance sheet, and the numbers still disagreed.",
      "So we built Cirvo: a virtual office people like walking into, with attendance that comes out of it by clear rules anyone can explain.",
    ],
    imageSrc: "/images/features/cirvo-isometric-office.png",
    imageAlt: "Cirvo virtual office isometric illustration",
  },
  ar: {
    title: "قصتنا",
    paragraphs: [
      "في 2024 كنا ندير معسكرًا تدريبيًا عن بُعد لـ 200 طالب. كنا نقضي كل يوم ساعة في مطابقة روابط الاجتماعات مع كشف الحضور، ومع ذلك لم تكن الأرقام متطابقة.",
      "لهذا بنينا سيرفو: مكتب افتراضي يحب الناس دخوله، بحضور تنبثق منه قواعد واضحة يمكن لأي شخص شرحها.",
    ],
    imageSrc: "/images/features/cirvo-isometric-office.png",
    imageAlt: "رسم توضيحي للمكتب الافتراضي في سيرفو",
  },
};

interface OurPrinciplesContent {
  heading: string;
  items: PrincipleItem[];
}

export const OUR_PRINCIPLES_DATA: { en: OurPrinciplesContent; ar: OurPrinciplesContent } = {
  en: {
    heading: "What we believe",
    items: [
      {
        id: "honest-numbers",
        title: "Honest numbers",
        subtitle: "Numbers you can explain",
        icon: "shield",
        iconBgClass: "bg-[#eef2ff] dark:bg-[#3b66f5]/20",
        iconColorClass: "text-[#3b66f5] dark:text-[#8b9aff]",
        headline: "We call connected time connected time,",
        headlineMuted: "not productivity.",
        productLabel: "In the product",
        productDescription:
          "In every report, connected, idle and audio/video time sit in separate columns, each with its rule.",
        bars: [
          {
            id: "connected",
            label: "Connected",
            percent: 65,
            colorClass: "bg-[#3b82f6]",
          },
          {
            id: "idle",
            label: "Idle",
            percent: 20,
            colorClass: "bg-[#94a3b8]",
          },
          {
            id: "av",
            label: "Audio / video",
            percent: 52,
            colorClass: "bg-[#06b6d4]",
          },
        ],
      },
      {
        id: "privacy-first",
        title: "Privacy first",
        subtitle: "Your data stays yours",
        icon: "lock",
        iconBgClass: "bg-[#ede9fe] dark:bg-[#7c5dfa]/20",
        iconColorClass: "text-[#7c5dfa] dark:text-[#b7a6ff]",
        headline: "Attendance without surveillance,",
        headlineMuted: "built for trust.",
        productLabel: "In the product",
        productDescription:
          "Private rooms stay locked, recordings go straight to your own Drive, and every manual edit is logged.",
        bars: [
          {
            id: "owned",
            label: "Owned by you",
            percent: 100,
            colorClass: "bg-[#7c5dfa]",
          },
          {
            id: "tracking",
            label: "Hidden tracking",
            percent: 0,
            colorClass: "bg-[#94a3b8]",
          },
          {
            id: "audit",
            label: "Audit trail",
            percent: 90,
            colorClass: "bg-[#06b6d4]",
          },
        ],
      },
      {
        id: "real-simplicity",
        title: "Real simplicity",
        subtitle: "One button to start",
        icon: "star",
        iconBgClass: "bg-[#eef2ff] dark:bg-[#3b66f5]/20",
        iconColorClass: "text-[#3b66f5] dark:text-[#8b9aff]",
        headline: "Walk in and talk,",
        headlineMuted: "no links to chase.",
        productLabel: "In the product",
        productDescription:
          "One shared office map replaces scattered meeting links, manual roll calls, and spreadsheet cleanup.",
        bars: [
          {
            id: "setup",
            label: "Setup time",
            percent: 25,
            colorClass: "bg-[#3b82f6]",
          },
          {
            id: "adoption",
            label: "Team adoption",
            percent: 94,
            colorClass: "bg-[#10b981]",
          },
          {
            id: "clicks",
            label: "Daily clicks",
            percent: 15,
            colorClass: "bg-[#06b6d4]",
          },
        ],
      },
    ] satisfies PrincipleItem[],
  },
  ar: {
    heading: "ما نؤمن به",
    items: [
      {
        id: "honest-numbers",
        title: "أرقام صادقة",
        subtitle: "أرقام تقدر تشرحها",
        icon: "shield",
        iconBgClass: "bg-[#eef2ff] dark:bg-[#3b66f5]/20",
        iconColorClass: "text-[#3b66f5] dark:text-[#8b9aff]",
        headline: "بنسمي وقت الاتصال وقت اتصال،",
        headlineMuted: "مش إنتاجية.",
        productLabel: "في المنتج",
        productDescription:
          "في كل تقرير، وقت الاتصال والخمول والصوت/الفيديو في أعمدة منفصلة، كل واحد بقاعدته.",
        bars: [
          {
            id: "connected",
            label: "متصل",
            percent: 65,
            colorClass: "bg-[#3b82f6]",
          },
          {
            id: "idle",
            label: "خامل",
            percent: 20,
            colorClass: "bg-[#94a3b8]",
          },
          {
            id: "av",
            label: "صوت / فيديو",
            percent: 52,
            colorClass: "bg-[#06b6d4]",
          },
        ],
      },
      {
        id: "privacy-first",
        title: "الخصوصية أولًا",
        subtitle: "تظل بياناتك ملكًا لك",
        icon: "lock",
        iconBgClass: "bg-[#ede9fe] dark:bg-[#7c5dfa]/20",
        iconColorClass: "text-[#7c5dfa] dark:text-[#b7a6ff]",
        headline: "حضور بدون مراقبة،",
        headlineMuted: "مبني على الثقة.",
        productLabel: "في المنتج",
        productDescription:
          "تظل الغرف الخاصة مقفلة، وتذهب التسجيلات مباشرة إلى Google Drive الخاص بك، ويُسجَّل كل تعديل يدوي.",
        bars: [
          {
            id: "owned",
            label: "مملوكة ليك",
            percent: 100,
            colorClass: "bg-[#7c5dfa]",
          },
          {
            id: "tracking",
            label: "تتبع خفي",
            percent: 0,
            colorClass: "bg-[#94a3b8]",
          },
          {
            id: "audit",
            label: "سجل المراجعة",
            percent: 90,
            colorClass: "bg-[#06b6d4]",
          },
        ],
      },
      {
        id: "real-simplicity",
        title: "بساطة حقيقية",
        subtitle: "زرار واحد للبدء",
        icon: "star",
        iconBgClass: "bg-[#eef2ff] dark:bg-[#3b66f5]/20",
        iconColorClass: "text-[#3b66f5] dark:text-[#8b9aff]",
        headline: "ادخل واتكلم،",
        headlineMuted: "من غير روابط تجري وراها.",
        productLabel: "في المنتج",
        productDescription:
          "خريطة مكتب واحدة مشتركة تغني عن روابط الاجتماعات المتناثرة ونداء الحضور اليدوي وتنقية الجداول.",
        bars: [
          {
            id: "setup",
            label: "وقت الإعداد",
            percent: 25,
            colorClass: "bg-[#3b82f6]",
          },
          {
            id: "adoption",
            label: "تبني الفريق",
            percent: 94,
            colorClass: "bg-[#10b981]",
          },
          {
            id: "clicks",
            label: "نقرات يومية",
            percent: 15,
            colorClass: "bg-[#06b6d4]",
          },
        ],
      },
    ] satisfies PrincipleItem[],
  },
};

interface OurTeamContent {
  heading: string;
  members: TeamMemberItem[];
}

export const OUR_TEAM_DATA: { en: OurTeamContent; ar: OurTeamContent } = {
  en: {
    heading: "The team",
    members: [
      {
        id: "yasmin-fouad",
        initials: "YF",
        statusLabel: "Available. Studio A",
        statusTone: "available",
        name: "Yasmin Fouad",
        role: "Co-founder, CEO",
        bio: "Ran a 200-student bootcamp before building Cirvo.",
      },
      {
        id: "mohamed-rashad",
        initials: "MR",
        statusLabel: "Focusing. Focus room",
        statusTone: "focusing",
        name: "Mohamed Rashad",
        role: "Co-founder, CTO",
        bio: "Owns the attendance engine and its rules.",
      },
      {
        id: "heba-samy",
        initials: "HS",
        statusLabel: "Available. Lounge",
        statusTone: "available",
        name: "Heba Samy",
        role: "Head of design",
        bio: "Draws every room in the virtual office.",
      },
      {
        id: "khaled-nabil",
        initials: "KN",
        statusLabel: "In a call. Lobby",
        statusTone: "call",
        name: "Khaled Nabil",
        role: "Customer success",
        bio: "Onboards every new academy personally.",
      },
    ] satisfies TeamMemberItem[],
  },
  ar: {
    heading: "الفريق",
    members: [
      {
        id: "yasmin-fouad",
        initials: "YF",
        statusLabel: "متاحة. استوديو A",
        statusTone: "available",
        name: "ياسمين فؤاد",
        role: "شريك مؤسس، CEO",
        bio: "أدارت بوتكامب من 200 طالب قبل بناء سيرفو.",
      },
      {
        id: "mohamed-rashad",
        initials: "MR",
        statusLabel: "يركّز الآن. غرفة التركيز",
        statusTone: "focusing",
        name: "محمد رشاد",
        role: "شريك مؤسس، CTO",
        bio: "مسؤول عن محرك الحضور وقواعده.",
      },
      {
        id: "heba-samy",
        initials: "HS",
        statusLabel: "متاحة. الاستراحة",
        statusTone: "available",
        name: "هبة سامي",
        role: "رئيسة التصميم",
        bio: "ترسم كل غرفة في المكتب الافتراضي.",
      },
      {
        id: "khaled-nabil",
        initials: "KN",
        statusLabel: "في مكالمة. البهو",
        statusTone: "call",
        name: "خالد نبيل",
        role: "نجاح العملاء",
        bio: "يجهّز كل أكاديمية جديدة بنفسه.",
      },
    ] satisfies TeamMemberItem[],
  },
};
