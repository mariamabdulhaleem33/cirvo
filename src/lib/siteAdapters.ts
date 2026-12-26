import { isPlainObject } from "@/lib/deepMerge";
import type { SitePage } from "@/types/site";

/**
 * The backend's `content` object uses its own schema (see docs/landing-api.md).
 * These adapters translate it into the shapes the landing components expect
 * (`src/constants/landing/*`). Only text/data fields are translated — UI-only
 * fields (icons, colours, avatar initials, ids) stay in the frontend and are
 * merged in by index.
 */

type Content = Record<string, unknown>;

const asStr = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;

const asObj = (value: unknown): Content | undefined =>
  isPlainObject(value) ? (value as Content) : undefined;

const asArr = (value: unknown): unknown[] | undefined =>
  Array.isArray(value) ? value : undefined;

const asStringArray = (value: unknown): string[] | undefined => {
  const list = asArr(value);
  return list?.every((item) => typeof item === "string")
    ? (list as string[])
    : undefined;
};

/** Drop `undefined` entries so they don't overwrite the built-in copy. */
const clean = (value: Content): Content =>
  Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined)
  );

/** Backend routes → SPA routes. External links (mailto/tel) go to contact. */
function mapRoute(value: unknown): string | undefined {
  const to = asStr(value);
  if (!to) return undefined;
  if (to.startsWith("mailto:") || to.startsWith("tel:")) {
    return "/security/contact";
  }
  const routes: Record<string, string> = {
    "/register": "/auth/register-company",
    "/contact": "/security/contact",
  };
  return routes[to] ?? to;
}

function adaptCta(value: unknown): { label: string; to: string } | undefined {
  const cta = asObj(value);
  if (!cta) return undefined;
  return clean({
    label: asStr(cta.label),
    to: mapRoute(cta.to),
  }) as { label: string; to: string };
}

function adaptHome(content: Content): Content {
  const out: Content = {};

  const hero = asObj(content.hero);
  if (hero) {
    out.hero = clean({
      title: asStr(hero.title),
      subtitle: asStr(hero.text),
      primaryCta: adaptCta(hero.primary),
      secondaryCta: adaptCta(hero.secondary),
    });
  }

  const customers = asObj(content.customers);
  if (customers) {
    out.trustedByLabel = asStr(customers.label);
    out.trustedByOrgs = asStringArray(customers.names);
  }

  const steps = asObj(content.steps);
  if (steps) {
    out.workflowHeader = clean({
      title: asStr(steps.title),
      subtitle: asStr(steps.text),
    });
    out.workflowSteps = asArr(steps.items)?.map((item, index) => {
      const step = asObj(item) ?? {};
      return {
        step: String(index + 1),
        title: asStr(step.title) ?? "",
        description: asStr(step.text) ?? "",
      };
    });
  }

  const lateness = asObj(content.lateness);
  if (lateness) {
    const example = asObj(lateness.example);
    out.attendanceFeature = clean({
      title: asStr(lateness.title),
      description: asStr(lateness.text),
      bullets: asStringArray(lateness.checks),
      metrics: example
        ? [
            { label: asStr(example.start_label), value: asStr(example.start) },
            { label: asStr(example.grace_label), value: asStr(example.grace) },
            { label: asStr(example.join_label), value: asStr(example.join) },
          ]
        : undefined,
      summary: example
        ? clean({
            minutes: asStr(example.minutes),
            unit: asStr(example.minutes_label),
            badge: asStr(example.status),
            formula: asStr(example.note),
          })
        : undefined,
    });
  }

  const recordings = asObj(content.recordings);
  if (recordings) {
    out.driveRecordingsFeature = clean({
      title: asStr(recordings.title),
      description: asStr(recordings.text),
      bullets: asStringArray(recordings.checks),
      items: asArr(recordings.uploads)?.map((item, index) => {
        const upload = asObj(item) ?? {};
        return {
          id: `upload-${index}`,
          title: asStr(upload.title) ?? "",
          subtitle: asStr(upload.meta) ?? "",
          statusLabel: asStr(upload.status) ?? "",
          statusType: uploadStatusType(upload.status),
        };
      }),
    });
  }

  const links = asObj(content.links);
  if (links) {
    const button = asObj(links.button);
    out.accessLinksFeature = clean({
      title: asStr(links.title),
      description: asStr(links.text),
      ctaLabel: asStr(button?.label),
      ctaTo: mapRoute(button?.to),
      links: asArr(links.items)?.map((item, index) => {
        const link = asObj(item) ?? {};
        return {
          id: `link-${index}`,
          title: asStr(link.title) ?? "",
          subtitle: asStr(link.meta) ?? "",
          status: asStr(links.status) ?? "Active",
        };
      }),
    });
  }

  const roles = asObj(content.roles);
  if (roles) {
    out.rolesData = clean({
      title: asStr(roles.title),
      subtitle: asStr(roles.text),
      roles: asArr(roles.items)?.map((item) => {
        const role = asObj(item) ?? {};
        return {
          name: asStr(role.title) ?? "",
          description: asStr(role.text) ?? "",
        };
      }),
    });
  }

  const pricing = asObj(content.pricing);
  if (pricing) {
    out.pricingHeader = clean({
      title: asStr(pricing.title),
      subtitle: asStr(pricing.text),
    });
  }

  const faq = asObj(content.faq);
  if (faq) {
    out.faqHeader = clean({ title: asStr(faq.title) });
    out.faqItems = asArr(faq.items)?.map((item, index) => {
      const entry = asObj(item) ?? {};
      return {
        id: `faq-${index}`,
        question: asStr(entry.q) ?? "",
        answer: asStr(entry.a) ?? "",
      };
    });
  }

  const quotes = asObj(content.quotes);
  if (quotes) {
    out.testimonialsData = clean({
      title: asStr(quotes.title),
      subtitle: asStr(quotes.text),
      items: asArr(quotes.items)?.map((item, index) => {
        const quote = asObj(item) ?? {};
        return {
          id: `quote-${index}`,
          quote: asStr(quote.text) ?? "",
          author: asStr(quote.name) ?? "",
          role: asStr(quote.role) ?? "",
          initials: asStr(quote.initials) ?? "",
        };
      }),
    });
  }

  const more = asObj(content.more);
  if (more) {
    out.exploreHeader = clean({ title: asStr(more.title) });
    out.exploreCards = asArr(more.items)?.map((item, index) => {
      const card = asObj(item) ?? {};
      const link = asObj(card.link);
      return {
        id: `more-${index}`,
        title: asStr(card.title) ?? "",
        description: asStr(card.text) ?? "",
        linkLabel: asStr(link?.label) ?? "",
        to: mapRoute(link?.to) ?? "/",
      };
    });
  }

  return out;
}

