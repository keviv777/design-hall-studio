import { Navbar } from "@/components/Navbar";
import { HeroSequence } from "@/components/HeroSequence";
import { RibbonShell } from "@/components/RibbonShell";
import { StudioOverview } from "@/components/StudioOverview";
import { ServicesSection } from "@/components/ServicesSection";
import { SelectedWork } from "@/components/SelectedWork";
import { WhyUsSection } from "@/components/WhyUsSection";
import { ProcessSection } from "@/components/ProcessSection";
import { WarpPortal3D } from "@/components/WarpPortal3D";
import { ContactFooter } from "@/components/ContactFooter";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <Navbar />
      <HeroSequence />
      <RibbonShell>
        <StudioOverview />
        <ServicesSection />
        <SelectedWork />
        <WhyUsSection />
        <ProcessSection />
      </RibbonShell>
      <WarpPortal3D />
      <ContactFooter />
    </main>
  );
}
