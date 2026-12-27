export function normalizePhone(
  values: Record<string, string>,
  fieldName = "phone-number",
  defaultCountryCode = "+20"
): string {
  const countryCode = (values[`${fieldName}-code`] ?? defaultCountryCode).trim();
  const rawPhone = (values[fieldName] ?? "")
    .replace(/\s+/g, "")
    .replace(/^0+/, "");

  if (rawPhone) {
    const cleanCode = countryCode.startsWith("+") ? countryCode : `+${countryCode}`;
    return `${cleanCode}${rawPhone}`;
  }

  return (values[`${fieldName}-full`] ?? "").replace(/\s+/g, "");
}

export function noop(): void {}
