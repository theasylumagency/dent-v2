import { notFound } from "next/navigation";
import { preload } from "react-dom";

import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import Hero from "@/components/home/Hero";
import Clinic from "@/components/home/Clinic";
import QualityCertification from "@/components/home/QualityCertification";
import Services from "@/components/home/Services";
import Atmosphere from "@/components/home/Atmosphere";
import CasesTeaser from "@/components/home/CasesTeaser";
import LeadDoctor from "@/components/home/LeadDoctor";
import Team from "@/components/home/Team";
import Technology from "@/components/home/Technology";
import Faq from "@/components/home/Faq";
import FinalBookingCta from "@/components/home/FinalBookingCta";
import { isRouteReady } from "@/lib/routes";
import {getWebsite} from "@/lib/website";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const locale = lang as Locale;
  const [dict,website] = await Promise.all([getDictionary(locale),getWebsite(locale)]);

  /* The poster is the homepage's LCP, but no longer a locale-layout concern:
     campaign pages and inner routes must not pay for homepage hero media. */
  preload(website.hero.poster.src, {
    as: "image",
    fetchPriority: "high",
  });

  return (
    <>
      <Hero assets={website.hero} dict={dict} lang={locale} />
      <Clinic dict={dict} lang={locale} />
      <QualityCertification dict={dict} lang={locale} />
      <Services dict={dict} lang={locale} />
      <Atmosphere dict={dict} lang={locale} />
      {/* The trust band closes on a claim about trust over the clinic's own
          front door. This is the door to where that claim is evidenced
          clinically — and a door to an empty room is worse than no door, so
          it waits on the same launch switch as the page it opens
          (`routeReady.cases`). */}
      {isRouteReady("cases") ? <CasesTeaser dict={dict} lang={locale} /> : null}
      <LeadDoctor dict={dict} lang={locale} />
      <Team dict={dict} lang={locale} />
      <Technology dict={dict} lang={locale} />
      {/* FAQ answers the last practical questions before the final action. */}
      <Faq dict={dict} lang={locale} />
      <FinalBookingCta dict={dict} lang={locale} />
    </>
  );
}
