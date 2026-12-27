export function toLocalIsoDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function shiftIsoDate(isoDate: string, daysOffset: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + daysOffset);
  return toLocalIsoDate(date);
}

export function getOffsetIsoDate(daysOffset: number): string {
  return shiftIsoDate(toLocalIsoDate(), daysOffset);
}

export function startOfWeekIsoDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  const daysSinceMonday = (date.getDay() + 6) % 7;
  return shiftIsoDate(isoDate, -daysSinceMonday);
}

export function dateRangeIncludesToday(range?: { from?: string; to?: string }): boolean {
  if (!range?.from && !range?.to) return true;
  const today = toLocalIsoDate();
  return (!range.from || today >= range.from) && (!range.to || today <= range.to);
}

export function formatReadableDate(
  isoDate: string,
  language: string = "en"
): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatCompactDate(
  isoDate: string,
  language: string = "en",
  withYear: boolean = true,
): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", {
    day: "2-digit",
    month: withYear ? "short" : "2-digit",
    ...(withYear ? { year: "numeric" } : {}),
  }).format(date);
}
