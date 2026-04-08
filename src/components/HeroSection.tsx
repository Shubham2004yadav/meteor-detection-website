import heroSky from "@/assets/hero-sky.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <img
        src={heroSky}
        alt="Night sky with observatory"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
      
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 mb-8">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse-slow" />
          <span className="font-mono text-sm text-primary">SYSTEM ACTIVE — SCANNING</span>
        </div>

        <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight mb-6 text-glow-primary">
          <span className="text-foreground">Automated Space</span>
          <br />
          <span className="text-primary">Transient Detection</span>
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          Real-time identification and classification of astronomical transients 
          from wide-field night sky surveys. Supernovae, gamma-ray bursts, and 
          variable stars — detected in milliseconds.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button className="px-8 py-3 rounded-md bg-primary text-primary-foreground font-display font-semibold hover:bg-primary/90 transition-colors">
            Launch Dashboard
          </button>
          <button className="px-8 py-3 rounded-md border border-border text-foreground font-display font-semibold hover:bg-secondary transition-colors">
            View Documentation
          </button>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/40 flex items-start justify-center p-1.5">
          <div className="w-1.5 h-3 rounded-full bg-primary animate-pulse-slow" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