function uploadStatusType(status: unknown): "uploaded" | "uploading" | "retrying" {
  const value = (asStr(status) ?? "").toLowerCase();
  if (value.includes("retry")) return "retrying";
  if (value.includes("uploading")) return "uploading";
  return "uploaded";
}

function adaptFeatures(content: Content): Content {
  const out: Content = {};

  const hero = asObj(content.hero);
  if (hero) {
    out.hero = clean({
      pill: asStr(hero.badge),
      title: asStr(hero.title),
      subtitle: asStr(hero.text),
    });
  }

  const parts = asObj(content.parts);
  const office = asObj(content.office);
  const attendance = asObj(content.attendance);
  const reports = asObj(content.reports);
  const schedules = asObj(content.schedules);
  const recordings = asObj(content.recordings);
  const access = asObj(content.access);

  const sixParts: Content = clean({
    heading: asStr(parts?.title),
    subheading: asStr(parts?.text),
  });

  if (office) {
    sixParts.virtualOffice = clean({
      title: asStr(office.title),
      description: asStr(office.text),
      rooms: asArr(office.rooms)?.map((item) => {
        const room = asObj(item) ?? {};
        return { name: asStr(room.name) ?? "", meta: asStr(room.tag) ?? "" };
      }),
      footerSummary: asStr(office.presence),
      demoLinkLabel: asStr(asObj(office.demo)?.label),
      demoLinkTo: mapRoute(asObj(office.demo)?.to),
    });
  }

  if (attendance) {
    sixParts.smartAttendance = clean({
      title: asStr(attendance.title),
      subtitle: asStr(attendance.text),
      badge: asStr(attendance.status),
      rows: asArr(attendance.timeline)?.map((item) => {
        const row = asObj(item) ?? {};
        return { label: asStr(row.label) ?? "", time: asStr(row.time) ?? "" };
      }),
    });
  }

  if (reports) {
    sixParts.reports = clean({
      title: asStr(reports.title),
      subtitle: asStr(reports.text),
      metric: asStr(reports.metric),
      delta: asStr(reports.trend),
      caption: asStr(reports.caption),
    });
  }

  if (schedules) {
    sixParts.schedules = clean({
      title: asStr(schedules.title),
      subtitle: asStr(schedules.text),
      // Day letters come from the API; bar positions/colours stay in the UI.
      blocks: asStringArray(schedules.days)?.map((day) => ({ day })),
    });
  }

  if (recordings) {
    sixParts.recordings = clean({
      title: asStr(recordings.title),
      subtitle: asStr(recordings.text),
      items: asArr(recordings.uploads)?.map((item, index) => {
        const upload = asObj(item) ?? {};
        return {
          id: `recording-${index}`,
          title: asStr(upload.title) ?? "",
          status: asStr(upload.status) ?? "",
          statusType: uploadStatusType(upload.status),
        };
      }),
    });
  }

  if (access) {
    sixParts.accessLinks = clean({
      title: asStr(access.title),
      subtitle: asStr(access.text),
      items: asArr(access.doors)?.map((item, index) => {
        const door = asObj(item) ?? {};
        return {
          id: `door-${index}`,
          title: asStr(door.label) ?? "",
          meta: asStr(door.meta) ?? "",
        };
      }),
    });
  }

  if (Object.keys(sixParts).length) out.sixParts = sixParts;

  const details = asObj(content.details);
  if (details) {
    const items = asArr(details.items) ?? [];
    out.detailsComparison = clean({
      heading: asStr(details.title),
      subheading: asStr(details.text),
      usualSheet: {
        title: asStr(details.sheet_title),
        rows: items.map((item, index) => {
          const row = asObj(item) ?? {};
          return {
            id: `usual-${index}`,
            label: asStr(row.label) ?? "",
            detail: asStr(row.sheet) ?? "",
          };
        }),
      },
      withCirvo: {
        title: asStr(details.cirvo_title),
        rows: items.map((item, index) => {
          const row = asObj(item) ?? {};
          return {
            id: `cirvo-${index}`,
            detail: asStr(row.cirvo) ?? "",
          };
        }),
      },
    });
  }

  return out;
}

