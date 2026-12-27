import { asArr, asObj, asStr, asStringArray, clean } from "./shared";
import type { Content } from "./shared";

export function adaptContact(content: Content): Content {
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
