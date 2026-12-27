import { asArr, asObj, asStr, clean, mapRoute } from "./shared";
import type { Content } from "./shared";

export function adaptHelp(content: Content): Content {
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