function adaptAbout(content: Content): Content {
  const out: Content = {};

  const hero = asObj(content.hero);
  if (hero) {
    out.hero = clean({
      pill: asStr(hero.badge),
      title: asStr(hero.title),
      subtitle: asStr(hero.text),
      stats: asArr(content.stats)?.map((item, index) => {
        const stat = asObj(item) ?? {};
        return {
          id: `stat-${index}`,
          value: asStr(stat.value) ?? "",
          label: asStr(stat.label) ?? "",
        };
      }),
    });
  }

  const story = asObj(content.story);
  if (story) {
    out.ourStory = clean({
      title: asStr(story.title),
      paragraphs: asStringArray(story.paragraphs),
    });
  }

  const beliefs = asObj(content.beliefs);
  if (beliefs) {
    out.ourPrinciples = clean({
      heading: asStr(beliefs.title),
      items: asArr(beliefs.items)?.map((item, index) => {
        const belief = asObj(item) ?? {};
        return {
          id: `belief-${index}`,
          title: asStr(belief.title) ?? "",
          subtitle: asStr(belief.tagline) ?? "",
          headline: asStr(belief.headline) ?? "",
          // The full sentence comes from the API; drop the default second half.
          headlineMuted: belief.headline !== undefined ? "" : undefined,
          productLabel: asStr(beliefs.in_product),
          productDescription: asStr(belief.product),
          bars: asArr(belief.meters)?.map((meter, meterIndex) => {
            const bar = asObj(meter) ?? {};
            return {
              id: `belief-${index}-meter-${meterIndex}`,
              label: asStr(bar.label) ?? "",
              percent: typeof bar.value === "number" ? bar.value : 0,
            };
          }),
        };
      }),
    });
  }

  const team = asObj(content.team);
  if (team) {
    out.ourTeam = clean({
      heading: asStr(team.title),
      members: asArr(team.items)?.map((item, index) => {
        const member = asObj(item) ?? {};
        return {
          id: `member-${index}`,
          initials: asStr(member.initials) ?? "",
          statusLabel: asStr(member.status) ?? "",
          name: asStr(member.name) ?? "",
          role: asStr(member.role) ?? "",
          bio: asStr(member.bio) ?? "",
        };
      }),
    });
  }

  return out;
}

function adaptPricing(content: Content): Content {
  const out: Content = {};

  const hero = asObj(content.hero);
  const period = asObj(content.period);

  if (hero || period) {
    out.overview = clean({
      heading: asStr(hero?.title),
      subheading: asStr(hero?.text),
      billingOptions: period
        ? [
            { id: "month", label: asStr(period.monthly) ?? "" },
            { id: "year", label: asStr(period.yearly) ?? "" },
          ]
        : undefined,
    });
  }

  const compare = asObj(content.compare);
  if (compare) {
    const yes = asStr(compare.yes) ?? "Included";
    const no = asStr(compare.no) ?? "Not listed";
    const cell = (value: unknown): string => {
      const text = asStr(value);
      if (text === "yes") return yes;
      if (text === "no") return no;
      return text ?? "";
    };

    out.comparePlans = clean({
      heading: asStr(compare.title),
      subheading: asStr(compare.text),
      firstColumnTitle: asStr(compare.features_label),
      firstColumnSubtitle: asStr(compare.period_label),
      footnote: asStr(compare.note),
      groups: asArr(compare.groups)?.map((group, groupIndex) => {
        const block = asObj(group) ?? {};
        return {
          id: `group-${groupIndex}`,
          title: asStr(block.title) ?? "",
          rows: asArr(block.rows)?.map((row, rowIndex) => {
            const line = asObj(row) ?? {};
            const values = asArr(line.values) ?? [];
            return {
              id: `group-${groupIndex}-row-${rowIndex}`,
              label: asStr(line.label) ?? "",
              starter: cell(values[0]),
              academy: cell(values[1]),
              institution: cell(values[2]),
            };
          }),
        };
      }),
    });
  }

  return out;
}

