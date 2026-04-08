import { Camera, Cpu, Bell, BarChart3 } from "lucide-react";

const steps = [
  {
    icon: Camera,
    title: "Image Acquisition",
    desc: "Wide-field CCD mosaic captures 18,400 sq deg nightly across multiple bandpasses.",
  },
  {
    icon: Cpu,
    title: "Difference Imaging",
    desc: "Real-time subtraction against deep reference templates isolates transient candidates.",
  },
  {
    icon: BarChart3,
    title: "ML Classification",
    desc: "Convolutional neural networks classify transients with >95% accuracy in <42ms.",
  },
  {
    icon: Bell,
    title: "Alert Distribution",
    desc: "VOEvent-compliant alerts stream to brokers and follow-up telescopes worldwide.",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground text-center mb-4">
          Detection Pipeline
        </h2>
        <p className="text-muted-foreground text-center max-w-xl mx-auto mb-14">
          From photons to alerts in under a second
        </p>

        <div className="grid md:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <div key={step.title} className="relative text-center group">
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-px bg-gradient-to-r from-primary/40 to-transparent" />
              )}
              <div className="w-16 h-16 rounded-full border border-primary/30 bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:border-primary/60 transition-colors">
                <step.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-foreground mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
