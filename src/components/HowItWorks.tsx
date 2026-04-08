import { Camera, Cpu, Bell, BarChart3, Upload, CameraIcon } from "lucide-react";
import { useState, useRef } from "react";

const steps = [
  {
    icon: Camera,
    title: "Image Acquisition",
    desc: "Wide-field CCD mosaic captures 18,400 sq deg nightly across multiple bandpasses.",
    interactive: true,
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
  const [showOptions, setShowOptions] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCapturedImage(url);
      setShowOptions(false);
    }
  };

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

              {step.interactive ? (
                <div className="relative">
                  <button
                    onClick={() => setShowOptions(!showOptions)}
                    className="w-16 h-16 rounded-full border border-primary/30 bg-primary/10 flex items-center justify-center mx-auto mb-4 hover:border-primary hover:bg-primary/20 transition-all cursor-pointer"
                  >
                    <step.icon className="w-7 h-7 text-primary" />
                  </button>

                  {showOptions && (
                    <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 w-56 rounded-lg border border-border bg-card p-2 shadow-lg border-glow">
                      <button
                        onClick={() => cameraInputRef.current?.click()}
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-md text-sm font-display text-foreground hover:bg-secondary transition-colors"
                      >
                        <CameraIcon className="w-4 h-4 text-primary" />
                        Open Camera
                      </button>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-md text-sm font-display text-foreground hover:bg-secondary transition-colors"
                      >
                        <Upload className="w-4 h-4 text-accent" />
                        Upload Image
                      </button>
                    </div>
                  )}

                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full border border-primary/30 bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:border-primary/60 transition-colors">
                  <step.icon className="w-7 h-7 text-primary" />
                </div>
              )}

              <h3 className="font-display font-semibold text-foreground mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>

              {step.interactive && capturedImage && (
                <div className="mt-4 rounded-lg overflow-hidden border border-primary/30 border-glow">
                  <img src={capturedImage} alt="Captured sky" className="w-full h-32 object-cover" />
                  <div className="px-3 py-2 bg-card font-mono text-xs text-primary">
                    ✓ Image acquired
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
