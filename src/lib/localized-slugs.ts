import { locales, type Locale } from "@/i18n/config";
import { RESERVED_SLUGS } from "./campaign-slug";

export type Slugs = Record<Locale, string>;
export const slugKey = { ka: "slugKa", en: "slugEn", ru: "slugRu" } as const;
export type Address = {
  slug: string;
  slugKa?: string | null;
  slugEn?: string | null;
  slugRu?: string | null;
  slugHistory?: unknown;
};

export function slugsFor(doc: Address): Slugs {
  return { ka: doc.slugKa || doc.slug, en: doc.slugEn || doc.slug, ru: doc.slugRu || doc.slug };
}

export function decodeSlug(value: string) {
  try {
    return decodeURIComponent(value).normalize("NFC");
  } catch {
    return "";
  }
}

export function validSlug(value: string, root: boolean) {
  return (
    value.length <= 120 &&
    /^[a-z0-9ა-ჰа-яё]+(?:-[a-z0-9ა-ჰа-яё]+)*$/u.test(value) &&
    (!root || !RESERVED_SLUGS.has(value))
  );
}

export function oldPaths(doc: Address, lang: Locale): string[] {
  const history = (doc.slugHistory as Partial<Record<Locale, unknown>> | null)?.[lang];
  return Array.from(
    new Set([
      doc.slug,
      ...(Array.isArray(history) ? history.filter((x): x is string => typeof x === "string") : []),
    ]),
  ).filter((x) => x && x !== slugsFor(doc)[lang]);
}

export function slugHistory(prev: Address | undefined, doc: Address) {
  return Object.fromEntries(
    locales.map((l) => [
      l,
      prev
        ? [...new Set([...oldPaths(prev, l), slugsFor(prev)[l], prev.slug])].filter(
            (s) => s !== slugsFor(doc)[l] && s !== doc.slug,
          )
        : [],
    ]),
  );
}

export function matchesSlug(doc: Address, lang: Locale, slug: string) {
  const key = decodeSlug(slug);
  return slugsFor(doc)[lang] === key || oldPaths(doc, lang).includes(key);
}

export function matchesEntry(
  row: { sharedSlug: string; slugs: Slugs; slugHistory?: unknown },
  lang: Locale,
  slug: string,
) {
  return matchesSlug(
    {
      slug: row.sharedSlug,
      slugKa: row.slugs.ka,
      slugEn: row.slugs.en,
      slugRu: row.slugs.ru,
      slugHistory: row.slugHistory,
    },
    lang,
    slug,
  );
}
