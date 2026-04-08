import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import StatsSection from "@/components/StatsSection";
import MeteorTracker from "@/components/MeteorTracker";
import NasaLiveFeed from "@/components/NasaLiveFeed";
import DetectionFeed from "@/components/DetectionFeed";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <StatsSection />
      <MeteorTracker />
      <NasaLiveFeed />
      <DetectionFeed />
      <HowItWorks />
      <Footer />
    </div>
  );
};

export default Index;
