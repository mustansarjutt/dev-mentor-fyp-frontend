import type { Metadata } from "next";
import { CtaSection } from "./_components/cta-section";
import { FeaturesSection } from "./_components/features-section";
import { Hero } from "./_components/hero";
import { HowItWorks } from "./_components/how-it-works";
import { PathsSection } from "./_components/paths-section";
import { SiteFooter } from "./_components/site-footer";
import { SiteHeader } from "./_components/site-header";

export const metadata: Metadata = {
  title: { absolute: "DevMentor · AI and mentor code reviews for developers" },
};

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col overflow-x-clip bg-surface">
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <PathsSection />
        <FeaturesSection />
        <CtaSection />
      </main>
      <SiteFooter />
    </div>
  );
}
