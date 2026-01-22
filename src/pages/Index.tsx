import { useAuth } from "@/hooks/useAuth";
import { ProgressProvider } from "@/hooks/useProgress";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { TrailerSection } from "@/components/landing/TrailerSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { TracksSection } from "@/components/landing/TracksSection";
import { CertificationsSection } from "@/components/landing/CertificationsSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { Footer } from "@/components/landing/Footer";
import { MapHome } from "@/components/map/MapHome";
import { Loader2 } from "lucide-react";

const Index = () => {
  const { user, isLoading } = useAuth();

  // Show loading while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // If user is logged in, show the gamified map
  if (user) {
    return (
      <ProgressProvider>
        <MapHome />
      </ProgressProvider>
    );
  }

  // Otherwise show the landing page
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-16">
        <HeroSection />
        <TrailerSection />
        <HowItWorksSection />
        <section id="trilhas">
          <TracksSection />
        </section>
        <section id="certificacoes">
          <CertificationsSection />
        </section>
        <section id="planos">
          <PricingSection />
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
