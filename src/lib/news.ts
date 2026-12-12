import {slugsFor,type Address,matchesEntry} from "./localized-slugs";
import {frameStyles} from "./photo-frame";
import type { Locale } from "@/i18n/config";
import { cms, mediaAlt, mediaUrl, toBlocks } from "./cms";
import { postCategories, type Post, type PostCategory } from "./news-shared";
import { route } from "./routes";

/**
 * Posts — news and guides — read from Payload's `posts` collection.
 *
 * The exported shapes are unchanged from the version that held the content
 * inline, so the pages and `PostCard` did not have to be touched beyond
 * awaiting these functions. That was the point of writing the stand-in
 * module to the collection's shape in the first place.
 *
 * Georgian fallback is Payload's, not ours: `localization.fallback` is on in
 * `payload.config.ts` with `defaultLocale: "ka"`, so an untranslated post
 * comes back as Georgian rather than empty. `isFallback` is derived by
 * comparing against the Georgian title — Payload does not report whether a
 * value was translated or inherited, and the reader deserves to be told.
 */

/* Re-exported so server callers can keep importing everything from one
   place. Client components must import from `./news-shared` directly — see
   the note at the top of that file. */
export { formatPostDate, postCategories } from "./news-shared";
export type { Block, Post, PostCategory } from "./news-shared";

const FALLBACK_LOCALE: Locale = "ka";

type PostDoc = Address & {
  slug: string;
  category: PostCategory;
  publishedAt: string;
  updatedAt?: string;
  cover?: unknown;
  coverLocal?:unknown;
  coverCrop?:unknown;
  title: string;
  excerpt: string;
  body?: unknown;
  metaTitle?: string | null;
  metaDescription?: string | null;
};

function toPost(doc: PostDoc, lang: Locale, kaTitle: string | undefined): Post {
  return {
    slug: slugsFor(doc)[lang], sharedSlug:doc.slug,slugs:slugsFor(doc),slugHistory:doc.slugHistory,
    framing:frameStyles(doc.coverCrop,{}),
    category: doc.category,
    /* Stored as a timestamp, rendered as a date. Trimming here keeps
       `<time dateTime>` valid and the sort stable. */
    publishedAt: String(doc.publishedAt).slice(0, 10),
    cover: mediaUrl(doc.coverLocal ?? doc.cover),
    coverAlt: mediaAlt(doc.coverLocal ?? doc.cover, doc.title),
    href: `${route(lang, "news")}/${slugsFor(doc)[lang]}`,
    title: doc.title,
    excerpt: doc.excerpt,
    body: toBlocks(doc.body, lang),
    metaTitle: doc.metaTitle?.trim() ?? "",
    metaDescription: doc.metaDescription?.trim() ?? "",
    /* Falls back to the publication date rather than to "now": a sitemap
       that reports the current time as the last modification is worse than
       one that reports a date slightly in the past. */
    updatedAt: doc.updatedAt ?? doc.publishedAt,
    isFallback: lang !== FALLBACK_LOCALE && kaTitle !== undefined && doc.title === kaTitle,
  };
}

async function findPosts(lang: Locale) {
  const payload = await cms();

  const [localised, georgian] = await Promise.all([
    payload.find({
      collection: "posts",
      locale: lang,
      depth: 1,
      pagination:false,
      sort: "-publishedAt",
      where: { _status: { equals: "published" } },
    }),
    /* Titles only, purely to detect untranslated documents. Cheap, and it
       avoids inventing a "translated" flag the CMS does not store. */
    lang === FALLBACK_LOCALE
      ? Promise.resolve(null)
      : payload.find({
          collection: "posts",
          locale: FALLBACK_LOCALE,
          depth: 0,
          pagination:false,
          where: { _status: { equals: "published" } },
        }),
  ]);

  const kaTitles = new Map<string, string>(
    (georgian?.docs ?? []).map((doc) => [String(doc.slug), String(doc.title)]),
  );

  return (localised.docs as unknown as PostDoc[]).map((doc) =>
    toPost(doc, lang, kaTitles.get(doc.slug)),
  );
}

export async function getPosts(lang: Locale): Promise<Post[]> {
  return findPosts(lang);
}

export async function getPost(slug: string, lang: Locale): Promise<Post | null> {
  const posts = await findPosts(lang);
  return posts.find((post) => matchesEntry(post,lang,slug)) ?? null;
}

/** Drives `generateStaticParams`. */
export async function getPostSlugs(lang:Locale): Promise<string[]> {
  return (await getPostIndex()).map((entry) => entry.slugs[lang]);
}

/**
 * Slug plus last-edit date, for the sitemap.
 *
 * The slug alone was not enough: with only a list of slugs the sitemap had
 * nothing to put in `<lastmod>` and used the render time for every URL, so
 * an article edited six months ago and one edited this morning claimed the
 * same date — and that date was "now", every crawl.
 */
export async function getPostIndex(): Promise<{ slug: string; slugs: import("./localized-slugs").Slugs; updatedAt: string }[]> {
  const payload = await cms();
  const result = await payload.find({
    collection: "posts",
    locale: FALLBACK_LOCALE,
    depth: 0,
    pagination:false,
    where: { _status: { equals: "published" } },
  });
  return result.docs.map((doc) => ({
    slug: String(doc.slug),slugs:slugsFor(doc),
    updatedAt: String(doc.updatedAt ?? doc.publishedAt),
  }));
}

/** Only the categories that actually have posts — an empty filter tab is a dead end. */
export async function getUsedCategories(): Promise<PostCategory[]> {
  const posts = await findPosts(FALLBACK_LOCALE);
  const used = new Set(posts.map((post) => post.category));
  return postCategories.filter((category) => used.has(category));
}

