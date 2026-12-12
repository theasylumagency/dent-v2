import { certificate } from "./certificate";
import "server-only";
import { cache } from "react";
import type { Locale } from "@/i18n/config";
import { cms, mediaUrl } from "./cms";
import { defaultFrame, frameStyles } from "./photo-frame";
import { media } from "./site";

const settings = cache(async (locale: Locale) => {
  const payload = await cms();
  return payload.findGlobal({ slug: "website", locale, fallbackLocale: false, depth: 1, overrideAccess: true });
});
export async function websiteCopy(locale: Locale) {
  return (await settings(locale)).copy;
}
export const getWebsite = cache(async (locale: Locale) => {
  const [data, ka] = await Promise.all([settings(locale), settings("ka")]);
  type Slot =
    | "facade"
    | "interiorOne"
    | "interiorTwo"
    | "poster"
    | "aboutPhoto"
    | "contactPhoto"
    | "cbct"
    | "trios"
    | "airflow"
    | "zoom";
  function photo(key: Slot, fallback = "") {
    const src = mediaUrl(data[key]) || mediaUrl(ka[key]) || fallback;
    const crop =
      data[(key + "Crop") as `${Slot}Crop`] ?? (!data[key] ? ka[(key + "Crop") as `${Slot}Crop`] : null);
    return { src, style: frameStyles(crop, defaultFrame(key)) };
  }
  const wide = mediaUrl(data.wide) || mediaUrl(ka.wide);
  const tall = mediaUrl(data.tall) || mediaUrl(data.wide) || mediaUrl(ka.tall) || wide;
  return {
    certificate: {
      ...certificate,
      pdf: mediaUrl(data.certificateFile) || mediaUrl(ka.certificateFile) || certificate.pdf,
      preview: mediaUrl(data.certificatePreview) || mediaUrl(ka.certificatePreview) || certificate.preview,
      issuer: data.issuer?.trim() || certificate.issuer,
      number: data.certificateNumber?.trim() || certificate.number,
      issuedOn: data.issuedOn || certificate.issuedOn,
      validUntil: data.validUntil || certificate.validUntil,
    },
    facade: photo("facade", media.exterior),
    interior: [photo("interiorOne", media.interior[0]), photo("interiorTwo", media.interior[1])],
    about: photo("aboutPhoto", media.interior[0]),
    contact: photo("contactPhoto", "/images/contact/exterior.webp"),
    technology: { cbct: photo("cbct"), trios: photo("trios"), airflow: photo("airflow"), zoom: photo("zoom") },
    hero: { poster: photo("poster", media.heroPoster), wide, tall, still: Boolean(data.still ?? ka.still) },
  };
});
export type HeroAssets = Awaited<ReturnType<typeof getWebsite>>["hero"];
