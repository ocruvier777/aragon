import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Services from "@/components/Services";
import Fleet from "@/components/Fleet";
import WhyUs from "@/components/WhyUs";
import Coverage from "@/components/Coverage";
import Process from "@/components/Process";
import CtaFinal from "@/components/CtaFinal";
import Footer from "@/components/Footer";
import WhatsAppFab from "@/components/WhatsAppFab";

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Stats />
      <Services />
      <Fleet />
      <WhyUs />
      <Coverage />
      <Process />
      <CtaFinal />
      <Footer />
      <WhatsAppFab />
    </main>
  );
}
