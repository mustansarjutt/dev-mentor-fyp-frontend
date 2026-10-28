import type { Metadata } from "next";
import { CtaSection } from "@/components/home/cta-section";
import { FeaturesSection } from "@/components/home/features-section";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { PathsSection } from "@/components/home/paths-section";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";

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