function adaptSecurity(content: Content): Content {
  const out: Content = {};

  const hero = asObj(content.hero);
  if (hero) {
    out.hero = clean({
      pill: asStr(hero.badge),
      title: asStr(hero.title),
      subtitle: asStr(hero.text),
      features: asArr(content.pillars)?.map((item, index) => {
        const pillar = asObj(item) ?? {};
        return {
          id: `pillar-${index}`,
          title: asStr(pillar.title) ?? "",
          description: asStr(pillar.text) ?? "",
        };
      }),
    });
  }

  const protect = asObj(content.protect);
  const report = asObj(content.report);
  if (protect || report) {
    out.howWeProtect = clean({
      heading: asStr(protect?.title),
      columns: asArr(protect?.columns)?.map((column, index) => ({
        id: `protect-${index}`,
        items: asStringArray(column) ?? [],
      })),
      vulnerabilityBanner: report
        ? clean({
            title: asStr(report.title),
            description: asStr(report.text),
            ctaLabel: asStr(asObj(report.button)?.label),
            ctaHref: mapRoute(asObj(report.button)?.to),
          })
        : undefined,
    });
  }

  return out;
}

function adaptHelp(content: Content): Content {
  const out: Content = {};

  const hero = asObj(content.hero);
  const search = asObj(content.search);
  if (hero) {
    out.hero = clean({
      pill: asStr(hero.badge),
      title: asStr(hero.title),
      subtitle: asStr(hero.text),
      searchPlaceholder: asStr(search?.placeholder),
      categories: asArr(content.topics)?.map((item) => {
        const topic = asObj(item) ?? {};
        return {
          id: asStr(topic.id) ?? "",
          title: asStr(topic.title) ?? "",
          description: asStr(topic.text) ?? "",
        };
      }),
    });
  }

  const labels = asObj(content.labels);
  const support = asObj(content.support);
  if (labels || support) {
    out.mostRead = clean({
      heading: asStr(labels?.most_read),
      articles: asArr(content.articles)
        ?.filter((item) => Boolean(asObj(item)?.top))
        .map((item, index) => {
          const article = asObj(item) ?? {};
          return {
            id: `article-${index}`,
            title: asStr(article.q) ?? "",
            categoryId: asStr(article.topic) ?? "",
            summary: asStr(article.a) ?? "",
          };
        }),
      supportBanner: support
        ? clean({
            title: asStr(support.title),
            description: asStr(support.text),
            ctaLabel: asStr(asObj(support.button)?.label),
            ctaTo: mapRoute(asObj(support.button)?.to),
          })
        : undefined,
    });
  }

  return out;
}

function adaptContact(content: Content): Content {
  const out: Content = {};

  const hero = asObj(content.hero);
  const form = asObj(content.form);
  if (hero || form) {
    out.contact = clean({
      pill: asStr(hero?.badge),
      title: asStr(hero?.title),
      subtitle: asStr(hero?.text),
      formTitle: asStr(form?.title),
      formLabels: form
        ? {
            name: asStr(form.name),
            organization: asStr(form.organization),
            phone: asStr(form.phone),
            email: asStr(form.email),
            teamSize: asStr(form.size),
            message: asStr(form.message),
          }
        : undefined,
      teamSizes: asStringArray(form?.sizes),
      submitLabel: asStr(form?.submit),
      sentMessage: asStr(form?.sent),
      infoCards: asArr(content.reach)?.map((item, index) => {
        const reach = asObj(item) ?? {};
        return {
          id: `reach-${index}`,
          label: asStr(reach.label) ?? "",
          value: asStr(reach.value) ?? "",
        };
      }),
    });
  }

  return out;
}

const ADAPTERS: Record<SitePage, (content: Content) => Content> = {
  home: adaptHome,
  features: adaptFeatures,
  about: adaptAbout,
  pricing: adaptPricing,
  security: adaptSecurity,
  help: adaptHelp,
  contact: adaptContact,
  careers: () => ({}),
  terms: () => ({}),
};

/**
 * Translate one page's API content into section overrides
 * keyed by the section names used in `useSiteSection`.
 */
export function adaptSiteContent(
  page: SitePage,
  content: unknown
): Record<string, Content> {
  if (!isPlainObject(content)) return {};
  return ADAPTERS[page](content as Content) as Record<string, Content>;
}
