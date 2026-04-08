import { useEffect, useState, useRef, useCallback } from "react";
import { Flame } from "lucide-react";

type Meteor = {
  id: string;
  lat: number;
  lng: number;
  velocity: number; // km/s
  magnitude: number;
  size: string;
  timestamp: Date;
  fade: number; // 0-1
};

const REGIONS = [
  "N. Atlantic", "S. Pacific", "N. Pacific", "Indian Ocean",
  "Arctic", "Antarctic", "Mediterranean", "Caribbean",
  "Siberia", "Sahara", "Amazon", "Outback",
  "Gobi Desert", "Greenland", "Alaska", "Patagonia",
  "Central Africa", "Bay of Bengal", "Coral Sea", "Bering Sea",
];

const randomBetween = (min: number, max: number) =>
  Math.random() * (max - min) + min;

const generateMeteor = (): Meteor => ({
  id: `MTR-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  lat: randomBetween(-80, 80),
  lng: randomBetween(-180, 180),
  velocity: randomBetween(11, 72),
  magnitude: randomBetween(-4, 7),
  size: ["Dust grain", "Pebble", "Marble", "Golf ball", "Softball", "Basketball"][
    Math.floor(Math.random() * 6)
  ],
  timestamp: new Date(),
  fade: 1,
});

const MeteorTracker = () => {
  const [meteors, setMeteors] = useState<Meteor[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [perSecond, setPerSecond] = useState(0);
  const countRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const dotsRef = useRef<{ x: number; y: number; opacity: number; speed: number }[]>([]);

  // Animate canvas with streaking dots
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth * (window.devicePixelRatio || 1);
      canvas.height = canvas.offsetHeight * (window.devicePixelRatio || 1);
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    };
    resize();
    window.addEventListener("resize", resize);

    const w = () => canvas.offsetWidth;
    const h = () => canvas.offsetHeight;

    const addDot = () => {
      dotsRef.current.push({
        x: Math.random() * w(),
        y: -10,
        opacity: randomBetween(0.3, 1),
        speed: randomBetween(1.5, 6),
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, w(), h());
      const dots = dotsRef.current;

      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        d.y += d.speed;
        d.opacity -= 0.004;

        if (d.y > h() + 20 || d.opacity <= 0) {
          dots.splice(i, 1);
          continue;
        }

        // Streak
        const grad = ctx.createLinearGradient(d.x, d.y, d.x - 1, d.y - d.speed * 6);
        grad.addColorStop(0, `hsla(187, 92%, 60%, ${d.opacity})`);
        grad.addColorStop(1, `hsla(187, 92%, 60%, 0)`);
        ctx.beginPath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 1, d.y - d.speed * 6);
        ctx.stroke();

        // Glow dot
        ctx.beginPath();
        ctx.fillStyle = `hsla(187, 92%, 80%, ${d.opacity})`;
        ctx.arc(d.x, d.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (Math.random() < 0.3) addDot();
      animFrameRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Generate meteors at realistic rate (~289/sec scaled down for display)
  useEffect(() => {
    const addMeteor = () => {
      const batch = Math.floor(randomBetween(1, 4));
      const newMeteors: Meteor[] = [];
      for (let i = 0; i < batch; i++) {
        newMeteors.push(generateMeteor());
      }
      countRef.current += batch;
      setTotalCount((c) => c + batch);

      setMeteors((prev) => {
        const updated = prev.map((m) => ({ ...m, fade: m.fade - 0.15 }));
        return [...newMeteors, ...updated.filter((m) => m.fade > 0)].slice(0, 12);
      });
    };

    const interval = setInterval(addMeteor, randomBetween(300, 800));
    return () => clearInterval(interval);
  }, []);

  // Calculate per-second rate
  useEffect(() => {
    const interval = setInterval(() => {
      setPerSecond(countRef.current);
      countRef.current = 0;
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const getRegion = useCallback((lat: number, lng: number) => {
    const idx = Math.abs(Math.floor(lat * 0.1 + lng * 0.05)) % REGIONS.length;
    return REGIONS[idx];
  }, []);

  const ratePerDay = 25_000_000;
  const ratePerHour = Math.round(ratePerDay / 24);
  const ratePerMin = Math.round(ratePerDay / 1440);

  return (
    <section className="py-20 px-6 relative overflow-hidden">
      {/* Background canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ opacity: 0.4 }}
      />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <Flame className="w-5 h-5 text-accent" />
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
            Live Meteor Bombardment
          </h2>
          <span className="w-2 h-2 rounded-full bg-accent animate-blink ml-1" />
        </div>
        <p className="text-muted-foreground text-sm mb-6 font-mono">
          ~25 million meteors enter Earth's atmosphere daily — {ratePerHour.toLocaleString()}/hr · {ratePerMin.toLocaleString()}/min
        </p>

        {/* Live rate counters */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="rounded-lg border border-border bg-card p-4 text-center border-glow">
            <div className="font-mono text-3xl md:text-4xl font-bold text-accent tabular-nums">
              {totalCount.toLocaleString()}
            </div>
            <div className="font-mono text-xs text-muted-foreground mt-1">
              DETECTED THIS SESSION
            </div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 text-center border-glow">
            <div className="font-mono text-3xl md:text-4xl font-bold text-primary tabular-nums">
              {perSecond}
            </div>
            <div className="font-mono text-xs text-muted-foreground mt-1">
              DETECTIONS / SEC
            </div>
          </div>
          <div className="rounded-lg border border-border bg-card p-4 text-center border-glow">
            <div className="font-mono text-3xl md:text-4xl font-bold text-foreground tabular-nums">
              25M+
            </div>
            <div className="font-mono text-xs text-muted-foreground mt-1">
              DAILY EARTH IMPACTS
            </div>
          </div>
        </div>

        {/* Live feed */}
        <div className="rounded-lg border border-border bg-card overflow-hidden border-glow">
          <div className="hidden md:grid grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr_1fr_0.8fr] gap-2 px-4 py-3 bg-secondary/50 font-mono text-xs text-muted-foreground uppercase tracking-wider">
            <span>Event ID</span>
            <span>Size</span>
            <span>Velocity</span>
            <span>Magnitude</span>
            <span>Region</span>
            <span>Time</span>
          </div>

          <div className="min-h-[320px]">
            {meteors.map((m, i) => (
              <div
                key={m.id}
                className="grid grid-cols-2 md:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr_1fr_0.8fr] gap-1 md:gap-2 px-4 py-2.5 font-mono text-sm border-t border-border transition-all duration-500"
                style={{
                  opacity: Math.max(m.fade, 0.15),
                  backgroundColor: i === 0
                    ? "hsla(38, 92%, 50%, 0.06)"
                    : "transparent",
                }}
              >
                <span className="text-accent font-semibold text-xs md:text-sm">
                  {i === 0 && <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent animate-pulse mr-1.5 align-middle" />}
                  {m.id}
                </span>
                <span className="text-foreground/80">
                  <span className="md:hidden text-muted-foreground text-xs">Size: </span>
                  {m.size}
                </span>
                <span className="text-foreground">
                  <span className="md:hidden text-muted-foreground text-xs">Vel: </span>
                  {m.velocity.toFixed(1)} km/s
                </span>
                <span className={m.magnitude < 0 ? "text-accent font-bold" : "text-foreground/70"}>
                  <span className="md:hidden text-muted-foreground text-xs">Mag: </span>
                  {m.magnitude.toFixed(1)}
                </span>
                <span className="text-muted-foreground">
                  <span className="md:hidden text-muted-foreground text-xs">Region: </span>
                  {getRegion(m.lat, m.lng)}
                </span>
                <span className="text-primary/70 text-xs md:text-sm">
                  {m.timestamp.toLocaleTimeString("en-US", { hour12: false })}
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-muted-foreground/40 text-xs font-mono mt-3 text-right">
          Simulated at reduced rate · Real rate: ~289 meteors/second globally
        </p>
      </div>
    </section>
  );
};

export default MeteorTracker;
