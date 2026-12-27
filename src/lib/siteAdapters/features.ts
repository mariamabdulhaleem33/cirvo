import { asArr, asObj, asStr, asStringArray, clean, mapRoute } from "./shared";
import type { Content } from "./shared";

export function uploadStatusType(status: unknown): "uploaded" | "uploading" | "retrying" {
  const value = (asStr(status) ?? "").toLowerCase();
  if (value.includes("retry")) return "retrying";
  if (value.includes("uploading")) return "uploading";
  return "uploaded";
}

export function adaptFeatures(content: Content): Content {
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
