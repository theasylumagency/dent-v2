import { ValidationError, type CollectionBeforeChangeHook, type Field } from "payload";
import { locales, localeLabels } from "@/i18n/config";
import { type Address, oldPaths, slugHistory, slugKey, slugsFor, validSlug } from "@/lib/localized-slugs";

export const urlFields = (): Field[] => [
  {
    type: "collapsible",
    label: "მისამართები ენების მიხედვით",
    admin: { position: "sidebar", initCollapsed: true },
    fields: locales.map((l) => ({
      name: slugKey[l],
      type: "text",
      label: localeLabels[l].native,
      index: true,
      admin: {
        description: "ცარიელი ველი იყენებს საერთო მისამართს. გამოიყენეთ პატარა ასოები, ციფრები და დეფისი.",
      },
    })),
  },
  {
    name: "slugHistory",
    type: "json",
    admin: { hidden: true },
    access: { create: () => false, update: () => false },
  },
];

export const checkURLs: CollectionBeforeChangeHook = async ({ req, collection, data, originalDoc }) => {
  const doc: Address = { ...originalDoc, ...data };
  const root = collection.slug === "landing-pages";
  if (!doc.slug) return data;
  const fail = (path: string, message: string) => {
    throw new ValidationError({ errors: [{ path, message }] });
  };
  for (const l of locales) {
    const key = slugKey[l];
    if (typeof doc[key] === "string") data[key] = doc[key] = doc[key]!.trim().normalize("NFC") || null;
    if (doc[key] && !validSlug(doc[key]!, root))
      fail(key, "მისამართი დაკავებულია სისტემის მიერ ან არასწორი ფორმატითაა შეყვანილი.");
  }
  doc.slugHistory = data.slugHistory = slugHistory(originalDoc, doc);
  // Check the shared fallback, live aliases and retained links, including draft rows.
  const siblings = await req.payload.find({
    collection: collection.slug,
    req,
    overrideAccess: true,
    depth: 0,
    pagination: false,
    select: { slug: true, slugKa: true, slugEn: true, slugRu: true, slugHistory: true },
    ...(originalDoc?.id ? { where: { id: { not_equals: originalDoc.id } } } : {}),
  });
  for (const l of locales) {
    const claimed = new Set([slugsFor(doc)[l], ...oldPaths(doc, l)]);
    for (const row of siblings.docs as Address[]) {
      if ([slugsFor(row)[l], ...oldPaths(row, l)].some((s) => claimed.has(s))) {
        fail(
          doc[slugKey[l]] ? slugKey[l] : "slug",
          "ეს მისამართი უკვე ეკუთვნის სხვა ჩანაწერს (" + localeLabels[l].native + ").",
        );
      }
    }
  }
  return data;
};
