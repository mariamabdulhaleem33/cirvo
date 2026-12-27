import { asArr, asObj, asStr, asStringArray, clean } from "./shared";
import type { Content } from "./shared";

export function adaptAbout(content: Content): Content {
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
