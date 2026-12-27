function toAsciiDigits(value: string): string {
  return value
    .replace(/[\u0660-\u0669]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0660),
    )
    .replace(/[\u06F0-\u06F9]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x06f0),
    );
}

export function normalizeStudentPhone(
  raw: string,
  defaultDialCode = "+20",
): string {
  const ascii = toAsciiDigits(raw).trim();
  const hasPlus = ascii.startsWith("+");
  const digitsOnly = ascii.replace(/\D/g, "");
  if (!digitsOnly) return "";

  if (hasPlus) return `+${digitsOnly}`;

  if (digitsOnly.startsWith("00")) {
    const intl = digitsOnly.replace(/^0+/, "");
    return intl ? `+${intl}` : "";
  }

  const dialDigits = toAsciiDigits(defaultDialCode)
    .replace(/\D/g, "")
    .replace(/^0+/, "");
  const safeDial = dialDigits || "20";

  if (
    !digitsOnly.startsWith("0") &&
    digitsOnly.startsWith(safeDial) &&
    digitsOnly.length >= 11
  ) {
    return `+${digitsOnly}`;
  }

  const localDigits = digitsOnly.replace(/^0+/, "");
  return localDigits ? `+${safeDial}${localDigits}` : "";
}

export function isValidInternationalPhone(phone: string): boolean {
  return /^\+[1-9]\d{7,14}$/.test(phone);
}

export function samePhoneNumber(a?: string | null, b?: string | null): boolean {
  if (!a || !b) return false;
  const da = toAsciiDigits(a).replace(/\D/g, "").replace(/^0+/, "");
  const db = toAsciiDigits(b).replace(/\D/g, "").replace(/^0+/, "");
  if (!da || !db) return false;
  if (da === db) return true;
  const [longer, shorter] = da.length >= db.length ? [da, db] : [db, da];
  return shorter.length >= 9 && longer.endsWith(shorter);
}
