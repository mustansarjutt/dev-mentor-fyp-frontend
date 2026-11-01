import type { Metadata } from "next";
import { CtaSection } from "@/components/landing/cta-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { PathsSection } from "@/components/landing/paths-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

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
