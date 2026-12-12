import type { CSSProperties } from "react";
import Image, { getImageProps } from "next/image";
import {frameStyles} from "@/lib/photo-frame";

import type { LandingPage } from "@/payload-types";
import type { LandingCopy } from "@/lib/landing-copy";
import { landingMediaAsset, type LandingMediaAsset } from "@/lib/landing-pages";
import LandingCtaLink from "./LandingCtaLink";

/**
 * The first screen.
 *
 * Unlike the rest of the page this animates on load rather than on scroll —
 * a campaign visitor lands here, and there is nothing above the fold to
 * scroll into view. Eyebrow, headline, subheadline and button rise in
 * sequence at 90ms apart, which is long enough to read as deliberate and
 * short enough that the button is clickable well inside the first second.
 */

function HeroPicture({
  desktop,
  mobile,
  sizes,
  desktopCrop,mobileCrop,
}: {
  desktop: LandingMediaAsset;
  mobile: LandingMediaAsset | null;
  sizes: string;
  desktopCrop:unknown; mobileCrop:unknown;
}) {
  const wide=frameStyles(desktopCrop,desktop.focus);
  const small=mobile ? frameStyles(mobileCrop,mobile.focus):wide;
  const frame={...wide,...Object.fromEntries(Object.entries(small).filter(([key])=>key.endsWith("-mobile")))};

  if (!mobile || mobile.url === desktop.url) {
    return (
      <Image
        src={desktop.url}
        alt={desktop.alt}
        fill
        sizes={sizes}
        fetchPriority="high"
        className="object-cover"
        data-slot="landingHero" data-frame="" style={frame}
      />
    );
  }

  const common = { alt: mobile.alt || desktop.alt, sizes };
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    ...common,
    src: desktop.url,
    width: desktop.width,
    height: desktop.height,
  });
  const {
    props: { srcSet: mobileSrcSet, ...mobileProps },
  } = getImageProps({
    ...common,
    src: mobile.url,
    width: mobile.width,
    height: mobile.height,
  });

  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktopSrcSet} />
      <source media="(max-width: 767px)" srcSet={mobileSrcSet} />
      {/* `fetchPriority`, rather than deprecated `priority`, avoids eagerly
          downloading both art-directed sources on a single viewport. */}
      <img
        {...mobileProps}
        alt={mobile.alt || desktop.alt}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover"
        data-slot="landingHero" data-frame="" style={frame}
      />
    </picture>
  );
}

/** Staggered entrance. One wrapper per line so the delays stay declarative. */
function Rise({
  delay,
  className = "",
  children,
}: {
  delay: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`lp-rise ${className}`} style={{ "--lp-delay": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

function HeroCopy({
  campaign,
  copy,
  dark = false,
}: {
  campaign: LandingPage;
  copy: LandingCopy;
  dark?: boolean;
}) {
  const { hero } = campaign;
  const context = { landingSlug: campaign.slug, campaignName: campaign.campaignName };

  return (
    <div className={dark ? "on-dark min-w-0 [overflow-wrap:anywhere]" : "min-w-0 [overflow-wrap:anywhere]"}>
      {hero.eyebrow ? (
        <Rise delay={0}>
          <p className="eyebrow">{hero.eyebrow}</p>
        </Rise>
      ) : null}

      <Rise delay={hero.eyebrow ? 90 : 0}>
        <h1 className="mt-6 max-w-4xl font-display text-[clamp(1.55rem,7vw,6.5rem)] [overflow-wrap:anywhere] text-balance leading-[1.15] tracking-[-0.025em] text-ink-900">
          {hero.headline}
        </h1>
      </Rise>

      {hero.subheadline ? (
        <Rise delay={180}>
          <p className="mt-7 max-w-2xl text-base leading-relaxed text-ink-700 sm:text-lg">
            {hero.subheadline}
          </p>
        </Rise>
      ) : null}

      <Rise delay={270}>
        <LandingCtaLink href="#landing-lead-form" context={context} className="btn-primary mt-9">
          {copy.heroCta}
        </LandingCtaLink>
      </Rise>
    </div>
  );
}

export default function LandingHero({
  campaign,
  copy,
}: {
  campaign: LandingPage;
  copy: LandingCopy;
}) {
  const { hero } = campaign;
  const mobile = landingMediaAsset(hero.mobileImageLocal ?? hero.mobileImage, "card");
  const desktop = landingMediaAsset(hero.desktopImageLocal ?? hero.desktopImage, "wide") ?? mobile;
  const hasImage = hero.layout !== "copy-only" && Boolean(desktop);

  if (hero.layout === "full-bleed" && desktop) {
    return (
      <section className="relative min-h-[min(780px,calc(100dvh-5rem))] overflow-hidden bg-brand-950">
        <HeroPicture desktop={desktop} mobile={mobile} sizes="100vw" desktopCrop={hero.desktopImageCrop} mobileCrop={hero.mobileImageCrop} />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,18,29,0.86)_0%,rgba(4,18,29,0.54)_55%,rgba(4,18,29,0.2)_100%)]" aria-hidden="true" />
        <div className="shell relative flex min-h-[min(780px,calc(100dvh-5rem))] items-end py-20 sm:items-center sm:py-24">
          <div className="min-w-0 max-w-full sm:max-w-3xl [&_h1]:text-ivory-50 [&_p:not(.eyebrow)]:text-ivory-200">
            <HeroCopy campaign={campaign} copy={copy} dark />
          </div>
        </div>
      </section>
    );
  }

  if (hero.layout === "centered-editorial") {
    return (
      <section className="overflow-hidden border-b border-ivory-400 bg-ivory-100 py-20 sm:py-28">
        <div className="shell">
          <div className="mx-auto max-w-4xl text-center [&_.eyebrow]:justify-center [&_h1]:mx-auto [&_p:not(.eyebrow)]:mx-auto">
            <HeroCopy campaign={campaign} copy={copy} />
          </div>
          {desktop ? (
            <div className="relative mt-14 aspect-[16/9] overflow-hidden rounded-[2rem] shadow-lift sm:mt-18">
              <HeroPicture desktop={desktop} mobile={mobile} sizes="(min-width: 1280px) 1180px, 92vw" desktopCrop={hero.desktopImageCrop} mobileCrop={hero.mobileImageCrop} />
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  if (!hasImage) {
    return (
      <section className="relative overflow-hidden border-b border-ivory-400 bg-ivory-100 py-24 sm:py-32">
        <div className="aura -right-32 top-0 h-[30rem] w-[30rem] opacity-30" aria-hidden="true" />
        <div className="shell relative max-w-5xl">
          <HeroCopy campaign={campaign} copy={copy} />
        </div>
      </section>
    );
  }

  const imageFirst = hero.layout === "image-left";
  return (
    <section className="overflow-hidden border-b border-ivory-400 bg-ivory-100">
      <div className="shell grid min-h-[650px] grid-cols-1 items-center gap-12 py-16 lg:grid-cols-12 lg:gap-16 lg:py-20">
        <div className={`min-w-0 lg:col-span-6 ${imageFirst ? "lg:order-2" : ""}`}>
          <HeroCopy campaign={campaign} copy={copy} />
        </div>
        <div className={`relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-lift min-w-0 lg:col-span-6 lg:aspect-[5/6] ${imageFirst ? "lg:order-1" : ""}`}>
          <HeroPicture desktop={desktop!} mobile={mobile} sizes="(min-width: 1280px) 560px, (min-width: 1024px) 48vw, 92vw" desktopCrop={hero.desktopImageCrop} mobileCrop={hero.mobileImageCrop} />
        </div>
      </div>
    </section>
  );
}
