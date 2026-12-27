import { adaptCta, asArr, asObj, asStr, asStringArray, clean, mapRoute } from "./shared";
import type { Content } from "./shared";
import { uploadStatusType } from "./features";

export function adaptHome(content: Content): Content {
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
