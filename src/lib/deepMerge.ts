/**
 * Merge editable API copy over the built-in (default) copy.
 *
 * Rules:
 *  - plain objects are merged recursively;
 *  - arrays are replaced wholesale (a partial array would break the UI);
 *  - `undefined` / missing keys keep the default;
 *  - any other value (string, number, boolean, null) overrides the default.
 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

export function deepMerge<T>(base: T, override: unknown): T {
  if (override === undefined) return base;

  if (Array.isArray(base) && Array.isArray(override)) {
    // Object arrays merge item by item, so UI-only fields (icons, colours,
    // ids) from the built-in copy survive a text-only override.
    if (
      base.length > 0 &&
      override.length > 0 &&
      base.every(isPlainObject) &&
      override.every(isPlainObject)
    ) {
      // The API list is authoritative for the item count; matching items keep
      // their UI-only fields (icons, colours, ids) from the built-in copy.
      return Array.from({ length: override.length }, (_, index) =>
        index < base.length
          ? deepMerge(base[index], override[index])
          : override[index]
      ) as T;
    }
    return override as T;
  }

  if (Array.isArray(base) || Array.isArray(override)) {
    return (override === undefined ? base : override) as T;
  }

  if (isPlainObject(base) && isPlainObject(override)) {
    const output: Record<string, unknown> = { ...base };
    for (const [key, value] of Object.entries(override)) {
      output[key] = deepMerge(base[key], value);
    }
    return output as T;
  }

  return override as T;
}
